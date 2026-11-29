// Apaga definitivamente contas sem pagamento há 90 dias e avisa 30, 7 e 1 dia antes.
// Chamado só pelo cron diário (x-cron-secret) ou pela chave de serviço.
// deno-lint-ignore-file no-explicit-any
import { createClient } from "npm:@supabase/supabase-js@2";
import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";
import { processStorageCleanup } from "../_shared/storageCleanup.ts";
import { daysUntilPurge, PURGE_WARNING_DAYS, purgeDate } from "../_shared/unpaidPurge.ts";

const MAX_PURGES_PER_RUN = 5;
const json = (b: unknown, s = 200) => new Response(JSON.stringify(b), { status: s, headers: { ...corsHeaders, "Content-Type": "application/json" } });
const SELECT = "owner_user_id, status, is_grandfathered, suspended_at, canceled_at, trial_ends_at, current_period_end, purge_postponed_until, purge_warnings_sent";
const brDate = (d: Date) => d.toLocaleDateString("pt-BR", { timeZone: "America/Sao_Paulo" });

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";
  const cronSecret = (Deno.env.get("CRON_SECRET") ?? "").trim();
  const token = (req.headers.get("Authorization") ?? "").replace("Bearer ", "").trim();
  const cron = (req.headers.get("x-cron-secret") ?? "").trim();
  if (!((serviceKey && token === serviceKey) || (cronSecret && cron === cronSecret))) return json({ error: "Unauthorized" }, 401);

  const admin = createClient(Deno.env.get("SUPABASE_URL")!, serviceKey, { auth: { persistSession: false } });
  const internalSecret = (Deno.env.get("INTERNAL_EMAIL_SECRET") ?? "").trim();
  const now = new Date();
  const result = { warned: 0, purged: [] as string[], skipped: [] as { owner: string; reason: string }[] };

  const { data: subs, error } = await admin.from("account_subscriptions").select(SELECT).in("status", ["suspended", "canceled", "expired"]);
  if (error) return json({ error: error.message }, 500);

  for (const sub of subs ?? []) {
    const owner = sub.owner_user_id as string;
    const when = purgeDate(sub as any);
    if (!when) continue;
    const left = daysUntilPurge(when, now);

    if (left > 0) {
      const sent: Record<string, boolean> = (sub as any).purge_warnings_sent ?? {};
      const step = PURGE_WARNING_DAYS.find((d) => left <= d && !sent[`${d}-${when.toISOString().slice(0, 10)}`]);
      if (step === undefined) continue;
      const key = `${step}-${when.toISOString().slice(0, 10)}`;
      const { data: u } = await (admin.auth as any).admin.getUserById(owner);
      const email = u?.user?.email as string | undefined;
      if (email) {
        await admin.functions.invoke("send-transactional-email", {
          headers: { "x-internal-secret": internalSecret },
          body: { templateName: "account-status-update", recipientEmail: email, idempotencyKey: `purge-warning-${owner}-${key}`,
            templateData: { kind: "account_purge_warning", isAdmin: true, daysLeft: left, dueDate: brDate(when), name: email.split("@")[0] } },
        });
      }
      await admin.from("notifications").insert({ user_id: owner, owner_user_id: owner, title: "Seus dados serão apagados",
        message: `Sem pagamento, todos os dados da conta serão apagados definitivamente em ${brDate(when)}.`, type: "warning" } as any).then(() => null, () => null);
      await admin.from("account_subscriptions").update({ purge_warnings_sent: { ...sent, [key]: true } } as any).eq("owner_user_id", owner);
      result.warned++;
      continue;
    }

    if (result.purged.length >= MAX_PURGES_PER_RUN) break;
    // Relê o estado atual: se pagou nesse meio-tempo, não apaga.
    const { data: fresh } = await admin.from("account_subscriptions").select(SELECT).eq("owner_user_id", owner).maybeSingle();
    const freshWhen = fresh ? purgeDate(fresh as any) : null;
    if (!freshWhen || daysUntilPurge(freshWhen, new Date()) > 0) { result.skipped.push({ owner, reason: "status_changed" }); continue; }
    const { data: roles } = await admin.from("user_roles").select("role").eq("user_id", owner);
    if ((roles ?? []).some((r: any) => r.role === "super_admin")) { result.skipped.push({ owner, reason: "super_admin" }); continue; }
    const { count: paid } = await admin.from("payments").select("id", { count: "exact", head: true })
      .eq("owner_user_id", owner).not("paid_at", "is", null).gte("paid_at", (fresh as any).suspended_at ?? (fresh as any).canceled_at ?? now.toISOString());
    if ((paid ?? 0) > 0) { result.skipped.push({ owner, reason: "payment_found" }); continue; }

    const { error: purgeErr } = await admin.rpc("super_admin_purge_owner_data", { _owner_user_id: owner });
    if (purgeErr) { result.skipped.push({ owner, reason: purgeErr.message }); continue; }
    const { data: ou0 } = await (admin.auth as any).admin.getUserById(owner).catch(() => ({ data: null }));
    const ownerEmail = (ou0?.user?.email as string | undefined) ?? "";
    const { data: team } = await admin.from("profiles").select("id").eq("account_owner_id", owner);
    const ids = [...new Set([...(team ?? []).map((t: any) => t.id as string), owner])];
    for (const id of ids) {
      await admin.from("user_roles").delete().eq("user_id", id);
      await admin.from("profiles").delete().eq("id", id);
      await admin.auth.admin.deleteUser(id).catch(() => null);
    }
    const mail = ownerEmail;
    const masked = mail ? `${mail.slice(0, 2)}***@${mail.split("@")[1] ?? ""}` : null;
    await admin.from("trial_registrations").delete().eq("user_id", owner);
    await admin.from("deleted_account_blocklist").insert({ reason: "unpaid_90d", had_paid: false, email_masked: masked, cancellation_type: "unpaid_90d", blocked_until: new Date().toISOString() } as any).then(() => null, () => null);
    result.purged.push(owner);
  }

  if (result.purged.length) await processStorageCleanup(admin).catch(() => null);
  return json(result);
});

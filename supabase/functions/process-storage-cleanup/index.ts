import { createClient } from "npm:@supabase/supabase-js@2";
import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";
import { processStorageCleanup } from "../_shared/storageCleanup.ts";

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...corsHeaders, "Content-Type": "application/json" } });

function publicKeyRole(token: string, url: string): string | null {
  try {
    const payload = JSON.parse(atob(token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/")));
    return url.includes(String(payload.ref)) ? String(payload.role) : null;
  } catch { return null; }
}

// Só processa a fila preenchida pelo banco ao apagar registros; nenhum caminho vem do chamador.
Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);
  const url = Deno.env.get("SUPABASE_URL")!;
  const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
  const anonKey = Deno.env.get("SUPABASE_ANON_KEY") ?? "";
  // Exige um token assinado pelo projeto (sessão do usuário ou chave pública do agendamento diário).
  const auth = req.headers.get("Authorization") ?? "";
  if (!auth.startsWith("Bearer ")) return json({ error: "Unauthorized" }, 401);
  const token = auth.replace("Bearer ", "");
  // A chave pública não dá acesso a dados: a função só esvazia a fila criada pelo banco.
  const isPublicKey = token === anonKey || token === (Deno.env.get("SUPABASE_PUBLISHABLE_KEY") ?? "-") || publicKeyRole(token, url) === "anon";
  if (!isPublicKey) {
    const verifier = createClient(url, anonKey);
    const { data, error } = await verifier.auth.getClaims(token);
    if (error || !data?.claims?.sub) return json({ error: "Unauthorized" }, 401);
  }
  try {
    const admin = createClient(url, serviceKey);
    const files = await processStorageCleanup(admin);
    // Remove sobras de itens já apagados (vínculos órfãos, fila antiga concluída).
    const { data: orphans, error: orphanError } = await admin.rpc("purge_orphan_rows");
    return json({ ...files, orphans: orphanError ? { error: orphanError.message } : orphans });
  } catch (e) {
    return json({ error: e instanceof Error ? e.message : "Falha na limpeza" }, 500);
  }
});

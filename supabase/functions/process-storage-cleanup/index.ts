import { createClient } from "npm:@supabase/supabase-js@2";
import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";
import { processStorageCleanup } from "../_shared/storageCleanup.ts";

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...corsHeaders, "Content-Type": "application/json" } });

// Só processa a fila preenchida pelo banco ao apagar registros; nenhum caminho vem do chamador.
Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);
  const url = Deno.env.get("SUPABASE_URL")!;
  const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
  const auth = req.headers.get("Authorization") ?? "";
  const apikey = req.headers.get("apikey") ?? "";
  const anonKey = Deno.env.get("SUPABASE_ANON_KEY") ?? "";
  const isCron = !!anonKey && apikey === anonKey && !auth;
  if (!isCron) {
    if (!auth.startsWith("Bearer ")) return json({ error: "Unauthorized" }, 401);
    const userClient = createClient(url, anonKey, { global: { headers: { Authorization: auth } } });
    const { data, error } = await userClient.auth.getClaims(auth.replace("Bearer ", ""));
    if (error || !data?.claims?.sub) return json({ error: "Unauthorized" }, 401);
  }
  try {
    const admin = createClient(url, serviceKey);
    return json(await processStorageCleanup(admin));
  } catch (e) {
    return json({ error: e instanceof Error ? e.message : "Falha na limpeza" }, 500);
  }
});

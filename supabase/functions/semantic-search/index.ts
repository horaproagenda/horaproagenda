// Busca inteligente: gera o vetor da pergunta e consulta search_hora_pro_ai com o JWT do usuário (RLS decide o que ele vê).
import 'jsr:@supabase/functions-js/edge-runtime.d.ts';
import { createClient } from 'npm:@supabase/supabase-js@2';
import { corsHeaders } from 'npm:@supabase/supabase-js@2/cors';
import { z } from 'npm:zod@3.23.8';

// @ts-ignore Supabase global no edge runtime
const model = new Supabase.ai.Session('gte-small');
const Body = z.object({ query: z.string().trim().min(2).max(200) });
const json = (b: unknown, status = 200) => new Response(JSON.stringify(b), { status, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  if (req.method !== 'POST') return json({ error: 'Método não permitido' }, 405);
  const auth = req.headers.get('Authorization');
  if (!auth?.startsWith('Bearer ')) return json({ error: 'Unauthorized' }, 401);
  const supabase = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_ANON_KEY')!, { global: { headers: { Authorization: auth } } });
  const { data: claims, error: authErr } = await supabase.auth.getClaims(auth.slice(7));
  if (authErr || !claims?.claims) return json({ error: 'Unauthorized' }, 401);

  const parsed = Body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return json({ error: parsed.error.flatten().fieldErrors }, 400);

  const embedding = await model.run(parsed.data.query, { mean_pool: true, normalize: true });
  const { data, error } = await supabase.rpc('search_hora_pro_ai', { query_embedding: JSON.stringify(embedding), match_threshold: 0.78, match_count: 12 });
  if (error) return json({ error: 'Falha na busca' }, 500);
  return json({ results: data ?? [] });
});

// Gera embeddings (gte-small, 384 dim) para os jobs da fila pgmq `embedding_jobs`.
// Uma única conexão SQL (max: 1) reutilizada entre requisições para poupar RAM do Postgres.
import 'jsr:@supabase/functions-js/edge-runtime.d.ts';
import postgres from 'npm:postgres@3.4.5';
import { z } from 'npm:zod@3.23.8';

const sql = postgres(Deno.env.get('SUPABASE_DB_URL')!, { max: 1, idle_timeout: 20, prepare: false });
// @ts-ignore Supabase global no edge runtime
const model = new Supabase.ai.Session('gte-small');

const jobSchema = z.object({
  jobId: z.number(),
  id: z.union([z.number(), z.string()]),
  schema: z.string().regex(/^[a-z_][a-z0-9_]*$/),
  table: z.string().regex(/^[a-z_][a-z0-9_]*$/),
  contentFunction: z.string().regex(/^[a-z_][a-z0-9_]*$/),
  embeddingColumn: z.string().regex(/^[a-z_][a-z0-9_]*$/),
});
const QUEUE = 'embedding_jobs';
// Somente estas combinações tabela → função de texto podem ser processadas.
const ALLOWED: Record<string, string> = {
  clients: 'embedding_input_client',
  services: 'embedding_input_service',
  package_templates: 'embedding_input_package_template',
  products: 'embedding_input_product',
  client_consultation_notes: 'embedding_input_consultation_note',
  client_documents: 'embedding_input_client_document',
  documents: 'embedding_input',
};

Deno.serve(async (req) => {
  if (req.method !== 'POST') return new Response('expected POST', { status: 405 });
  const parsed = z.array(jobSchema).safeParse(await req.json().catch(() => null));
  if (!parsed.success) return new Response(JSON.stringify({ error: parsed.error.flatten() }), { status: 400 });

  const completed: unknown[] = []; const failed: unknown[] = [];
  for (const job of parsed.data) { // sequencial: uma conexão, um job por vez
    try {
      if (job.schema !== 'public' || ALLOWED[job.table] !== job.contentFunction || job.embeddingColumn !== 'embedding') throw new Error('job not allowed');
      const [row] = await sql`select ${sql(job.contentFunction)}(t) as content from ${sql(job.schema)}.${sql(job.table)} t where id = ${job.id}`;
      if (!row) throw new Error('row not found');
      if (typeof row.content !== 'string') throw new Error('invalid content');
      const embedding = await model.run(row.content, { mean_pool: true, normalize: true });
      await sql`update ${sql(job.schema)}.${sql(job.table)} set ${sql(job.embeddingColumn)} = ${JSON.stringify(embedding)} where id = ${job.id}`;
      await sql`select pgmq.delete(${QUEUE}, ${job.jobId}::bigint)`;
      completed.push(job);
    } catch (e) {
      failed.push({ ...job, error: e instanceof Error ? e.message : String(e) });
    }
  }
  return new Response(JSON.stringify({ completed, failed }), {
    status: failed.length ? 207 : 200, headers: { 'content-type': 'application/json', 'x-completed-jobs': String(completed.length), 'x-failed-jobs': String(failed.length) },
  });
});

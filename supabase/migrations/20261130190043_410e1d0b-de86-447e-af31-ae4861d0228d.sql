CREATE OR REPLACE FUNCTION public.embedding_input_client(r public.clients) RETURNS text LANGUAGE sql IMMUTABLE SET search_path='' AS $$
  SELECT concat_ws(E'\n', 'Cliente: '||r.name, r.notes, r.complementary_info, r.company_name, r.address_city) $$;
CREATE OR REPLACE FUNCTION public.embedding_input_service(r public.services) RETURNS text LANGUAGE sql IMMUTABLE SET search_path='' AS $$
  SELECT concat_ws(E'\n', 'Serviço: '||r.name, r.category, r.description) $$;
CREATE OR REPLACE FUNCTION public.embedding_input_package_template(r public.package_templates) RETURNS text LANGUAGE sql IMMUTABLE SET search_path='' AS $$
  SELECT concat_ws(E'\n', 'Pacote: '||r.name, r.category, r.description) $$;
CREATE OR REPLACE FUNCTION public.embedding_input_product(r public.products) RETURNS text LANGUAGE sql IMMUTABLE SET search_path='' AS $$
  SELECT concat_ws(E'\n', 'Produto: '||r.name, r.brand, r.category, r.description, r.notes) $$;
CREATE OR REPLACE FUNCTION public.embedding_input_consultation_note(r public.client_consultation_notes) RETURNS text LANGUAGE sql IMMUTABLE SET search_path='' AS $$
  SELECT concat_ws(E'\n', 'Anotação de consulta', r.summary, r.raw_notes) $$;
CREATE OR REPLACE FUNCTION public.embedding_input_client_document(r public.client_documents) RETURNS text LANGUAGE sql IMMUTABLE SET search_path='' AS $$
  SELECT concat_ws(E'\n', 'Documento: '||r.title, r.description, left(r.content, 4000)) $$;

DO $$
DECLARE t record;
BEGIN
  FOR t IN SELECT * FROM (VALUES
    ('clients','embedding_input_client','name, notes, complementary_info, company_name, address_city'),
    ('services','embedding_input_service','name, category, description'),
    ('package_templates','embedding_input_package_template','name, category, description'),
    ('products','embedding_input_product','name, brand, category, description, notes'),
    ('client_consultation_notes','embedding_input_consultation_note','summary, raw_notes'),
    ('client_documents','embedding_input_client_document','title, description, content')
  ) v(tbl, fn, cols) LOOP
    EXECUTE format('ALTER TABLE public.%I ADD COLUMN IF NOT EXISTS embedding extensions.vector(384)', t.tbl);
    EXECUTE format('CREATE INDEX IF NOT EXISTS %I ON public.%I USING ivfflat (embedding extensions.vector_cosine_ops) WITH (lists = 1)', t.tbl||'_embedding_ivf_idx', t.tbl);
    EXECUTE format('DROP TRIGGER IF EXISTS embed_on_insert ON public.%I', t.tbl);
    EXECUTE format('DROP TRIGGER IF EXISTS embed_on_update ON public.%I', t.tbl);
    EXECUTE format('CREATE TRIGGER embed_on_insert AFTER INSERT ON public.%I FOR EACH ROW EXECUTE FUNCTION util.queue_embeddings(%L, %L)', t.tbl, t.fn, 'embedding');
    EXECUTE format('CREATE TRIGGER embed_on_update AFTER UPDATE OF %s ON public.%I FOR EACH ROW EXECUTE FUNCTION util.queue_embeddings(%L, %L)', t.cols, t.tbl, t.fn, 'embedding');
    EXECUTE format($q$SELECT pgmq.send_batch('embedding_jobs', array_agg(jsonb_build_object('id', id, 'schema', 'public', 'table', %L, 'contentFunction', %L, 'embeddingColumn', 'embedding'))) FROM public.%I HAVING count(*) > 0$q$, t.tbl, t.fn, t.tbl);
  END LOOP;
END $$;
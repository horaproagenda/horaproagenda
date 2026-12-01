CREATE OR REPLACE FUNCTION public.search_hora_pro_ai(query_embedding extensions.vector(384), match_threshold float DEFAULT 0.78, match_count int DEFAULT 12)
RETURNS TABLE(tabela text, registro_id uuid, client_id uuid, titulo text, resumo text, similaridade float)
LANGUAGE sql STABLE SECURITY INVOKER SET search_path = public, extensions AS $$
  SELECT * FROM (
    SELECT 'clients', c.id, c.id, c.name, left(concat_ws(' · ', c.notes, c.complementary_info), 200), (1 - (c.embedding <=> query_embedding))::float s FROM clients c WHERE c.embedding IS NOT NULL
    UNION ALL SELECT 'services', s.id, NULL::uuid, s.name, left(concat_ws(' · ', s.category, s.description), 200), (1 - (s.embedding <=> query_embedding))::float FROM services s WHERE s.embedding IS NOT NULL
    UNION ALL SELECT 'package_templates', p.id, NULL, p.name, left(concat_ws(' · ', p.category, p.description), 200), (1 - (p.embedding <=> query_embedding))::float FROM package_templates p WHERE p.embedding IS NOT NULL
    UNION ALL SELECT 'products', p.id, NULL, p.name, left(concat_ws(' · ', p.brand, p.category, p.description, p.notes), 200), (1 - (p.embedding <=> query_embedding))::float FROM products p WHERE p.embedding IS NOT NULL
    UNION ALL SELECT 'client_consultation_notes', n.id, n.client_id, coalesce(cl.name, 'Anotação'), left(coalesce(n.summary, n.raw_notes), 200), (1 - (n.embedding <=> query_embedding))::float FROM client_consultation_notes n LEFT JOIN clients cl ON cl.id = n.client_id WHERE n.embedding IS NOT NULL
    UNION ALL SELECT 'client_documents', d.id, d.client_id, d.title, left(concat_ws(' · ', cl.name, d.description), 200), (1 - (d.embedding <=> query_embedding))::float FROM client_documents d LEFT JOIN clients cl ON cl.id = d.client_id WHERE d.embedding IS NOT NULL
  ) r(tabela, registro_id, client_id, titulo, resumo, similaridade)
  WHERE similaridade >= match_threshold
  ORDER BY similaridade DESC
  LIMIT least(greatest(match_count, 1), 30);
$$;
REVOKE EXECUTE ON FUNCTION public.search_hora_pro_ai(extensions.vector, float, int) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.search_hora_pro_ai(extensions.vector, float, int) TO authenticated, service_role;
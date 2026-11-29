CREATE TABLE public.storage_cleanup_jobs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  bucket text NOT NULL,
  path text NOT NULL,
  source_table text,
  status text NOT NULL DEFAULT 'pending',
  attempts int NOT NULL DEFAULT 0,
  last_error text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (bucket, path)
);
CREATE INDEX storage_cleanup_jobs_status_idx ON public.storage_cleanup_jobs (status, created_at);
GRANT ALL ON public.storage_cleanup_jobs TO service_role;
ALTER TABLE public.storage_cleanup_jobs ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Service role manages cleanup jobs" ON public.storage_cleanup_jobs FOR ALL TO service_role USING (true) WITH CHECK (true);

CREATE OR REPLACE FUNCTION public.enqueue_storage_cleanup()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE v_bucket text;
BEGIN
  IF OLD.file_path IS NULL OR OLD.file_path ~* '^https?:' THEN RETURN OLD; END IF;
  v_bucket := CASE TG_TABLE_NAME WHEN 'treatment_photos' THEN 'client-photos' ELSE 'client-documents' END;
  INSERT INTO public.storage_cleanup_jobs (bucket, path, source_table)
  VALUES (v_bucket, OLD.file_path, TG_TABLE_NAME)
  ON CONFLICT (bucket, path) DO UPDATE SET status = 'pending', attempts = 0, last_error = NULL, updated_at = now();
  RETURN OLD;
END $$;
REVOKE EXECUTE ON FUNCTION public.enqueue_storage_cleanup() FROM PUBLIC, anon, authenticated;

CREATE TRIGGER enqueue_cleanup_treatment_photos AFTER DELETE ON public.treatment_photos FOR EACH ROW EXECUTE FUNCTION public.enqueue_storage_cleanup();
CREATE TRIGGER enqueue_cleanup_client_documents AFTER DELETE ON public.client_documents FOR EACH ROW EXECUTE FUNCTION public.enqueue_storage_cleanup();

-- Auditoria do item apagado: só remove registros de itens que já não existem.
CREATE OR REPLACE FUNCTION public.purge_audit_for_deleted(_table text, _ids uuid[])
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF auth.uid() IS NULL THEN RAISE EXCEPTION 'Não autenticado'; END IF;
  IF _table NOT IN ('appointments','clients','products','services','cash_registers','cash_transactions','financial_entries') THEN
    RAISE EXCEPTION 'Tabela não permitida';
  END IF;
  EXECUTE format('DELETE FROM public.audit_logs a WHERE a.record_id = ANY($1) AND NOT EXISTS (SELECT 1 FROM public.%I t WHERE t.id = a.record_id)', _table) USING _ids;
END $$;
REVOKE EXECUTE ON FUNCTION public.purge_audit_for_deleted(text, uuid[]) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.purge_audit_for_deleted(text, uuid[]) TO authenticated;

CREATE OR REPLACE FUNCTION public.delete_cash_register_full(_register_id uuid)
RETURNS jsonb LANGUAGE plpgsql SECURITY INVOKER SET search_path = public AS $$
DECLARE v_status text;
BEGIN
  SELECT status INTO v_status FROM public.cash_registers WHERE id = _register_id FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Caixa não encontrado ou sem permissão para excluir'; END IF;
  IF v_status = 'open' THEN RAISE EXCEPTION 'Feche o caixa antes de excluir'; END IF;
  DELETE FROM public.cash_register_entries WHERE cash_register_id = _register_id;
  DELETE FROM public.cash_transactions WHERE cash_register_id = _register_id;
  DELETE FROM public.cash_registers WHERE id = _register_id;
  IF NOT FOUND THEN RAISE EXCEPTION 'Sem permissão para excluir este caixa'; END IF;
  RETURN jsonb_build_object('deleted', true);
END $$;
GRANT EXECUTE ON FUNCTION public.delete_cash_register_full(uuid) TO authenticated;

CREATE OR REPLACE FUNCTION public.delete_financial_entry_full(_entry_id uuid)
RETURNS jsonb LANGUAGE plpgsql SECURITY INVOKER SET search_path = public AS $$
BEGIN
  PERFORM 1 FROM public.financial_entries WHERE id = _entry_id FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Lançamento não encontrado ou sem permissão para excluir'; END IF;
  DELETE FROM public.financial_entries WHERE (parent_entry_id = _entry_id OR root_entry_id = _entry_id) AND id <> _entry_id;
  DELETE FROM public.financial_entries WHERE id = _entry_id;
  IF NOT FOUND THEN RAISE EXCEPTION 'Sem permissão para excluir este lançamento'; END IF;
  RETURN jsonb_build_object('deleted', true);
END $$;
GRANT EXECUTE ON FUNCTION public.delete_financial_entry_full(uuid) TO authenticated;

CREATE OR REPLACE FUNCTION public.delete_service_full(_service_id uuid)
RETURNS jsonb LANGUAGE plpgsql SECURITY INVOKER SET search_path = public AS $$
BEGIN
  PERFORM 1 FROM public.services WHERE id = _service_id FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Serviço não encontrado ou sem permissão para excluir'; END IF;
  IF EXISTS (SELECT 1 FROM public.appointments WHERE service_id = _service_id) THEN
    RAISE EXCEPTION 'Serviço possui atendimentos na agenda; apague ou troque esses atendimentos antes';
  END IF;
  IF EXISTS (SELECT 1 FROM public.single_sales WHERE service_id = _service_id)
     OR EXISTS (SELECT 1 FROM public.appointment_additional_items WHERE service_id = _service_id) THEN
    RAISE EXCEPTION 'Serviço possui vendas registradas; apague as vendas antes';
  END IF;
  DELETE FROM public.services WHERE id = _service_id;
  IF NOT FOUND THEN RAISE EXCEPTION 'Sem permissão para excluir este serviço'; END IF;
  RETURN jsonb_build_object('deleted', true);
END $$;
GRANT EXECUTE ON FUNCTION public.delete_service_full(uuid) TO authenticated;

CREATE OR REPLACE FUNCTION public.bulk_delete_items(_entity text, _ids uuid[])
RETURNS jsonb LANGUAGE plpgsql SECURITY INVOKER SET search_path = public AS $$
DECLARE
  v_id uuid; v_deleted uuid[] := '{}'; v_blocked jsonb := '[]'::jsonb; v_table text; v_res jsonb; v_n int;
BEGIN
  IF auth.uid() IS NULL THEN RAISE EXCEPTION 'Não autenticado'; END IF;
  IF coalesce(array_length(_ids, 1), 0) = 0 THEN RETURN jsonb_build_object('deleted', '[]'::jsonb, 'blocked', '[]'::jsonb); END IF;
  IF array_length(_ids, 1) > 500 THEN RAISE EXCEPTION 'Selecione no máximo 500 itens por vez'; END IF;
  v_table := CASE _entity
    WHEN 'appointment' THEN 'appointments' WHEN 'client' THEN 'clients' WHEN 'product' THEN 'products'
    WHEN 'service' THEN 'services' WHEN 'cash_register' THEN 'cash_registers'
    WHEN 'cash_transaction' THEN 'cash_transactions' WHEN 'financial_entry' THEN 'financial_entries' END;
  IF v_table IS NULL THEN RAISE EXCEPTION 'Tipo de item não suportado'; END IF;

  FOREACH v_id IN ARRAY (SELECT array_agg(DISTINCT x) FROM unnest(_ids) x) LOOP
    BEGIN
      CASE _entity
        WHEN 'appointment' THEN
          v_res := public.delete_appointment_cascade(v_id);
          IF coalesce((v_res->>'deleted')::boolean, false) IS NOT TRUE THEN RAISE EXCEPTION 'Agendamento não encontrado'; END IF;
        WHEN 'client' THEN PERFORM public.force_delete_client(v_id);
        WHEN 'product' THEN PERFORM public.delete_product_safe(v_id);
        WHEN 'service' THEN PERFORM public.delete_service_full(v_id);
        WHEN 'cash_register' THEN PERFORM public.delete_cash_register_full(v_id);
        WHEN 'financial_entry' THEN PERFORM public.delete_financial_entry_full(v_id);
        WHEN 'cash_transaction' THEN
          DELETE FROM public.cash_transactions WHERE id = v_id;
          GET DIAGNOSTICS v_n = ROW_COUNT;
          IF v_n = 0 THEN RAISE EXCEPTION 'Movimento não encontrado ou sem permissão'; END IF;
      END CASE;
      v_deleted := v_deleted || v_id;
    EXCEPTION WHEN OTHERS THEN
      v_blocked := v_blocked || jsonb_build_object('id', v_id, 'reason', SQLERRM);
    END;
  END LOOP;

  IF array_length(v_deleted, 1) > 0 THEN
    BEGIN PERFORM public.purge_audit_for_deleted(v_table, v_deleted); EXCEPTION WHEN OTHERS THEN NULL; END;
  END IF;
  RETURN jsonb_build_object('deleted', to_jsonb(v_deleted), 'blocked', v_blocked);
END $$;
REVOKE EXECUTE ON FUNCTION public.bulk_delete_items(text, uuid[]) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.bulk_delete_items(text, uuid[]) TO authenticated;
REVOKE EXECUTE ON FUNCTION public.delete_cash_register_full(uuid) FROM PUBLIC, anon;
REVOKE EXECUTE ON FUNCTION public.delete_financial_entry_full(uuid) FROM PUBLIC, anon;
REVOKE EXECUTE ON FUNCTION public.delete_service_full(uuid) FROM PUBLIC, anon;
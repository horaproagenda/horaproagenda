-- 1) Remove os gatilhos que gravam histórico de alterações em todas as tabelas.
DO $$
DECLARE r record;
BEGIN
  FOR r IN
    SELECT n.nspname, c.relname, t.tgname
    FROM pg_trigger t
    JOIN pg_class c ON c.oid = t.tgrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    JOIN pg_proc p ON p.oid = t.tgfoid
    WHERE NOT t.tgisinternal
      AND n.nspname = 'public'
      AND p.proname IN ('audit_trigger_function','log_dml_changes','tg_audit_permission_change','tg_audit_visibility_change','log_seat_limit_change')
  LOOP
    EXECUTE format('DROP TRIGGER IF EXISTS %I ON %I.%I', r.tgname, r.nspname, r.relname);
  END LOOP;
END $$;

-- 2) Descarta qualquer gravação restante nas tabelas de registros (funções antigas continuam funcionando sem guardar nada).
CREATE OR REPLACE FUNCTION public.discard_activity_log_row()
RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$
BEGIN
  RETURN NULL;
END $$;
REVOKE EXECUTE ON FUNCTION public.discard_activity_log_row() FROM PUBLIC, anon, authenticated;

DROP TRIGGER IF EXISTS discard_rows ON public.access_logs;
CREATE TRIGGER discard_rows BEFORE INSERT ON public.access_logs FOR EACH ROW EXECUTE FUNCTION public.discard_activity_log_row();
DROP TRIGGER IF EXISTS discard_rows ON public.audit_logs;
CREATE TRIGGER discard_rows BEFORE INSERT ON public.audit_logs FOR EACH ROW EXECUTE FUNCTION public.discard_activity_log_row();
DROP TRIGGER IF EXISTS discard_rows ON public.audit_log;
CREATE TRIGGER discard_rows BEFORE INSERT ON public.audit_log FOR EACH ROW EXECUTE FUNCTION public.discard_activity_log_row();

-- 3) Apaga definitivamente os registros existentes.
TRUNCATE public.access_logs, public.audit_logs, public.audit_log;

-- 5) Limpeza de histórico de itens apagados: sem comandos dinâmicos (não há mais histórico).
CREATE OR REPLACE FUNCTION public.purge_audit_for_deleted(_table text, _ids uuid[])
RETURNS void LANGUAGE plpgsql SECURITY INVOKER SET search_path = public AS $$
BEGIN
  RETURN;
END $$;
REVOKE EXECUTE ON FUNCTION public.purge_audit_for_deleted(text, uuid[]) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.purge_audit_for_deleted(text, uuid[]) TO authenticated;
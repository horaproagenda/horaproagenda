CREATE OR REPLACE FUNCTION public.delete_cash_register_full(_register_id uuid)
RETURNS jsonb LANGUAGE plpgsql SECURITY INVOKER SET search_path = public AS $$
BEGIN
  PERFORM 1 FROM public.cash_registers WHERE id = _register_id FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Caixa não encontrado ou sem permissão para excluir'; END IF;
  DELETE FROM public.cash_register_entries WHERE cash_register_id = _register_id;
  DELETE FROM public.cash_transactions WHERE cash_register_id = _register_id;
  DELETE FROM public.cash_registers WHERE id = _register_id;
  IF NOT FOUND THEN RAISE EXCEPTION 'Sem permissão para excluir este caixa'; END IF;
  RETURN jsonb_build_object('deleted', true);
END $$;
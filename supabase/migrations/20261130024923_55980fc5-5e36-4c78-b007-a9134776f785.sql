CREATE OR REPLACE FUNCTION public.delete_boleto_installment_full(_id uuid)
RETURNS jsonb LANGUAGE plpgsql SECURITY INVOKER SET search_path = public AS $$
DECLARE v_sale uuid; v_target numeric; v_paid numeric; v_count int; v_payable int; v_cents bigint; v_base bigint; v_rem bigint; r record; i int := 0; j int := 0;
BEGIN
  IF auth.uid() IS NULL THEN RAISE EXCEPTION 'Não autenticado'; END IF;
  SELECT sale_id INTO v_sale FROM public.boleto_installments WHERE id = _id;
  IF NOT FOUND THEN RAISE EXCEPTION 'Parcela não encontrada ou sem permissão'; END IF;
  IF v_sale IS NOT NULL THEN PERFORM 1 FROM public.single_sales WHERE id = v_sale FOR UPDATE; END IF;

  DELETE FROM public.financial_entries WHERE notes ILIKE '%[boleto:' || _id::text || ']%';
  DELETE FROM public.boleto_installments WHERE id = _id;
  IF NOT FOUND THEN RAISE EXCEPTION 'Sem permissão para excluir esta parcela'; END IF;
  IF v_sale IS NULL THEN RETURN jsonb_build_object('deleted', true); END IF;

  -- Redistribui o saldo entre as parcelas ainda em aberto (mesma regra do aplicativo, em centavos).
  SELECT coalesce(final_amount, original_amount, 0) INTO v_target FROM public.single_sales WHERE id = v_sale;
  SELECT count(*), coalesce(sum(amount) FILTER (WHERE status = 'paid'), 0), count(*) FILTER (WHERE status <> 'paid')
    INTO v_count, v_paid, v_payable
    FROM public.boleto_installments WHERE sale_id = v_sale AND status IN ('pending','overdue','paid');
  v_cents := greatest(0, round((v_target - v_paid) * 100));
  IF v_payable > 0 THEN v_base := v_cents / v_payable; v_rem := v_cents - v_base * v_payable; END IF;

  FOR r IN SELECT id, status FROM public.boleto_installments
           WHERE sale_id = v_sale AND status IN ('pending','overdue','paid')
           ORDER BY due_date, installment_number LOOP
    i := i + 1;
    IF r.status = 'paid' THEN
      UPDATE public.boleto_installments SET installment_number = i, total_installments = v_count, updated_at = now() WHERE id = r.id;
    ELSE
      UPDATE public.boleto_installments
        SET installment_number = i, total_installments = v_count, updated_at = now(),
            amount = (v_base + CASE WHEN j < v_rem THEN 1 ELSE 0 END)::numeric / 100
        WHERE id = r.id;
      j := j + 1;
    END IF;
  END LOOP;
  UPDATE public.single_sales SET installments = v_count, updated_at = now() WHERE id = v_sale;
  RETURN jsonb_build_object('deleted', true, 'sale_id', v_sale, 'remaining', v_count);
END $$;
REVOKE EXECUTE ON FUNCTION public.delete_boleto_installment_full(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.delete_boleto_installment_full(uuid) TO authenticated;

CREATE OR REPLACE FUNCTION public.bulk_delete_items(_entity text, _ids uuid[])
RETURNS jsonb LANGUAGE plpgsql SET search_path TO 'public' AS $function$
DECLARE
  v_id uuid; v_deleted uuid[] := '{}'; v_blocked jsonb := '[]'::jsonb; v_res jsonb; v_n int;
BEGIN
  IF auth.uid() IS NULL THEN RAISE EXCEPTION 'Não autenticado'; END IF;
  IF coalesce(array_length(_ids, 1), 0) = 0 THEN RETURN jsonb_build_object('deleted', '[]'::jsonb, 'blocked', '[]'::jsonb); END IF;
  IF array_length(_ids, 1) > 500 THEN RAISE EXCEPTION 'Selecione no máximo 500 itens por vez'; END IF;
  IF _entity NOT IN ('appointment','client','product','service','cash_register','cash_transaction','financial_entry','boleto_installment') THEN
    RAISE EXCEPTION 'Tipo de item não suportado';
  END IF;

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
        WHEN 'boleto_installment' THEN PERFORM public.delete_boleto_installment_full(v_id);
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
  RETURN jsonb_build_object('deleted', to_jsonb(v_deleted), 'blocked', v_blocked);
END $function$;

-- Fila de exclusão por falta de pagamento: só super administrador vê e adia.
CREATE OR REPLACE FUNCTION public.list_unpaid_purge_queue()
RETURNS TABLE(owner_user_id uuid, email text, status text, blocked_at timestamptz, purge_at timestamptz)
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF NOT public.has_role(auth.uid(), 'super_admin') THEN RAISE EXCEPTION 'Sem permissão' USING ERRCODE = '42501'; END IF;
  RETURN QUERY
  SELECT s.owner_user_id, u.email::text, s.status,
         coalesce(s.suspended_at, s.canceled_at, s.current_period_end, s.trial_ends_at),
         greatest(coalesce(s.suspended_at, s.canceled_at, s.current_period_end, s.trial_ends_at) + interval '90 days',
                  coalesce(s.purge_postponed_until, '-infinity'::timestamptz))
  FROM public.account_subscriptions s
  LEFT JOIN auth.users u ON u.id = s.owner_user_id
  WHERE s.status IN ('suspended','canceled','expired') AND NOT coalesce(s.is_grandfathered, false)
  ORDER BY 5;
END $$;
REVOKE EXECUTE ON FUNCTION public.list_unpaid_purge_queue() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.list_unpaid_purge_queue() TO authenticated;

CREATE OR REPLACE FUNCTION public.postpone_unpaid_purge(_owner uuid)
RETURNS timestamptz LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE v_base timestamptz; v_new timestamptz;
BEGIN
  IF NOT public.has_role(auth.uid(), 'super_admin') THEN RAISE EXCEPTION 'Sem permissão' USING ERRCODE = '42501'; END IF;
  SELECT greatest(coalesce(suspended_at, canceled_at, current_period_end, trial_ends_at) + interval '90 days',
                  coalesce(purge_postponed_until, '-infinity'::timestamptz), now())
    INTO v_base FROM public.account_subscriptions WHERE owner_user_id = _owner FOR UPDATE;
  IF v_base IS NULL THEN RAISE EXCEPTION 'Conta não encontrada'; END IF;
  v_new := v_base + interval '30 days';
  UPDATE public.account_subscriptions SET purge_postponed_until = v_new WHERE owner_user_id = _owner;
  RETURN v_new;
END $$;
REVOKE EXECUTE ON FUNCTION public.postpone_unpaid_purge(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.postpone_unpaid_purge(uuid) TO authenticated;
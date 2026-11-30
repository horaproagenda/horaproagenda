ALTER TABLE public.account_subscriptions
  ADD COLUMN IF NOT EXISTS purge_postponed_until timestamptz,
  ADD COLUMN IF NOT EXISTS purge_warnings_sent jsonb NOT NULL DEFAULT '{}'::jsonb;

CREATE OR REPLACE FUNCTION public.purge_orphan_rows()
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE v_sp int; v_ptp int; v_jobs int;
BEGIN
  DELETE FROM public.service_products sp WHERE NOT EXISTS (SELECT 1 FROM public.products p WHERE p.id = sp.product_id)
     OR NOT EXISTS (SELECT 1 FROM public.services s WHERE s.id = sp.service_id);
  GET DIAGNOSTICS v_sp = ROW_COUNT;
  DELETE FROM public.package_template_products x WHERE NOT EXISTS (SELECT 1 FROM public.products p WHERE p.id = x.product_id)
     OR NOT EXISTS (SELECT 1 FROM public.package_templates t WHERE t.id = x.template_id);
  GET DIAGNOSTICS v_ptp = ROW_COUNT;
  DELETE FROM public.storage_cleanup_jobs WHERE status = 'done' AND updated_at < now() - interval '30 days';
  GET DIAGNOSTICS v_jobs = ROW_COUNT;
  RETURN jsonb_build_object('service_products', v_sp, 'package_template_products', v_ptp, 'cleanup_jobs', v_jobs);
END $$;
REVOKE EXECUTE ON FUNCTION public.purge_orphan_rows() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.purge_orphan_rows() TO service_role;

CREATE OR REPLACE FUNCTION public.delete_manual_product_consumption(_id uuid)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE p public.products; r public.product_daily_consumption;
BEGIN
  SELECT * INTO p FROM public.products WHERE id = (SELECT product_id FROM public.product_daily_consumption WHERE id = _id) FOR UPDATE;
  IF auth.uid() IS NULL OR p.id IS NULL OR NOT public._can_manage_product_purchase(p) OR NOT public.can_write_record(p.owner_professional_id,'produtos','edit') THEN
    RAISE EXCEPTION 'Você não tem permissão para apagar este consumo.' USING ERRCODE='42501';
  END IF;
  SELECT * INTO r FROM public.product_daily_consumption WHERE id = _id FOR UPDATE;
  IF r.request_id IS NULL OR r.stock_quantity IS NULL OR r.cycle_key IS NOT NULL THEN
    RAISE EXCEPTION 'Este consumo pertence a um ciclo de uso. Corrija pela operação de uso do produto.';
  END IF;
  IF r.cancelled_at IS NULL THEN
    UPDATE public.products SET current_stock = current_stock + r.stock_quantity, updated_by = auth.uid() WHERE id = p.id;
  END IF;
  DELETE FROM public.product_daily_consumption WHERE id = r.id;
  RETURN jsonb_build_object('deleted', true);
END $$;
REVOKE EXECUTE ON FUNCTION public.delete_manual_product_consumption(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.delete_manual_product_consumption(uuid) TO authenticated;
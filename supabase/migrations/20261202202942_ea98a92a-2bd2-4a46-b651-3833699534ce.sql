CREATE OR REPLACE FUNCTION public.tg_block_appointment_conflicts()
 RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public'
AS $function$
DECLARE v_msg text;
BEGIN
  -- Unassigning a professional (e.g. professional deletion) never creates a conflict
  IF TG_OP = 'UPDATE' AND NEW.professional_id IS NULL AND OLD.professional_id IS NOT NULL
     AND NEW.start_time IS NOT DISTINCT FROM OLD.start_time
     AND NEW.end_time IS NOT DISTINCT FROM OLD.end_time
     AND NEW.room_id IS NOT DISTINCT FROM OLD.room_id
     AND NEW.equipment_id IS NOT DISTINCT FROM OLD.equipment_id THEN
    RETURN NEW;
  END IF;
  v_msg := public.appointment_conflict_reason(
    NEW.id, NEW.professional_id, NEW.room_id, NEW.equipment_id,
    NEW.start_time, NEW.end_time, NEW.status::text);
  IF v_msg IS NOT NULL THEN
    RAISE EXCEPTION '%', v_msg USING ERRCODE = 'P0001';
  END IF;
  RETURN NEW;
END;
$function$;

CREATE OR REPLACE FUNCTION public._assert_professional_admin(_professional_id uuid)
RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE _owner uuid;
BEGIN
  IF NOT public.has_role(auth.uid(), 'admin') THEN
    RAISE EXCEPTION 'Apenas administradores podem excluir profissionais.';
  END IF;
  SELECT account_owner_id INTO _owner FROM public.professionals WHERE id = _professional_id;
  IF NOT FOUND THEN RAISE EXCEPTION 'Profissional não encontrado.'; END IF;
  IF _owner IS NOT NULL AND _owner <> public.current_account_owner_id() THEN
    RAISE EXCEPTION 'Profissional pertence a outra conta.' USING ERRCODE='42501';
  END IF;
  RETURN _owner;
END $$;
REVOKE ALL ON FUNCTION public._assert_professional_admin(uuid) FROM PUBLIC, anon, authenticated;

CREATE OR REPLACE FUNCTION public.professional_deletion_impact(_professional_id uuid)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
BEGIN
  PERFORM public._assert_professional_admin(_professional_id);
  RETURN jsonb_build_object(
    'appointments', (SELECT count(*) FROM appointments WHERE professional_id=_professional_id),
    'clients', (SELECT count(*) FROM clients WHERE assigned_professional_id=_professional_id),
    'services', (SELECT count(*) FROM services WHERE professional_id=_professional_id),
    'packages', (SELECT count(*) FROM service_packages WHERE professional_id=_professional_id),
    'package_templates', (SELECT count(*) FROM package_templates WHERE professional_id=_professional_id),
    'documents', (SELECT count(*) FROM client_documents d JOIN clients c ON c.id=d.client_id WHERE c.assigned_professional_id=_professional_id),
    'financial', (SELECT count(*) FROM financial_entries WHERE professional_id=_professional_id)
  );
END $$;
REVOKE ALL ON FUNCTION public.professional_deletion_impact(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.professional_deletion_impact(uuid) TO authenticated;

DROP FUNCTION IF EXISTS public.force_delete_professional(uuid);

CREATE OR REPLACE FUNCTION public.force_delete_professional(_professional_id uuid, _mode text DEFAULT 'detach')
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE
  _user uuid; r record; _kept int := 0;
BEGIN
  IF _mode NOT IN ('detach','purge') THEN RAISE EXCEPTION 'Opção de exclusão inválida.'; END IF;
  PERFORM public._assert_professional_admin(_professional_id);
  SELECT user_id INTO _user FROM public.professionals WHERE id = _professional_id;

  IF _mode = 'purge' THEN
    FOR r IN SELECT id FROM clients WHERE assigned_professional_id=_professional_id LOOP
      PERFORM public.force_delete_client(r.id);
    END LOOP;
    FOR r IN SELECT id FROM appointments WHERE professional_id=_professional_id LOOP
      PERFORM public.delete_appointment_cascade(r.id);
    END LOOP;
    FOR r IN SELECT id FROM service_packages WHERE professional_id=_professional_id LOOP
      BEGIN
        DELETE FROM package_appointments WHERE package_id = r.id;
        DELETE FROM service_packages WHERE id = r.id;
      EXCEPTION WHEN OTHERS THEN _kept := _kept + 1;
      END;
    END LOOP;
    FOR r IN SELECT id FROM package_templates WHERE professional_id=_professional_id LOOP
      BEGIN DELETE FROM package_templates WHERE id = r.id;
      EXCEPTION WHEN OTHERS THEN _kept := _kept + 1; END;
    END LOOP;
    FOR r IN SELECT id FROM services WHERE professional_id=_professional_id LOOP
      BEGIN PERFORM public.delete_service_full(r.id);
      EXCEPTION WHEN OTHERS THEN _kept := _kept + 1; END;
    END LOOP;
  END IF;

  UPDATE appointments SET professional_id=NULL WHERE professional_id=_professional_id;
  UPDATE appointment_additional_items SET professional_id=NULL WHERE professional_id=_professional_id;
  UPDATE services SET professional_id=NULL WHERE professional_id=_professional_id;
  UPDATE service_packages SET professional_id=NULL WHERE professional_id=_professional_id;
  UPDATE package_templates SET professional_id=NULL WHERE professional_id=_professional_id;
  UPDATE package_template_steps SET default_professional_id=NULL WHERE default_professional_id=_professional_id;
  UPDATE financial_entries SET professional_id=NULL WHERE professional_id=_professional_id;
  UPDATE cash_register_entries SET professional_id=NULL WHERE professional_id=_professional_id;
  UPDATE document_fill_links SET professional_id=NULL WHERE professional_id=_professional_id;
  UPDATE product_daily_consumption SET professional_id=NULL WHERE professional_id=_professional_id;
  UPDATE client_credit_transactions SET professional_id=NULL WHERE professional_id=_professional_id;
  UPDATE waitlist SET professional_id=NULL WHERE professional_id=_professional_id;
  UPDATE whatsapp_send_queue SET professional_id=NULL WHERE professional_id=_professional_id;
  UPDATE clients SET assigned_professional_id=NULL WHERE assigned_professional_id=_professional_id;
  UPDATE ultramsg_instance_pool SET assigned_professional_id=NULL, status='available' WHERE assigned_professional_id=_professional_id;

  DELETE FROM professional_absences WHERE professional_id=_professional_id;
  DELETE FROM professional_credentials WHERE professional_id=_professional_id;
  DELETE FROM professional_service_commissions WHERE professional_id=_professional_id;
  DELETE FROM professional_whatsapp_credentials WHERE professional_id=_professional_id;
  DELETE FROM client_registration_links WHERE professional_id=_professional_id;

  IF _user IS NOT NULL THEN
    DELETE FROM user_roles WHERE user_id=_user AND role='professional';
  END IF;
  DELETE FROM professionals WHERE id=_professional_id;
  RETURN jsonb_build_object('mode', _mode, 'kept_unlinked', _kept);
END $$;
REVOKE ALL ON FUNCTION public.force_delete_professional(uuid, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.force_delete_professional(uuid, text) TO authenticated;
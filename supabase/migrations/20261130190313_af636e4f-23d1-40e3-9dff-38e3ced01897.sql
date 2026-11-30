CREATE OR REPLACE FUNCTION util.project_url() RETURNS text LANGUAGE sql SECURITY DEFINER SET search_path='' AS $$ select 'https://nsgcllrbswodjoadybsj.supabase.co'::text $$;
CREATE OR REPLACE FUNCTION util.invoke_edge_function(name text, body jsonb, timeout_milliseconds integer DEFAULT 30000)
 RETURNS void LANGUAGE plpgsql SET search_path='' AS $function$
begin
  perform net.http_post(
    url => util.project_url() || '/functions/v1/' || name,
    headers => jsonb_build_object('Content-Type', 'application/json'),
    body => body,
    timeout_milliseconds => timeout_milliseconds
  );
end; $function$;
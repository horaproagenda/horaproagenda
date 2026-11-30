CREATE OR REPLACE FUNCTION util.process_embeddings(batch_size integer DEFAULT 3, max_requests integer DEFAULT 1, timeout_milliseconds integer DEFAULT 30000)
 RETURNS void LANGUAGE plpgsql SET search_path = '' AS $function$
declare job_batches jsonb[]; batch jsonb;
begin
  with numbered_jobs as (
    select message || jsonb_build_object('jobId', msg_id) as job_info,
           (row_number() over (order by msg_id) - 1) / batch_size as batch_num
    from pgmq.read(queue_name => 'embedding_jobs', vt => timeout_milliseconds / 1000, qty => max_requests * batch_size)
  ), batched_jobs as (
    select jsonb_agg(job_info) as batch_array, batch_num from numbered_jobs group by batch_num
  )
  select array_agg(batch_array) from batched_jobs into job_batches;
  if job_batches is null then return; end if;
  foreach batch in array job_batches loop
    perform util.invoke_edge_function(name => 'embed', body => batch, timeout_milliseconds => timeout_milliseconds);
  end loop;
end; $function$;
DROP INDEX IF EXISTS public.documents_embedding_idx;
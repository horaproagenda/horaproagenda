// deno-lint-ignore-file no-explicit-any
/** Apaga arquivos da fila de limpeza; arquivo ainda referenciado é só retirado da fila. */
export async function processStorageCleanup(admin: any, limit = 500) {
  const { data: jobs, error } = await admin
    .from("storage_cleanup_jobs")
    .select("id, bucket, path, attempts")
    .in("status", ["pending", "failed"])
    .lt("attempts", 5)
    .order("created_at")
    .limit(limit);
  if (error) throw error;
  let removed = 0, failed = 0, kept = 0;
  for (const job of jobs ?? []) {
    const table = job.bucket === "client-photos" ? "treatment_photos" : "client_documents";
    const { count } = await admin.from(table).select("id", { count: "exact", head: true }).eq("file_path", job.path);
    if ((count ?? 0) > 0) {
      await admin.from("storage_cleanup_jobs").update({ status: "kept", updated_at: new Date().toISOString() }).eq("id", job.id);
      kept++;
      continue;
    }
    const { error: rmErr } = await admin.storage.from(job.bucket).remove([job.path]);
    await admin.from("storage_cleanup_jobs").update({
      status: rmErr ? "failed" : "done",
      attempts: job.attempts + 1,
      last_error: rmErr?.message ?? null,
      updated_at: new Date().toISOString(),
    }).eq("id", job.id);
    if (rmErr) failed++; else removed++;
  }
  return { removed, failed, kept };
}

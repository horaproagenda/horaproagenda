import { supabase } from '@/integrations/supabase/client';

export type BulkEntity = 'appointment' | 'client' | 'product' | 'service' | 'cash_register' | 'cash_transaction' | 'financial_entry';
export interface BulkDeleteResult { deleted: string[]; blocked: Array<{ id: string; reason: string }> }

export const BULK_DELETE_MAX = 500;
/** A partir deste número a confirmação pede para digitar EXCLUIR. */
export const BULK_TYPED_CONFIRM_THRESHOLD = 10;

/** Lista até 10 nomes e resume o restante, para a confirmação não ficar enorme. */
export function bulkNamesPreview(names: string[], limit = 10): string[] {
  const shown = names.slice(0, limit);
  return names.length > limit ? [...shown, `e mais ${names.length - limit}`] : shown;
}

export function summarizeBulkResult(result: BulkDeleteResult): string {
  const d = result.deleted.length, b = result.blocked.length;
  const done = `${d} ${d === 1 ? 'item apagado' : 'itens apagados'}`;
  if (!b) return done;
  const reasons = Array.from(new Set(result.blocked.map(x => x.reason))).slice(0, 2).join('; ');
  return `${done}, ${b} não ${b === 1 ? 'pôde' : 'puderam'} ser ${b === 1 ? 'apagado' : 'apagados'} (${reasons})`;
}

/** Pede ao servidor para esvaziar a fila de arquivos de itens já apagados; nunca bloqueia a exclusão. */
export function triggerStorageCleanup() {
  void supabase.functions.invoke('process-storage-cleanup', { body: {} }).catch(() => undefined);
}

/** Cada item segue no servidor as mesmas regras e permissões do apagar individual. */
export async function bulkDeleteItems(entity: BulkEntity, ids: string[]): Promise<BulkDeleteResult> {
  const unique = Array.from(new Set(ids));
  const total: BulkDeleteResult = { deleted: [], blocked: [] };
  for (let i = 0; i < unique.length; i += BULK_DELETE_MAX) {
    const { data, error } = await (supabase as any).rpc('bulk_delete_items', { _entity: entity, _ids: unique.slice(i, i + BULK_DELETE_MAX) });
    if (error) throw error;
    total.deleted.push(...((data?.deleted ?? []) as string[]));
    total.blocked.push(...((data?.blocked ?? []) as BulkDeleteResult['blocked']));
  }
  if (total.deleted.length && (entity === 'client' || entity === 'appointment')) triggerStorageCleanup();
  return total;
}

import { useState } from 'react';
import { Loader2, Trash2, X } from 'lucide-react';
import { useQueryClient } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { toast } from '@/lib/toast';
import { confirmDeletion } from '@/lib/deletionConfirmation';
import { invalidateAfterPurge } from '@/lib/deletionCleanup';
import { BULK_TYPED_CONFIRM_THRESHOLD, bulkDeleteItems, bulkNamesPreview, summarizeBulkResult, type BulkEntity, type BulkDeleteResult } from '@/lib/bulkDelete';

interface BulkDeleteBarProps {
  entity?: BulkEntity;
  /** Ids e nomes dos itens selecionados, na ordem da lista. */
  items: Array<{ id: string; name: string }>;
  noun: string;
  removed: string[];
  preserved?: string[];
  onClear: () => void;
  onDone?: (result: BulkDeleteResult) => void;
  /** Para telas cuja exclusão ainda roda item a item no aplicativo. */
  customDelete?: (ids: string[]) => Promise<BulkDeleteResult>;
}

export function BulkDeleteBar({ entity, items, noun, removed, preserved, onClear, onDone, customDelete }: BulkDeleteBarProps) {
  const [busy, setBusy] = useState(false);
  const queryClient = useQueryClient();
  if (items.length === 0) return null;

  const run = async () => {
    const ok = await confirmDeletion({
      itemName: `${items.length} ${noun}`,
      removed: ['Itens selecionados:', ...bulkNamesPreview(items.map(i => i.name)), ...removed],
      preserved,
      details: ['Itens que não puderem ser apagados serão mantidos e listados no final; os demais serão apagados.'],
      requireTyping: items.length > BULK_TYPED_CONFIRM_THRESHOLD ? 'EXCLUIR' : undefined,
    });
    if (!ok) return;
    setBusy(true);
    try {
      const ids = items.map(i => i.id);
      const result = customDelete ? await customDelete(ids) : await bulkDeleteItems(entity!, ids);
      invalidateAfterPurge(queryClient);
      queryClient.invalidateQueries({ queryKey: ['services'] });
      queryClient.invalidateQueries({ queryKey: ['payables'] });
      const message = summarizeBulkResult(result);
      if (result.blocked.length) toast.warning(message); else toast.success(message);
      onClear();
      onDone?.(result);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Não foi possível apagar os itens selecionados');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="fixed inset-x-2 bottom-[calc(1rem+env(safe-area-inset-bottom))] z-50 mx-auto flex max-w-xl items-center justify-between gap-2 rounded-lg border bg-background p-2 shadow-lg" role="region" aria-label="Exclusão em lote">
      <span className="pl-2 text-sm font-medium">{items.length} selecionado{items.length > 1 ? 's' : ''}</span>
      <div className="flex gap-2">
        <Button variant="ghost" size="sm" onClick={onClear} disabled={busy}><X className="mr-1 h-4 w-4" />Limpar</Button>
        <Button variant="destructive" size="sm" onClick={run} disabled={busy}>
          {busy ? <Loader2 className="mr-1 h-4 w-4 animate-spin" /> : <Trash2 className="mr-1 h-4 w-4" />}
          Excluir selecionados ({items.length})
        </Button>
      </div>
    </div>
  );
}

import { useCallback, useEffect, useMemo, useState } from 'react';

/** Seleção por id que descarta itens que saíram da lista (filtro, exclusão ou troca de página). */
export function useBulkSelection(visibleIds: string[]) {
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const key = visibleIds.join('|');
  useEffect(() => {
    setSelected(prev => {
      const visible = new Set(visibleIds);
      const next = new Set([...prev].filter(id => visible.has(id)));
      return next.size === prev.size ? prev : next;
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
  const toggle = useCallback((id: string) => setSelected(prev => {
    const next = new Set(prev); if (next.has(id)) next.delete(id); else next.add(id); return next;
  }), []);
  const allSelected = visibleIds.length > 0 && visibleIds.every(id => selected.has(id));
  const toggleAll = useCallback(() => setSelected(allSelected ? new Set() : new Set(visibleIds)), [allSelected, key]); // eslint-disable-line react-hooks/exhaustive-deps
  const clear = useCallback(() => setSelected(new Set()), []);
  const ids = useMemo(() => [...selected], [selected]);
  return { selected, ids, count: selected.size, isSelected: (id: string) => selected.has(id), toggle, toggleAll, allSelected, clear };
}

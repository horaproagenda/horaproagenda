import { CheckSquare, Square } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';

/** Liga o modo de seleção e marca/desmarca todos os itens filtrados. */
export function BulkSelectToggle({ active, onActiveChange, allSelected, onToggleAll, total }: {
  active: boolean; onActiveChange: (v: boolean) => void; allSelected: boolean; onToggleAll: () => void; total: number;
}) {
  if (total === 0 && !active) return null;
  return <div className="flex items-center gap-2">
    <Button type="button" variant={active ? 'secondary' : 'outline'} size="sm" onClick={() => onActiveChange(!active)}>
      {active ? 'Cancelar seleção' : 'Selecionar'}
    </Button>
    {active && <Button type="button" variant="ghost" size="sm" onClick={onToggleAll}>
      {allSelected ? <CheckSquare className="mr-1 h-4 w-4" /> : <Square className="mr-1 h-4 w-4" />}
      {allSelected ? 'Desmarcar todos' : `Selecionar todos (${total})`}
    </Button>}
  </div>;
}

/** Caixa de seleção que não abre o item ao ser clicada. */
export function BulkItemCheckbox({ checked, onToggle, label }: { checked: boolean; onToggle: () => void; label: string }) {
  return <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center" onClick={e => { e.stopPropagation(); e.preventDefault(); onToggle(); }} onClickCapture={e => e.stopPropagation()}>
    <Checkbox checked={checked} aria-label={`Selecionar ${label}`} />
  </span>;
}

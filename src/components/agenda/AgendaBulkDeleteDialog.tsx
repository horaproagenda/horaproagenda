import { useState } from 'react';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { BulkDeleteBar } from '@/components/BulkDeleteBar';
import { BulkItemCheckbox, BulkSelectToggle } from '@/components/BulkSelectControls';
import { useBulkSelection } from '@/hooks/useBulkSelection';

interface AgendaItem { id: string; start_time: string; client?: { name?: string | null } | null }

/** Lista os atendimentos do dia escolhido para apagar vários de uma vez. */
export function AgendaBulkDeleteDialog({ date, appointments, getTitle }: {
  date: Date; appointments: AgendaItem[]; getTitle: (apt: any) => string;
}) {
  const [open, setOpen] = useState(false);
  const selection = useBulkSelection(open ? appointments.map(a => a.id) : []);
  const label = (a: AgendaItem) => `${format(new Date(a.start_time), 'HH:mm')} — ${a.client?.name ?? 'Cliente'} — ${getTitle(a)}`;
  const items = appointments.filter(a => selection.isSelected(a.id)).map(a => ({ id: a.id, name: label(a) }));
  if (appointments.length === 0) return null;
  return <>
    <Button variant="outline" size="sm" onClick={() => setOpen(true)}><Trash2 className="mr-1 h-4 w-4" />Excluir vários</Button>
    <Dialog open={open} onOpenChange={v => { setOpen(v); if (!v) selection.clear(); }}>
      <DialogContent className="max-h-[calc(100dvh-2rem)] overflow-y-auto pb-24">
        <DialogHeader>
          <DialogTitle>Excluir atendimentos de {format(date, "dd 'de' MMMM", { locale: ptBR })}</DialogTitle>
          <DialogDescription>Marque os atendimentos que deseja apagar definitivamente.</DialogDescription>
        </DialogHeader>
        <BulkSelectToggle active onActiveChange={() => setOpen(false)} allSelected={selection.allSelected} onToggleAll={selection.toggleAll} total={appointments.length} />
        <ul className="divide-y rounded-md border">
          {appointments.map(a => <li key={a.id} className="flex items-center gap-1 pr-2 text-sm cursor-pointer" onClick={() => selection.toggle(a.id)}>
            <BulkItemCheckbox checked={selection.isSelected(a.id)} onToggle={() => selection.toggle(a.id)} label={label(a)} />
            <span className="min-w-0 break-words">{label(a)}</span>
          </li>)}
        </ul>
        <BulkDeleteBar entity="appointment" noun="atendimentos" items={items} onClear={selection.clear}
          onDone={r => { if (r.blocked.length === 0) setOpen(false); }}
          removed={['Atendimento, lembretes, itens extras, consumo de produtos e pagamento avulso ligado a ele']}
          preserved={['Sessões de pacote voltam a ficar disponíveis para agendar', 'Pagamentos de pacotes continuam no pacote']} />
      </DialogContent>
    </Dialog>
  </>;
}

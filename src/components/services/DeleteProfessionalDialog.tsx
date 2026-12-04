import { useState } from 'react';
import {
  AlertDialog, AlertDialogCancel, AlertDialogContent, AlertDialogDescription,
  AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';
import {
  canConfirmProfessionalDeletion, describeImpact,
  type ProfessionalDeletionImpact, type ProfessionalDeletionMode,
} from '@/lib/professionalDeletion';

interface Props {
  open: boolean;
  name: string;
  impact: ProfessionalDeletionImpact | null;
  busy: boolean;
  onCancel: () => void;
  onConfirm: (mode: ProfessionalDeletionMode) => void;
}

export function DeleteProfessionalDialog(props: Props) {
  // A controlled close does not trigger onOpenChange. Remount the stateful dialog
  // so a completed deletion can never authorize the next professional.
  return <DeleteProfessionalDialogState key={props.open ? `open:${props.name}` : 'closed'} {...props} />;
}

function DeleteProfessionalDialogState({ open, name, impact, busy, onCancel, onConfirm }: Props) {
  const [mode, setMode] = useState<ProfessionalDeletionMode>('detach');
  const [typed, setTyped] = useState('');
  const items = impact ? describeImpact(impact) : [];

  return (
    <AlertDialog open={open} onOpenChange={(o) => { if (!o && !busy) { setMode('detach'); setTyped(''); onCancel(); } }}>
      <AlertDialogContent className="max-h-[90dvh] overflow-y-auto">
        <AlertDialogHeader>
          <AlertDialogTitle>Apagar profissional “{name}”</AlertDialogTitle>
          <AlertDialogDescription>
            {items.length > 0 ? 'Estes dados estão ligados a este profissional:' : 'Não há dados ligados a este profissional.'}
          </AlertDialogDescription>
        </AlertDialogHeader>
        {items.length > 0 && (
          <ul className="list-disc pl-5 text-sm text-muted-foreground space-y-0.5">
            {items.map((t) => <li key={t}>{t}</li>)}
          </ul>
        )}
        <RadioGroup value={mode} onValueChange={(v) => setMode(v as ProfessionalDeletionMode)} className="gap-2">
          <Label htmlFor="pd-detach" className="flex gap-3 rounded-md border p-3 cursor-pointer font-normal">
            <RadioGroupItem id="pd-detach" value="detach" className="mt-0.5" />
            <span><span className="font-medium block">Manter os cadastros</span>
              Apaga só o profissional. Agendamentos, clientes, serviços, pacotes, kits e documentos continuam, sem profissional vinculado.</span>
          </Label>
          <Label htmlFor="pd-purge" className="flex gap-3 rounded-md border border-destructive/40 p-3 cursor-pointer font-normal">
            <RadioGroupItem id="pd-purge" value="purge" className="mt-0.5" />
            <span><span className="font-medium block text-destructive">Apagar tudo</span>
              Apaga definitivamente o profissional e todos os dados listados acima, incluindo arquivos dos documentos. Não dá para desfazer.</span>
          </Label>
        </RadioGroup>
        {mode === 'purge' && (
          <div className="space-y-1">
            <Label htmlFor="pd-typed">Digite EXCLUIR para confirmar</Label>
            <Input id="pd-typed" value={typed} onChange={(e) => setTyped(e.target.value)} autoComplete="off" />
          </div>
        )}
        <AlertDialogFooter>
          <AlertDialogCancel disabled={busy}>Cancelar</AlertDialogCancel>
          <Button
            variant="destructive"
            disabled={busy || !canConfirmProfessionalDeletion(mode, typed)}
            onClick={() => onConfirm(mode)}
          >
            {busy ? 'Apagando…' : mode === 'purge' ? 'Apagar tudo' : 'Apagar profissional'}
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

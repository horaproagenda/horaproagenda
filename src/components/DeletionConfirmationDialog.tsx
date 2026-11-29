import { useEffect, useState, useSyncExternalStore } from 'react';
import { Input } from '@/components/ui/input';
import { useLocation } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';
import { getPendingDeletion, resolveDeletion, subscribeDeletion, type DeletionConfirmation } from '@/lib/deletionConfirmation';

export function DeletionSummary({ itemName, removed, preserved, details }: Omit<DeletionConfirmation, 'requireTyping'> & { requireTyping?: string }) {
  return <span className="block space-y-3 break-words">
    <span className="block">Excluir permanentemente <strong>“{itemName}”</strong>?</span>
    <span className="block"><strong>Serão removidos:</strong>{removed.map(item => <span className="block pl-3" key={item}>• {item}</span>)}</span>
    {!!preserved?.length && <span className="block"><strong>Serão mantidos:</strong>{preserved.map(item => <span className="block pl-3" key={item}>• {item}</span>)}</span>}
    {details?.map(item => <span className="block" key={item}>{item}</span>)}
    <span className="block font-medium text-destructive">Esta ação não pode ser desfeita.</span>
  </span>;
}

export function DeletionConfirmationDialog() {
  const request = useSyncExternalStore(subscribeDeletion, getPendingDeletion, () => null);
  const { pathname } = useLocation();
  const { user } = useAuth();
  const [typed, setTyped] = useState('');
  useEffect(() => () => resolveDeletion(false), [pathname, user?.id]);
  useEffect(() => { setTyped(''); }, [request]);
  const locked = !!request?.requireTyping && typed.trim().toUpperCase() !== request.requireTyping;
  return <AlertDialog open={!!request} onOpenChange={open => { if (!open) resolveDeletion(false); }}>
    <AlertDialogContent className="max-h-[calc(100dvh-2rem)] overflow-y-auto">
      <AlertDialogHeader>
        <AlertDialogTitle>Confirmar exclusão definitiva</AlertDialogTitle>
        <AlertDialogDescription>{request && <DeletionSummary {...request} />}</AlertDialogDescription>
      </AlertDialogHeader>
      {request?.requireTyping && <div className="space-y-1">
        <label htmlFor="deletion-typed" className="text-sm">Digite <strong>{request.requireTyping}</strong> para confirmar</label>
        <Input id="deletion-typed" value={typed} onChange={e => setTyped(e.target.value)} autoComplete="off" />
      </div>}
      <AlertDialogFooter>
        <AlertDialogCancel onClick={() => resolveDeletion(false)}>Cancelar</AlertDialogCancel>
        <AlertDialogAction className="bg-destructive text-destructive-foreground hover:bg-destructive/90" disabled={locked} onClick={() => { if (!locked) resolveDeletion(true); }}>Excluir permanentemente</AlertDialogAction>
      </AlertDialogFooter>
    </AlertDialogContent>
  </AlertDialog>;
}
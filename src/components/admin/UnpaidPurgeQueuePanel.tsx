import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { toast } from '@/lib/toast';

type Row = { owner_user_id: string; email: string | null; status: string; blocked_at: string | null; purge_at: string | null };
const fmt = (d: string | null) => (d ? new Date(d).toLocaleDateString('pt-BR') : '—');

export function UnpaidPurgeQueuePanel() {
  const qc = useQueryClient();
  const { data = [], isLoading } = useQuery({
    queryKey: ['unpaid-purge-queue'],
    queryFn: async () => {
      const { data, error } = await (supabase.rpc as any)('list_unpaid_purge_queue');
      if (error) throw error;
      return (data ?? []) as Row[];
    },
  });
  const postpone = useMutation({
    mutationFn: async (owner: string) => {
      const { error } = await (supabase.rpc as any)('postpone_unpaid_purge', { _owner: owner });
      if (error) throw error;
    },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['unpaid-purge-queue'] }); toast.success('Exclusão adiada por 30 dias'); },
    onError: (e: any) => toast.error(e?.message ?? 'Não foi possível adiar'),
  });

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Contas sem pagamento</CardTitle>
        <CardDescription>Contas que serão apagadas definitivamente 90 dias após a suspensão.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-2">
        {isLoading && <p className="text-sm text-muted-foreground">Carregando…</p>}
        {!isLoading && data.length === 0 && <p className="text-sm text-muted-foreground">Nenhuma conta na fila.</p>}
        {data.map((r) => (
          <div key={r.owner_user_id} className="flex flex-col gap-2 rounded-md border p-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="min-w-0 text-sm">
              <p className="truncate font-medium">{r.email ?? 'Conta sem e-mail'}</p>
              <p className="text-muted-foreground">Suspensa em {fmt(r.blocked_at)} · Exclusão em {fmt(r.purge_at)}</p>
            </div>
            <Button size="sm" variant="outline" disabled={postpone.isPending} onClick={() => postpone.mutate(r.owner_user_id)}>
              Adiar 30 dias
            </Button>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}

import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Loader2, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { supabase } from '@/integrations/supabase/client';

type Result = { tabela: string; registro_id: string; client_id: string | null; titulo: string; resumo: string | null; similaridade: number };

const CATEGORIES: Record<string, { label: string; path: (r: Result) => string }> = {
  clients: { label: 'Clientes', path: r => `/clientes/${r.registro_id}` },
  client_consultation_notes: { label: 'Anotações de consulta', path: r => (r.client_id ? `/clientes/${r.client_id}` : '/clientes') },
  client_documents: { label: 'Documentos', path: r => (r.client_id ? `/clientes/${r.client_id}` : '/clientes') },
  services: { label: 'Serviços', path: () => '/servicos' },
  package_templates: { label: 'Pacotes', path: () => '/servicos' },
  products: { label: 'Produtos', path: () => '/produtos' },
};

export function SmartSearchDialog() {
  const [open, setOpen] = useState(false);
  const [text, setText] = useState('');
  const [term, setTerm] = useState('');
  const navigate = useNavigate();

  useEffect(() => { const t = setTimeout(() => setTerm(text.trim()), 500); return () => clearTimeout(t); }, [text]);

  const { data, isFetching, isError } = useQuery({
    queryKey: ['smart-search', term],
    enabled: open && term.length >= 2,
    staleTime: 60_000,
    queryFn: async () => {
      const { data, error } = await supabase.functions.invoke('semantic-search', { body: { query: term } });
      if (error) throw error;
      return (data?.results ?? []) as Result[];
    },
  });

  const groups = Object.entries(CATEGORIES)
    .map(([key, cat]) => ({ key, cat, items: (data ?? []).filter(r => r.tabela === key) }))
    .filter(g => g.items.length);

  return <>
    <Button variant="ghost" size="icon" className="h-9 w-9" aria-label="Busca inteligente" onClick={() => setOpen(true)}>
      <Sparkles className="h-4 w-4 md:h-5 md:w-5" />
    </Button>
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>Busca inteligente</DialogTitle>
          <DialogDescription>Pergunte com suas palavras, por exemplo "clientes com alergia" ou "limpeza de pele".</DialogDescription>
        </DialogHeader>
        <Input autoFocus value={text} onChange={e => setText(e.target.value)} placeholder="O que você procura?" aria-label="Pergunta da busca inteligente" />
        <div className="max-h-[60dvh] overflow-y-auto space-y-4">
          {isFetching && <p className="flex items-center gap-2 text-sm text-muted-foreground"><Loader2 className="h-4 w-4 animate-spin" /> Buscando…</p>}
          {isError && <p className="text-sm text-destructive">Não foi possível buscar agora. Tente de novo em instantes.</p>}
          {!isFetching && !isError && term.length >= 2 && data && !groups.length && <p className="text-sm text-muted-foreground">Nada encontrado para essa busca.</p>}
          {groups.map(g => <div key={g.key}>
            <p className="mb-1 text-xs font-medium uppercase text-muted-foreground">{g.cat.label}</p>
            <ul className="space-y-1">
              {g.items.map(r => <li key={r.registro_id}>
                <button type="button" className="w-full rounded-md px-3 py-2 text-left hover:bg-muted" onClick={() => { setOpen(false); navigate(g.cat.path(r)); }}>
                  <span className="block text-sm font-medium">{r.titulo}</span>
                  {r.resumo && <span className="block truncate text-xs text-muted-foreground">{r.resumo}</span>}
                </button>
              </li>)}
            </ul>
          </div>)}
        </div>
      </DialogContent>
    </Dialog>
  </>;
}

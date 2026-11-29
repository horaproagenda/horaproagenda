import { DeletionSummary } from '@/components/DeletionConfirmationDialog';
import { useState, useEffect, useMemo } from 'react';
import { format } from 'date-fns';
import type { BoletoInstallment } from '@/hooks/useBoletoInstallments';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { BulkDeleteBar } from '@/components/BulkDeleteBar';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Checkbox } from '@/components/ui/checkbox';
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select';
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger,
} from '@/components/ui/dialog';
import { ResponsiveTable } from '@/components/ui/responsive-table';
import { Plus, Pencil, Trash2, CreditCard, Landmark, Banknote, FileText, Bell, AlertCircle, Check, RefreshCw, Eye, History, LayoutList, Clock, AlertTriangle, CheckCircle2, Info, Ban } from 'lucide-react';
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { usePaymentMethods } from '@/hooks/usePaymentMethods';
import { useBanks } from '@/hooks/useBanks';
import { useCardBrands, type CardBrand } from '@/hooks/useCardBrands';
import { useAllBoletoInstallments } from '@/hooks/useBoletoInstallments';
import { ManageBanksDialog } from '@/components/caixa/ManageBanksDialog';
import { BoletoDetailModal } from './BoletoDetailModal';
import { BoletoAuditLogDialog } from './BoletoAuditLogDialog';
import { CreateBoletoParceladoDialog } from './CreateBoletoParceladoDialog';
import { CancelPackageDialog } from './CancelPackageDialog';
import { toast } from 'sonner';
import { supabase } from '@/integrations/supabase/client';
import { useQueryClient } from '@tanstack/react-query';
import { cn } from '@/lib/utils';
import { baseBrandName, planCardBrandVariants, variantName } from '@/lib/cardBrandVariants';
import { HelpTip } from '@/components/shared/HelpTip';

const DEFAULT_PAYMENT_METHODS = [
  'Boleto Bancário', 'Cartão de Crédito', 'Cartão de Débito', 'Dinheiro',
  'PIX', 'Cheque', 'Crédito ao Cliente', 'Transferência Bancária', 'Outros',
];

const DEFAULT_CARD_BRANDS: { name: string; type: 'credit' | 'debit' | 'both' }[] = [
  { name: 'Visa', type: 'both' },
  { name: 'Mastercard', type: 'both' },
  { name: 'Elo', type: 'both' },
  { name: 'American Express', type: 'credit' },
  { name: 'Hipercard', type: 'credit' },
  { name: 'Diners Club', type: 'credit' },
  { name: 'Discover', type: 'credit' },
  { name: 'Cabal', type: 'both' },
];

type BoletoRow = BoletoInstallment & {
  sale?: {
    id: string | null;
    package_id: string | null;
    client?: { id: string | null; name: string | null; phone: string | null } | null;
  } | null;
};

export function FormasPagamento() {
  const { paymentMethods, isLoading, createPaymentMethod, updatePaymentMethod, deletePaymentMethod } = usePaymentMethods();
  const { banks, activeBanks, createBank, updateBank, deleteBank } = useBanks();
  const { cardBrands, isLoading: brandsLoading, createCardBrand, updateCardBrand, deleteCardBrand, saveBrandFees } = useCardBrands();
  const {
    installments: allBoletoInstallments, isLoading: loadingBoletos,
    markAsPaid, batchMarkAsPaid, updateInstallment, cancelInstallment, deleteInstallment, triggerSync,
  } = useAllBoletoInstallments();
  const queryClient = useQueryClient();

  const [pmTab, setPmTab] = useState('methods');
  const [defaultsInitialized, setDefaultsInitialized] = useState(false);
  const [brandDefaultsInitialized, setBrandDefaultsInitialized] = useState(false);
  const [pmDialogOpen, setPmDialogOpen] = useState(false);
  const [editingPm, setEditingPm] = useState<{ id: string } | null>(null);
  const [pmForm, setPmForm] = useState({ name: '', description: '', is_active: true, max_installments: 1 });
  const [brandDialogOpen, setBrandDialogOpen] = useState(false);
  const [editingBrand, setEditingBrand] = useState<CardBrand | null>(null);
  const [brandForm, setBrandForm] = useState({
    name: '', type: 'credit' as 'credit' | 'debit' | 'both',
    is_active: true, fee_behavior: 'deduct_from_provider' as 'add_to_client' | 'deduct_from_provider',
    split_fee: false,
  });
  const [brandFees, setBrandFees] = useState<{ installment_number: number; fee_percentage: number }[]>([
    { installment_number: 1, fee_percentage: 0 },
  ]);
  const [showAuditLog, setShowAuditLog] = useState(false);
  const [boletoFilter, setBoletoFilter] = useState<'all' | 'pending' | 'overdue' | 'paid'>('all');
  const [selectedBoletoIds, setSelectedBoletoIds] = useState<string[]>([]);
  const [detailClientKey, setDetailClientKey] = useState<string | null>(null);
  const [batchPaying, setBatchPaying] = useState(false);
  const [createBoletoOpen, setCreateBoletoOpen] = useState(false);
  const [bulkDeleteOpen, setBulkDeleteOpen] = useState(false);
  const [bulkDeleting, setBulkDeleting] = useState(false);
  const [bulkDeleteConfirm, setBulkDeleteConfirm] = useState('');
  const [cancelPackageSaleId, setCancelPackageSaleId] = useState<string | null>(null);
  const [pendingDelete, setPendingDelete] = useState<{ kind: 'pm' | 'brand'; id: string; name: string } | null>(null);

  // Normaliza nome para comparação case/acento-insensível
  const normalize = (s: string) =>
    s.toLowerCase().trim().normalize('NFD').replace(/[\u0300-\u036f]/g, '');

  useEffect(() => {
    if (isLoading || defaultsInitialized) return;
    setDefaultsInitialized(true);
    const existing = new Set(paymentMethods.map(pm => normalize(pm.name)));
    const missing = DEFAULT_PAYMENT_METHODS.filter(n => !existing.has(normalize(n)));
    missing.forEach(name => {
      createPaymentMethod.mutate({
        name, is_active: true, description: null,
        max_installments: name.includes('Crédito') || name.includes('Boleto') ? 12 : 1,
      });
    });
  }, [isLoading, defaultsInitialized]);

  // Seed + separação automática: toda bandeira existe como "X - Crédito" e "X - Débito".
  useEffect(() => {
    if (brandsLoading || brandDefaultsInitialized) return;
    setBrandDefaultsInitialized(true);
    (async () => {
      const existing = new Set(cardBrands.map(b => normalize(baseBrandName(b.name))));
      const seeds = DEFAULT_CARD_BRANDS
        .filter(b => !existing.has(normalize(b.name)))
        .map(b => ({ id: `seed-${b.name}`, name: b.name, type: 'credit', is_active: true, fees: [] as never[] }));
      const plan = planCardBrandVariants([...cardBrands, ...seeds]);
      const { data: { user } } = await supabase.auth.getUser();
      try {
        for (const r of plan.renames) {
          if (r.id.startsWith('seed-')) {
            await supabase.from('card_brands').insert({
              name: r.name, type: r.type, is_active: true, fee_behavior: 'deduct_from_provider', created_by: user?.id,
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            } as any);
          } else {
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            await supabase.from('card_brands').update({ name: r.name, type: r.type, updated_by: user?.id } as any).eq('id', r.id);
          }
        }
        for (const c of plan.creates) {
          const { fees, ...row } = c;
          const { data } = await supabase.from('card_brands')
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            .insert({ ...row, created_by: user?.id } as any).select('id').maybeSingle();
          if (data?.id && fees.length) {
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            await supabase.from('card_brand_fees').insert(fees.map(f => ({ ...f, card_brand_id: data.id, created_by: user?.id ?? null })) as any);
          }
        }
      } catch (e) {
        console.info('[card-brand-variants] separação ignorada:', e);
      }
      if (plan.renames.length || plan.creates.length) queryClient.invalidateQueries({ queryKey: ['card_brands'] });
    })();
  }, [brandsLoading, brandDefaultsInitialized]);


  // PM handlers
  const resetPmForm = () => { setPmForm({ name: '', description: '', is_active: true, max_installments: 1 }); setEditingPm(null); };
  const openPmEdit = (pm: { id: string; name: string; description?: string | null; is_active: boolean; max_installments?: number | null }) => {
    setEditingPm(pm);
    setPmForm({ name: pm.name, description: pm.description || '', is_active: pm.is_active, max_installments: pm.max_installments || 1 });
    setPmDialogOpen(true);
  };
  const handlePmSubmit = async () => {
    if (editingPm) await updatePaymentMethod.mutateAsync({ id: editingPm.id, ...pmForm });
    else await createPaymentMethod.mutateAsync(pmForm);
    setPmDialogOpen(false); resetPmForm();
  };

  // Brand handlers
  const resetBrandForm = () => {
    setBrandForm({ name: '', type: 'credit', is_active: true, fee_behavior: 'deduct_from_provider', split_fee: false });
    setBrandFees([{ installment_number: 1, fee_percentage: 0 }]); setEditingBrand(null);
  };
  const openBrandEdit = (brand: CardBrand) => {
    setEditingBrand(brand);
    setBrandForm({ name: baseBrandName(brand.name), type: (brand.type === 'debit' ? 'debit' : 'credit'), is_active: brand.is_active, fee_behavior: brand.fee_behavior, split_fee: (brand as unknown as { split_fee?: boolean }).split_fee || false });
    setBrandFees(brand.fees?.map(f => ({ installment_number: f.installment_number, fee_percentage: f.fee_percentage })) || [{ installment_number: 1, fee_percentage: 0 }]);
    setBrandDialogOpen(true);
  };
  const handleBrandSubmit = async () => {
    const kind = brandForm.type === 'debit' ? 'debit' as const : 'credit' as const;
    const payload = { ...brandForm, type: kind, name: variantName(brandForm.name, kind) };
    const fees = kind === 'debit' ? [{ installment_number: 1, fee_percentage: brandFees[0]?.fee_percentage || 0 }] : brandFees;
    if (editingBrand) {
      await updateCardBrand.mutateAsync({ id: editingBrand.id, ...payload });
      await saveBrandFees.mutateAsync({ brandId: editingBrand.id, fees });
    } else {
      const result = await createCardBrand.mutateAsync(payload);
      if (result && fees.length > 0) await saveBrandFees.mutateAsync({ brandId: result.id, fees });
    }
    setBrandDialogOpen(false); resetBrandForm();
  };
  const addFeeRow = () => setBrandFees([...brandFees, { installment_number: brandFees.length + 1, fee_percentage: 0 }]);
  const updateFee = (i: number, v: number) => { const f = [...brandFees]; f[i].fee_percentage = v; setBrandFees(f); };
  const removeFeeRow = (i: number) => { if (brandFees.length > 1) setBrandFees(brandFees.filter((_, idx) => idx !== i)); };

  // Boleto data
  const filteredBoletos = allBoletoInstallments.filter((b) => {
    if (boletoFilter === 'all') return true;
    if (boletoFilter === 'pending') return b.status === 'pending';
    if (boletoFilter === 'overdue') {
      return (b.status === 'overdue') || (b.status === 'pending' && new Date(b.due_date + 'T12:00:00') < new Date());
    }
    if (boletoFilter === 'paid') return b.status === 'paid';
    return true;
  });

  const boletoStats = useMemo(() => {
    const all = allBoletoInstallments as BoletoRow[];
    const pending = all.filter(b => b.status === 'pending' || b.status === 'overdue');
    const overdue = all.filter(b => b.status === 'overdue' || (b.status === 'pending' && new Date(b.due_date + 'T12:00:00') < new Date()));
    const paid = all.filter(b => b.status === 'paid');
    return {
      total: all.length,
      pending: pending.length,
      overdue: overdue.length,
      paid: paid.length,
      totalPending: pending.reduce((s, b) => s + Number(b.amount), 0),
      totalOverdue: overdue.reduce((s, b) => s + Number(b.amount), 0),
    };
  }, [allBoletoInstallments]);

  const selectedTotal = selectedBoletoIds.reduce((s, id) => {
    const b = allBoletoInstallments.find((x) => x.id === id);
    return s + (b ? Number(b.amount) : 0);
  }, 0);

  const pendingFilteredIds = filteredBoletos.filter((b) => b.status === 'pending' || b.status === 'overdue').map((b) => b.id);

  const toggleBoletoSelect = (id: string) => {
    setSelectedBoletoIds(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]);
  };

  const toggleSelectAll = () => {
    if (selectedBoletoIds.length === pendingFilteredIds.length) setSelectedBoletoIds([]);
    else setSelectedBoletoIds(pendingFilteredIds);
  };

  const handleBatchPay = async () => {
    if (selectedBoletoIds.length === 0) return;
    setBatchPaying(true);
    try {
      await batchMarkAsPaid.mutateAsync({ ids: selectedBoletoIds });
      setSelectedBoletoIds([]);
    } finally { setBatchPaying(false); }
  };

  const handleBulkDeleteAllBoletos = async () => {
    if (bulkDeleteConfirm !== 'EXCLUIR TODOS') {
      toast.error('Digite "EXCLUIR TODOS" para confirmar');
      return;
    }
    setBulkDeleting(true);
    try {
      // Split package-linked vs standalone boletos — package sales MUST be cancelled via CancelPackageDialog
      const all = allBoletoInstallments as BoletoRow[];
      const packageInstallments = all.filter(b => b.sale?.package_id);
      const standaloneInstallments = all.filter(b => !b.sale?.package_id);
      const saleIds = Array.from(new Set(standaloneInstallments.map(b => b.sale_id).filter(Boolean)));
      const skippedPackageCount = new Set(packageInstallments.map(b => b.sale_id)).size;

      // Cada venda avulsa é apagada de forma atômica (parcelas, caixa, financeiro, venda).
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const sb: any = supabase;
      for (const saleId of saleIds) {
        const { error: purgeError } = await sb.rpc('purge_single_sale_cascade', { _sale_id: saleId });
        if (purgeError) throw purgeError;
      }
      // Parcelas avulsas sem venda vinculada
      const orphanIds = standaloneInstallments.filter(b => !b.sale_id).map(b => b.id);
      if (orphanIds.length > 0) {
        const { error: delInstError } = await supabase.from('boleto_installments').delete().in('id', orphanIds);
        if (delInstError) throw delInstError;
      }

      // 3) Invalida todos os caches relevantes (financeiro, caixa, agenda)
      queryClient.invalidateQueries();
      if (skippedPackageCount > 0) {
        toast.success(`Boletos avulsos excluídos. ${skippedPackageCount} pacote(s) preservado(s) — cancele-os individualmente para gerar devolução.`);
      } else {
        toast.success('Todos os boletos foram excluídos.');
      }
      setBulkDeleteOpen(false);
      setBulkDeleteConfirm('');
      setSelectedBoletoIds([]);
    } catch (err) {
      console.error('Erro ao excluir todos os boletos:', err);
      toast.error('Erro ao excluir boletos: ' + (err instanceof Error ? err.message : 'desconhecido'));
    } finally {
      setBulkDeleting(false);
    }
  };

  const handleBoletoPayment = async (boleto: { id: string }) => {
    await markAsPaid.mutateAsync({ id: boleto.id });
  };

  const getBoletoBadge = (boleto: { status: string; due_date: string }) => {
    if (boleto.status === 'paid') return <Badge className="bg-primary/10 text-primary text-[10px]">Pago</Badge>;
    if (boleto.status === 'cancelled') return <Badge variant="secondary" className="text-[10px]">Cancelado</Badge>;
    if (boleto.status === 'overdue' || (boleto.status === 'pending' && new Date(boleto.due_date + 'T12:00:00') < new Date())) {
      return <Badge className="bg-red-100 text-red-700 text-[10px]">Atrasado</Badge>;
    }
    return <Badge variant="outline" className="text-[10px]">Pendente</Badge>;
  };

  // Group boletos by client (unified per-client view)
  const clientGroups = useMemo(() => {
    const map = new Map<string, {
      key: string;
      clientId: string | null;
      clientName: string;
      clientPhone: string | null;
      installments: BoletoRow[];
    }>();
    for (const b of allBoletoInstallments as BoletoRow[]) {
      const clientId = b.sale?.client?.id || null;
      const clientName = b.sale?.client?.name || 'Sem cliente';
      const key = clientId || `name:${clientName}`;
      if (!map.has(key)) {
        map.set(key, {
          key,
          clientId,
          clientName,
          clientPhone: b.sale?.client?.phone || null,
          installments: [],
        });
      }
      map.get(key)!.installments.push(b);
    }
    return Array.from(map.values());
  }, [allBoletoInstallments]);

  // Filter groups: a group matches if it contains at least one installment matching filter
  const filteredClientGroups = useMemo(() => {
    return clientGroups
      .map(g => ({
        ...g,
        filteredInstallments: g.installments.filter((b) => {
          if (boletoFilter === 'all') return true;
          if (boletoFilter === 'pending') return b.status === 'pending';
          if (boletoFilter === 'overdue') return b.status === 'overdue' || (b.status === 'pending' && new Date(b.due_date + 'T12:00:00') < new Date());
          if (boletoFilter === 'paid') return b.status === 'paid';
          return true;
        }),
      }))
      .filter(g => g.filteredInstallments.length > 0);
  }, [clientGroups, boletoFilter]);

  // Detail modal data — all installments for the selected client
  const detailGroup = detailClientKey ? clientGroups.find(g => g.key === detailClientKey) : null;
  const detailInstallments = detailGroup?.installments || [];
  const detailSale = detailInstallments[0]?.sale ?? null;

  // Deep-link: when redirected from the appointment detail dialog, auto-open the
  // boleto modal for the requested client and switch the filter to "pending".
  useEffect(() => {
    if (loadingBoletos) return;
    let pendingClientId: string | null = null;
    try {
      pendingClientId = sessionStorage.getItem('openBoletoClientId');
    } catch { /* ignora */ }
    if (!pendingClientId) return;
    const match = clientGroups.find(g => g.clientId === pendingClientId);
    if (match) {
      setBoletoFilter('pending');
      setDetailClientKey(match.key);
      try { sessionStorage.removeItem('openBoletoClientId'); } catch { /* ignora */ }
    }
  }, [clientGroups, loadingBoletos]);

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-base"><CreditCard className="h-4 w-4 text-primary" />Formas de Pagamento</CardTitle>
      </CardHeader>
      <CardContent>
        <Tabs value={pmTab} onValueChange={setPmTab} className="space-y-4">
          <TabsList className="w-full grid grid-cols-4 h-auto">
            <TabsTrigger value="methods" className="text-[11px] sm:text-xs gap-1 px-1 h-9"><Banknote className="h-3.5 w-3.5 shrink-0" /><span className="truncate">Métodos</span></TabsTrigger>
            <TabsTrigger value="boleto" className="text-[11px] sm:text-xs gap-1 px-1 h-9">
              <FileText className="h-3.5 w-3.5 shrink-0" /><span className="truncate">Boleto</span>
              {boletoStats.overdue > 0 && <Badge className="ml-0.5 bg-red-500 text-white text-[9px] px-1 py-0">{boletoStats.overdue}</Badge>}
            </TabsTrigger>
            <TabsTrigger value="banks" className="text-[11px] sm:text-xs gap-1 px-1 h-9"><Landmark className="h-3.5 w-3.5 shrink-0" /><span className="truncate">Bancos</span></TabsTrigger>
            <TabsTrigger value="cards" className="text-[11px] sm:text-xs gap-1 px-1 h-9"><CreditCard className="h-3.5 w-3.5 shrink-0" /><span className="truncate">Cartões</span></TabsTrigger>
          </TabsList>

          {/* Payment Methods Tab */}
          <TabsContent value="methods" className="space-y-4">
            <HelpTip storageKey="formas-taxas-cartao" title="Importante: configure as taxas dos cartões">
              <p>Para que os pagamentos no cartão sejam registrados e calculados corretamente (valor líquido no caixa e no financeiro), informe as taxas da sua maquininha na aba Cartões.</p>
              <Button variant="link" size="sm" className="h-auto p-0 mt-1 text-xs" onClick={() => setPmTab('cards')}>Ir para Cartões →</Button>
            </HelpTip>
            <div className="flex justify-end">
              <Dialog open={pmDialogOpen} onOpenChange={(open) => { setPmDialogOpen(open); if (!open) resetPmForm(); }}>
                <DialogTrigger asChild>
                  <Button><Plus className="h-4 w-4 mr-2" />Nova Forma</Button>
                </DialogTrigger>
                <DialogContent className="max-h-[90vh]">
                  <DialogHeader>
                    <DialogTitle>{editingPm ? 'Editar Forma de Pagamento' : 'Nova Forma de Pagamento'}</DialogTitle>
                  </DialogHeader>
                  <ScrollArea className="max-h-[70vh] pr-4">
                    <div className="space-y-4">
                      <div><Label>Nome</Label><Input value={pmForm.name} onChange={e => setPmForm({ ...pmForm, name: e.target.value })} placeholder="Nome da forma de pagamento" /></div>
                      <div><Label>Descrição</Label><Input value={pmForm.description} onChange={e => setPmForm({ ...pmForm, description: e.target.value })} placeholder="Descrição (opcional)" /></div>
                      <div><Label>Máximo de Parcelas</Label><Input type="number" min="1" value={pmForm.max_installments} onChange={e => setPmForm({ ...pmForm, max_installments: parseInt(e.target.value) || 1 })} /></div>
                      <div className="flex items-center gap-2"><Switch checked={pmForm.is_active} onCheckedChange={checked => setPmForm({ ...pmForm, is_active: checked })} /><Label>Ativo</Label></div>
                      <Button onClick={handlePmSubmit} className="w-full">{editingPm ? 'Salvar' : 'Criar'}</Button>
                    </div>
                  </ScrollArea>
                </DialogContent>
              </Dialog>
            </div>
            <div className="pb-24 lg:pb-0 lg:max-h-[400px] lg:overflow-y-auto overflow-x-visible">
              <ResponsiveTable
                data={paymentMethods}
                getRowKey={(pm) => pm.id}
                minWidthClassName="min-w-[520px]"
                emptyMessage="Nenhuma forma de pagamento cadastrada"
                columns={[
                  {
                    key: 'name',
                    header: 'Nome',
                    priority: 'primary',
                    className: 'font-medium',
                    cell: (pm) => pm.name,
                  },
                  {
                    key: 'status',
                    header: 'Status',
                    priority: 'primary',
                    hideLabelOnCard: true,
                    cell: (pm) => (
                      <Badge variant={pm.is_active ? 'default' : 'secondary'}>
                        {pm.is_active ? 'Ativo' : 'Inativo'}
                      </Badge>
                    ),
                  },
                  {
                    key: 'installments',
                    header: 'Parcelas',
                    priority: 'secondary',
                    cell: (pm) => `${pm.max_installments || 1}x`,
                  },
                  {
                    key: 'actions',
                    header: 'Ações',
                    priority: 'actions',
                    cell: (pm) => (
                      <div className="flex justify-end gap-1">
                        <Button variant="ghost" size="icon" onClick={() => openPmEdit(pm)}>
                          <Pencil className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          aria-label={`Excluir ${pm.name}`}
                          onClick={() => setPendingDelete({ kind: 'pm', id: pm.id, name: pm.name })}
                        >
                          <Trash2 className="h-4 w-4 text-destructive" />
                        </Button>
                      </div>
                    ),
                  },
                ]}
              />
            </div>
          </TabsContent>

          {/* Boleto Tab */}
          <TabsContent value="boleto" className="space-y-3">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              <button type="button" onClick={() => setBoletoFilter('all')} className={cn("flex items-center gap-2 rounded-md border px-2 py-1.5 text-left transition hover:bg-muted/50 border-l-2 border-l-blue-500", boletoFilter === 'all' && "bg-muted/50 ring-1 ring-accent/40")}>
                <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-accent/10">
                  <LayoutList className="h-3.5 w-3.5 text-accent" />
                </div>
                <div className="min-w-0">
                  <p className="text-[10px] uppercase tracking-wide text-muted-foreground leading-tight">Total</p>
                  <p className="text-sm font-bold tabular-nums leading-tight text-accent">{boletoStats.total}</p>
                </div>
              </button>
              <button type="button" onClick={() => setBoletoFilter('pending')} className={cn("flex items-center gap-2 rounded-md border px-2 py-1.5 text-left transition hover:bg-muted/50 border-l-2 border-l-orange-500", boletoFilter === 'pending' && "bg-muted/50 ring-1 ring-orange-500/40")}>
                <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-orange-500/10">
                  <Clock className="h-3.5 w-3.5 text-orange-600" />
                </div>
                <div className="min-w-0">
                  <p className="text-[10px] uppercase tracking-wide text-muted-foreground leading-tight">Pendentes</p>
                  <p className="text-sm font-bold text-orange-600 tabular-nums leading-tight">{boletoStats.pending}</p>
                  <p className="text-[9px] text-muted-foreground tabular-nums leading-tight">R$ {boletoStats.totalPending.toFixed(2)}</p>
                </div>
              </button>
              <button type="button" onClick={() => setBoletoFilter('overdue')} className={cn("flex items-center gap-2 rounded-md border px-2 py-1.5 text-left transition hover:bg-red-50 dark:hover:bg-red-950/20 border-l-2 border-l-red-500", boletoFilter === 'overdue' && "bg-red-50 dark:bg-red-950/20 ring-1 ring-red-500/40")}>
                <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-red-500/10">
                  <AlertTriangle className="h-3.5 w-3.5 text-red-600" />
                </div>
                <div className="min-w-0">
                  <p className="text-[10px] uppercase tracking-wide text-red-600 leading-tight">Atrasados</p>
                  <p className="text-sm font-bold text-red-600 tabular-nums leading-tight">{boletoStats.overdue}</p>
                  <p className="text-[9px] text-red-500 tabular-nums leading-tight">R$ {boletoStats.totalOverdue.toFixed(2)}</p>
                </div>
              </button>
              <button type="button" onClick={() => setBoletoFilter('paid')} className={cn("flex items-center gap-2 rounded-md border px-2 py-1.5 text-left transition hover:bg-muted/50 border-l-2 border-l-emerald-500", boletoFilter === 'paid' && "bg-muted/50 ring-1 ring-primary/40")}>
                <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-primary/10">
                  <CheckCircle2 className="h-3.5 w-3.5 text-primary" />
                </div>
                <div className="min-w-0">
                  <p className="text-[10px] uppercase tracking-wide text-muted-foreground leading-tight">Pagos</p>
                  <p className="text-sm font-bold text-primary tabular-nums leading-tight">{boletoStats.paid}</p>
                </div>
              </button>
            </div>

            {boletoStats.overdue > 0 && (
              <Alert className="border-red-500 bg-red-50 dark:bg-red-950/30">
                <AlertCircle className="h-4 w-4 text-red-600" />
                <AlertDescription className="text-red-700 dark:text-red-400 text-xs">
                  {boletoStats.overdue} boleto(s) em atraso totalizando R$ {boletoStats.totalOverdue.toFixed(2)}.
                </AlertDescription>
              </Alert>
            )}

            <div className="flex items-center justify-between flex-wrap gap-2">
              <p className="text-xs font-medium">
                {boletoFilter === 'all' ? 'Todos' : boletoFilter === 'pending' ? 'Pendentes' : boletoFilter === 'overdue' ? 'Atrasados' : 'Pagos'}
                {' '}({filteredBoletos.length})
              </p>
              <div className="flex gap-1.5 flex-wrap">
                <Button size="sm" className="gap-1 h-7 px-2 text-[11px]" onClick={() => setCreateBoletoOpen(true)}>
                  <Plus className="h-3 w-3" />
                  Criar Boleto
                </Button>
                <Button variant="outline" size="sm" className="gap-1 h-7 px-2 text-[11px]" onClick={() => setShowAuditLog(true)}>
                  <History className="h-3 w-3" />
                  Histórico
                </Button>
                <Button variant="outline" size="sm" className="gap-1 h-7 px-2 text-[11px]" onClick={() => triggerSync.mutate()} disabled={triggerSync.isPending}>
                  <RefreshCw className={`h-3 w-3 ${triggerSync.isPending ? 'animate-spin' : ''}`} />
                  Sincronizar
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  className="gap-1 h-7 px-2 text-[11px] border-destructive/40 text-destructive hover:bg-destructive/10"
                  onClick={() => setBulkDeleteOpen(true)}
                  disabled={allBoletoInstallments.length === 0}
                  title="Excluir TODOS os boletos do sistema permanentemente"
                >
                  <Trash2 className="h-3 w-3" />
                  Excluir Todos
                </Button>
              </div>
            </div>

            {/* Info: cancelar vs excluir */}
            <Alert className="border-accent/40 bg-accent/10 dark:bg-accent/20 py-2">
              <Info className="h-3.5 w-3.5 text-accent" />
              <AlertDescription className="text-[11px] text-accent dark:text-accent/80 leading-snug">
                <strong>Cancelar boleto</strong> <Ban className="inline h-3 w-3 align-text-bottom" />: marca a parcela como <em>cancelada</em>, mantém o registro no histórico de auditoria e <strong>redistribui o valor</strong> entre as parcelas restantes (não apaga). Ideal para boletos que não serão mais cobrados, mas precisam ser rastreáveis.
                <br />
                <strong>Excluir parcela</strong> <Trash2 className="inline h-3 w-3 align-text-bottom" />: remove a parcela permanentemente do banco de dados. Use somente em casos de erro de cadastro.
                <br />
                <strong>Excluir Todos</strong>: apaga <strong>todos</strong> os boletos, vendas vinculadas, lançamentos de caixa e serviços vendidos — usado para limpar dados de teste. Ação irreversível.
              </AlertDescription>
            </Alert>

            {/* Batch bar */}
            {selectedBoletoIds.length > 0 && (
              <div className="flex items-center justify-between rounded-lg border p-2 bg-primary/5">
                <span className="text-xs font-medium">
                  {selectedBoletoIds.length} parcela(s) selecionada(s) — R$ {selectedTotal.toFixed(2)}
                </span>
                <Button size="sm" className="gap-1" onClick={handleBatchPay} disabled={batchPaying}>
                  <Check className="h-3.5 w-3.5" />
                  {batchPaying ? 'Processando...' : 'Dar Baixa em Lote'}
                </Button>
              </div>
            )}

            <BulkDeleteBar noun="parcelas de boleto" onClear={() => setSelectedBoletoIds([])}
              items={selectedBoletoIds.map(id => {
                const b: any = allBoletoInstallments.find(x => x.id === id);
                return { id, name: `${b?.payer_snapshot?.name ?? 'Boleto'} — parcela ${b?.installment_number ?? '?'}/${b?.total_installments ?? '?'}` };
              })}
              removed={['Parcela, lançamento financeiro ligado e registro do boleto']}
              preserved={['Parcelas já pagas e as demais parcelas do carnê, com valores redistribuídos']}
              customDelete={async ids => {
                const result = { deleted: [] as string[], blocked: [] as Array<{ id: string; reason: string }> };
                for (const id of ids) {
                  try { await deleteInstallment.mutateAsync(id); result.deleted.push(id); }
                  catch (e) { result.blocked.push({ id, reason: e instanceof Error ? e.message : 'erro' }); }
                }
                return result;
              }} />

            <Separator />

            <div className="pb-24 lg:pb-0 lg:max-h-[350px] lg:overflow-y-auto overflow-x-visible">
              {(() => {
                type BoletoGroup = (typeof filteredClientGroups)[number];
                type BoletoInstallment = {
                  status?: string;
                  due_date: string;
                  amount: number | string;
                  fine_percent?: number | string | null;
                  interest_percent_per_day?: number | string | null;
                  installment_number?: number;
                  total_installments?: number;
                  service_description?: string | null;
                };
                const metrics = (group: BoletoGroup) => {
                  const all = group.installments as unknown as BoletoInstallment[];
                  const pending = all.filter((b) => b.status === 'pending' || b.status === 'overdue');
                  const overdue = all.filter(
                    (b) =>
                      b.status === 'overdue' ||
                      (b.status === 'pending' && new Date(b.due_date + 'T12:00:00') < new Date()),
                  );
                  const paid = all.filter((b) => b.status === 'paid');
                  const totalPending = pending.reduce((s, b) => s + Number(b.amount), 0);
                  const totalPaid = paid.reduce((s, b) => s + Number(b.amount), 0);
                  const nextDue = pending.map((b) => b.due_date).sort()[0];
                  const nextPaidDue = paid.map((b) => b.due_date).sort().reverse()[0];
                  const today = new Date();
                  const overdueWithInterest = overdue.map((b) => {
                    const due = new Date(b.due_date + 'T12:00:00');
                    const days = Math.max(0, Math.floor((today.getTime() - due.getTime()) / 86400000));
                    const fine = Number(b.amount) * (Number(b.fine_percent || 0) / 100);
                    const interest =
                      Number(b.amount) * (Number(b.interest_percent_per_day || 0) / 100) * days;
                    return { b, days, total: Number(b.amount) + fine + interest };
                  });
                  const overdueTotal = overdueWithInterest.reduce((s, x) => s + x.total, 0);
                  const oldestOverdue = [...overdueWithInterest].sort((a, b) => b.days - a.days)[0];
                  return {
                    all,
                    pending,
                    overdue,
                    paid,
                    totalPending,
                    totalPaid,
                    nextDue,
                    nextPaidDue,
                    overdueTotal,
                    oldestOverdue,
                  };
                };

                const clientColumn = {
                  key: 'client',
                  header: 'Cliente',
                  priority: 'primary' as const,
                  className: 'text-xs font-medium py-2',
                  headClassName: 'text-[11px]',
                  cell: (group: BoletoGroup) => (
                    <>
                      <div className="truncate max-w-[140px]">{group.clientName}</div>
                      {group.clientPhone && (
                        <div className="text-[10px] text-muted-foreground">{group.clientPhone}</div>
                      )}
                    </>
                  ),
                };

                const actionsColumn = {
                  key: 'actions',
                  header: 'Ações',
                  priority: 'actions' as const,
                  className: 'text-right sticky right-0 bg-background',
                  headClassName: 'text-[11px] text-right sticky right-0 bg-background',
                  cell: (group: BoletoGroup) => (
                    <Button
                      variant="outline"
                      size="sm"
                      className="gap-1 h-7 text-[11px] px-2"
                      onClick={() => setDetailClientKey(group.key)}
                    >
                      <Eye className="h-3 w-3" />
                      Ver
                    </Button>
                  ),
                };

                const paidColumns = [
                  {
                    key: 'paidCount',
                    header: 'Qtd. Pagos',
                    priority: 'secondary' as const,
                    className: 'text-xs text-center text-primary font-medium tabular-nums',
                    headClassName: 'text-[11px] text-center',
                    cell: (g: BoletoGroup) => metrics(g).paid.length,
                  },
                  {
                    key: 'nextDuePaid',
                    header: 'Próx. Venc.',
                    priority: 'secondary' as const,
                    className: 'text-xs tabular-nums',
                    headClassName: 'text-[11px]',
                    cell: (g: BoletoGroup) => {
                      const m = metrics(g);
                      return m.nextDue
                        ? format(new Date(m.nextDue + 'T12:00:00'), 'dd/MM/yyyy')
                        : m.nextPaidDue
                          ? format(new Date(m.nextPaidDue + 'T12:00:00'), 'dd/MM/yyyy')
                          : '-';
                    },
                  },
                  {
                    key: 'totalPaid',
                    header: 'Total Pago',
                    priority: 'primary' as const,
                    className: 'text-xs font-medium text-primary tabular-nums whitespace-nowrap',
                    headClassName: 'text-[11px]',
                    cell: (g: BoletoGroup) => `R$ ${metrics(g).totalPaid.toFixed(2)}`,
                  },
                ];

                const overdueColumns = [
                  {
                    key: 'boleto',
                    header: 'Boleto',
                    priority: 'secondary' as const,
                    className: 'text-xs py-2',
                    headClassName: 'text-[11px]',
                    cell: (g: BoletoGroup) => {
                      const o = metrics(g).oldestOverdue;
                      return o ? (
                        <div className="space-y-0.5">
                          <div className="font-medium truncate max-w-[180px]">
                            {o.b.service_description ||
                              `Parcela ${o.b.installment_number}/${o.b.total_installments}`}
                          </div>
                          <div className="text-[10px] text-muted-foreground tabular-nums">
                            {String(o.b.installment_number).padStart(2, '0')}/
                            {String(o.b.total_installments).padStart(2, '0')} · venc.{' '}
                            {format(new Date(o.b.due_date + 'T12:00:00'), 'dd/MM/yyyy')}
                          </div>
                        </div>
                      ) : (
                        '-'
                      );
                    },
                  },
                  {
                    key: 'daysOverdue',
                    header: 'Dias atraso',
                    priority: 'secondary' as const,
                    className: 'text-xs text-center text-red-600 font-semibold tabular-nums',
                    headClassName: 'text-[11px] text-center',
                    cell: (g: BoletoGroup) => {
                      const o = metrics(g).oldestOverdue;
                      return o ? `${o.days}d` : '-';
                    },
                  },
                  {
                    key: 'overdueTotal',
                    header: 'Total c/ juros',
                    priority: 'primary' as const,
                    className: 'text-xs font-semibold text-red-700 tabular-nums whitespace-nowrap',
                    headClassName: 'text-[11px]',
                    cell: (g: BoletoGroup) => `R$ ${metrics(g).overdueTotal.toFixed(2)}`,
                  },
                ];

                const defaultColumns = [
                  {
                    key: 'count',
                    header: 'Boletos',
                    priority: 'secondary' as const,
                    className: 'text-xs text-center hidden sm:table-cell tabular-nums',
                    headClassName: 'text-[11px] text-center hidden sm:table-cell',
                    cell: (g: BoletoGroup) => metrics(g).all.length,
                  },
                  {
                    key: 'pending',
                    header: 'Pend.',
                    priority: 'secondary' as const,
                    className: 'text-xs text-center text-orange-600 font-medium tabular-nums',
                    headClassName: 'text-[11px] text-center',
                    cell: (g: BoletoGroup) => metrics(g).pending.length,
                  },
                  {
                    key: 'overdueCount',
                    header: 'Atras.',
                    priority: 'secondary' as const,
                    className: 'text-xs text-center hidden xs:table-cell tabular-nums',
                    headClassName: 'text-[11px] text-center hidden xs:table-cell',
                    cell: (g: BoletoGroup) => {
                      const n = metrics(g).overdue.length;
                      return n > 0 ? <span className="text-red-600 font-semibold">{n}</span> : '-';
                    },
                  },
                  {
                    key: 'nextDue',
                    header: 'Próx. Venc.',
                    priority: 'secondary' as const,
                    className: 'text-xs hidden sm:table-cell tabular-nums',
                    headClassName: 'text-[11px] hidden sm:table-cell',
                    cell: (g: BoletoGroup) => {
                      const m = metrics(g);
                      return m.nextDue ? format(new Date(m.nextDue + 'T12:00:00'), 'dd/MM/yyyy') : '-';
                    },
                  },
                  {
                    key: 'totalPending',
                    header: 'Total',
                    priority: 'primary' as const,
                    className: 'text-xs font-medium text-orange-700 tabular-nums whitespace-nowrap',
                    headClassName: 'text-[11px]',
                    cell: (g: BoletoGroup) => `R$ ${metrics(g).totalPending.toFixed(2)}`,
                  },
                ];

                const middle =
                  boletoFilter === 'paid'
                    ? paidColumns
                    : boletoFilter === 'overdue'
                      ? overdueColumns
                      : defaultColumns;

                return (
                  <ResponsiveTable
                    data={filteredClientGroups}
                    getRowKey={(group) => group.key}
                    minWidthClassName="min-w-[760px]"
                    emptyMessage={loadingBoletos ? 'Carregando...' : 'Nenhum boleto encontrado'}
                    columns={[clientColumn, ...middle, actionsColumn]}
                  />
                );
              })()}
            </div>


            <Separator />

            <div className="p-3 rounded-lg border bg-muted/30 space-y-2">
              <h4 className="text-sm font-medium flex items-center gap-2"><Bell className="h-4 w-4" />Configuração de Boleto Bancário</h4>
              <ul className="text-xs text-muted-foreground space-y-1 ml-4 list-disc">
                <li>Sincronização automática de status (pendente → atrasado) via job agendado</li>
                <li>Baixa parcial: selecione parcelas específicas para pagar</li>
                <li>Edição de valor e vencimento antes da baixa no modal de detalhes</li>
                <li>Sincroniza status em tempo real entre agenda, caixa e financeiro</li>
              </ul>
            </div>
          </TabsContent>

          {/* Banks Tab */}
          <TabsContent value="banks" className="space-y-4">
            <div className="flex justify-end"><ManageBanksDialog /></div>
            <div className="pb-24 lg:pb-0 lg:max-h-[400px] lg:overflow-y-auto overflow-x-visible">
              <ResponsiveTable
                data={banks}
                getRowKey={(bank) => bank.id}
                minWidthClassName="min-w-[620px]"
                emptyMessage="Nenhum banco cadastrado."
                columns={[
                  {
                    key: 'name',
                    header: 'Banco',
                    priority: 'primary',
                    className: 'font-medium',
                    cell: (bank) => bank.name,
                  },
                  {
                    key: 'status',
                    header: 'Status',
                    priority: 'primary',
                    hideLabelOnCard: true,
                    cell: (bank) => (
                      <Badge variant={bank.is_active ? 'default' : 'secondary'}>
                        {bank.is_active ? 'Ativo' : 'Inativo'}
                      </Badge>
                    ),
                  },
                  {
                    key: 'bank_code',
                    header: 'Código',
                    priority: 'secondary',
                    cell: (bank) => bank.bank_code || '-',
                  },
                  {
                    key: 'agency',
                    header: 'Agência',
                    priority: 'secondary',
                    cell: (bank) => bank.agency || '-',
                  },
                  {
                    key: 'account_number',
                    header: 'Conta',
                    priority: 'secondary',
                    cell: (bank) => bank.account_number || '-',
                  },
                ]}
              />
            </div>
          </TabsContent>

          {/* Card Brands Tab */}
          <TabsContent value="cards" className="space-y-4">
            <HelpTip storageKey="cartoes-taxas" title="Como as taxas de cartão funcionam">
              Cada bandeira tem duas versões: <b>Débito</b> (uma taxa à vista) e <b>Crédito</b> (uma taxa para cada número de parcelas). Toque no lápis para informar as taxas da sua maquininha; elas são descontadas automaticamente nos pagamentos da agenda, do caixa e das vendas.
            </HelpTip>
            <div className="flex justify-end">
              <Dialog open={brandDialogOpen} onOpenChange={(open) => { setBrandDialogOpen(open); if (!open) resetBrandForm(); }}>
                <DialogTrigger asChild><Button><Plus className="h-4 w-4 mr-2" />Nova Bandeira</Button></DialogTrigger>
                <DialogContent className="max-w-md max-h-[90vh]">
                  <DialogHeader><DialogTitle>{editingBrand ? 'Editar Bandeira' : 'Nova Bandeira de Cartão'}</DialogTitle></DialogHeader>
                  <ScrollArea className="max-h-[70vh] pr-4">
                    <div className="space-y-4">
                      <div><Label>Nome da Bandeira</Label><Input value={brandForm.name} onChange={e => setBrandForm({ ...brandForm, name: e.target.value })} placeholder="Ex: Visa, Mastercard, Elo..." /></div>
                      <div>
                        <Label>Tipo</Label>
                        <Select value={brandForm.type} onValueChange={(v: 'credit' | 'debit') => setBrandForm({ ...brandForm, type: v })}>
                          <SelectTrigger><SelectValue /></SelectTrigger>
                          <SelectContent><SelectItem value="credit">Crédito</SelectItem><SelectItem value="debit">Débito</SelectItem></SelectContent>
                        </Select>
                      </div>
                      <div>
                        <Label>Quem paga a taxa?</Label>
                        <Select value={brandForm.fee_behavior} onValueChange={(v: 'add_to_client' | 'deduct_from_provider') => setBrandForm({ ...brandForm, fee_behavior: v })}>
                          <SelectTrigger><SelectValue /></SelectTrigger>
                          <SelectContent><SelectItem value="deduct_from_provider">Dono da Agenda</SelectItem><SelectItem value="add_to_client">Cliente</SelectItem></SelectContent>
                        </Select>
                      </div>
                      <div>
                        <Label>Dividir Taxa</Label>
                        <div className="flex items-center gap-2 mt-1">
                          <Switch checked={brandForm.split_fee} onCheckedChange={checked => setBrandForm({ ...brandForm, split_fee: checked })} />
                          <span className="text-xs text-muted-foreground">{brandForm.split_fee ? 'Taxa dividida entre as partes' : 'Taxa não dividida'}</span>
                        </div>
                      </div>
                      <div>
                        <div className="flex justify-between items-center mb-2">
                          <Label>{brandForm.type === 'debit' ? 'Taxa do débito' : 'Taxas por Parcela (crédito)'}</Label>
                          {brandForm.type !== 'debit' && <Button variant="outline" size="sm" onClick={addFeeRow}><Plus className="h-3 w-3 mr-1" />Parcela</Button>}
                        </div>
                        <div className="space-y-2 max-h-40 overflow-y-auto">
                          {(brandForm.type === 'debit' ? brandFees.slice(0, 1) : brandFees).map((fee, index) => (
                            <div key={index} className="flex items-center gap-2">
                              <span className="w-20 text-sm">{brandForm.type === 'debit' ? 'À vista:' : `${fee.installment_number}x:`}</span>
                              <Input type="number" step="0.01" min="0" value={fee.fee_percentage} onChange={e => updateFee(index, parseFloat(e.target.value) || 0)} className="flex-1" />
                              <span className="text-sm">%</span>
                              {brandForm.type !== 'debit' && brandFees.length > 1 && <Button variant="ghost" size="icon" onClick={() => removeFeeRow(index)}><Trash2 className="h-3 w-3 text-destructive" /></Button>}
                            </div>
                          ))}
                        </div>
                      </div>
                      <div className="flex items-center gap-2"><Switch checked={brandForm.is_active} onCheckedChange={checked => setBrandForm({ ...brandForm, is_active: checked })} /><Label>Ativo</Label></div>
                      <Button onClick={handleBrandSubmit} className="w-full">{editingBrand ? 'Salvar' : 'Criar Bandeira'}</Button>
                    </div>
                  </ScrollArea>
                </DialogContent>
              </Dialog>
            </div>
            <div className="pb-24 lg:pb-0 lg:max-h-[400px] lg:overflow-y-auto overflow-x-visible">
              <ResponsiveTable
                data={cardBrands}
                getRowKey={(brand) => brand.id}
                minWidthClassName="min-w-[760px]"
                emptyMessage="Nenhuma bandeira cadastrada"
                columns={[
                  {
                    key: 'name',
                    header: 'Bandeira',
                    priority: 'primary',
                    className: 'font-medium text-xs',
                    headClassName: 'text-[11px]',
                    cell: (brand) => brand.name,
                  },
                  {
                    key: 'type',
                    header: 'Tipo',
                    priority: 'primary',
                    hideLabelOnCard: true,
                    className: 'text-xs',
                    headClassName: 'text-[11px]',
                    cell: (brand) => (
                      <Badge variant="outline" className="text-[10px]">
                        {brand.type === 'credit' ? 'Crédito' : brand.type === 'debit' ? 'Débito' : 'Ambos'}
                      </Badge>
                    ),
                  },
                  {
                    key: 'fee_behavior',
                    header: 'Quem paga taxa',
                    priority: 'secondary',
                    className: 'text-xs hidden sm:table-cell',
                    headClassName: 'text-[11px] hidden sm:table-cell',
                    cell: (brand) => (brand.fee_behavior === 'add_to_client' ? 'Cliente' : 'Dono'),
                  },
                  {
                    key: 'fees',
                    header: 'Parcelas',
                    priority: 'secondary',
                    className: 'text-xs hidden sm:table-cell',
                    headClassName: 'text-[11px] hidden sm:table-cell',
                    cell: (brand) => brand.type === 'debit' ? `${Number(brand.fees?.[0]?.fee_percentage || 0)}% à vista` : `${brand.fees?.length || 0} configuradas`,
                  },
                  {
                    key: 'status',
                    header: 'Status',
                    priority: 'secondary',
                    className: 'text-xs hidden sm:table-cell',
                    headClassName: 'text-[11px] hidden sm:table-cell',
                    cell: (brand) => (
                      <Badge variant={brand.is_active ? 'default' : 'secondary'} className="text-[10px]">
                        {brand.is_active ? 'Ativo' : 'Inativo'}
                      </Badge>
                    ),
                  },
                  {
                    key: 'actions',
                    header: 'Ações',
                    priority: 'actions',
                    className: 'text-right sticky right-0 bg-background',
                    headClassName: 'text-[11px] text-right sticky right-0 bg-background',
                    cell: (brand) => (
                      <div className="flex justify-end gap-1">
                        <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => openBrandEdit(brand)}>
                          <Pencil className="h-3.5 w-3.5" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-7 w-7"
                          aria-label={`Excluir ${brand.name}`}
                          onClick={() => setPendingDelete({ kind: 'brand', id: brand.id, name: brand.name })}
                        >
                          <Trash2 className="h-3.5 w-3.5 text-destructive" />
                        </Button>
                      </div>
                    ),
                  },
                ]}
              />
            </div>
          </TabsContent>
        </Tabs>
      </CardContent>

      <AlertDialog open={!!pendingDelete} onOpenChange={(o) => { if (!o) setPendingDelete(null); }}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{pendingDelete?.kind === 'brand' ? 'Excluir bandeira?' : 'Excluir forma de pagamento?'}</AlertDialogTitle>
            <AlertDialogDescription>
              <DeletionSummary itemName={pendingDelete?.name || 'Forma de pagamento selecionada'} removed={pendingDelete?.kind === 'brand' ? ['Bandeira e suas regras de taxas por parcela'] : ['Cadastro da forma de pagamento e suas configurações']} preserved={['Vendas e pagamentos registrados']} details={['Referências que impeçam a exclusão serão verificadas pelo sistema.']} />
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              onClick={() => {
                if (!pendingDelete) return;
                if (pendingDelete.kind === 'pm') deletePaymentMethod.mutate(pendingDelete.id);
                else deleteCardBrand.mutate(pendingDelete.id);
                setPendingDelete(null);
              }}
            >
              Excluir
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Boleto Detail Modal */}
      <BoletoDetailModal
        open={!!detailClientKey}
        onOpenChange={open => { if (!open) setDetailClientKey(null); }}
        installments={detailInstallments}
        sale={detailSale}
        onMarkAsPaid={async (p) => { await markAsPaid.mutateAsync(p); }}
        onBatchPay={async (p) => { await batchMarkAsPaid.mutateAsync(p); }}
        onUpdate={async (p) => { await updateInstallment.mutateAsync(p); }}
        onCancel={async (id) => { await cancelInstallment.mutateAsync(id); }}
        onDelete={async (id) => { await deleteInstallment.mutateAsync(id); }}
        onRequestCancelPackage={(saleId) => {
          setDetailClientKey(null);
          setCancelPackageSaleId(saleId);
        }}
      />
      <CancelPackageDialog
        open={!!cancelPackageSaleId}
        onOpenChange={(o) => { if (!o) setCancelPackageSaleId(null); }}
        saleId={cancelPackageSaleId}
        onSuccess={() => {
          queryClient.invalidateQueries({ queryKey: ['boleto_installments_all'] });
          setCancelPackageSaleId(null);
        }}
      />
      <BoletoAuditLogDialog open={showAuditLog} onOpenChange={setShowAuditLog} />
      <CreateBoletoParceladoDialog open={createBoletoOpen} onOpenChange={setCreateBoletoOpen} />

      {/* Bulk Delete All Boletos */}
      <AlertDialog open={bulkDeleteOpen} onOpenChange={(o) => { setBulkDeleteOpen(o); if (!o) setBulkDeleteConfirm(''); }}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2 text-destructive">
              <AlertTriangle className="h-5 w-5" /> Excluir TODOS os boletos
            </AlertDialogTitle>
            <AlertDialogDescription asChild>
              <div className="space-y-3 text-sm">
                <DeletionSummary itemName="Boletos avulsos desta conta"
                  removed={['Parcelas de boletos avulsos', 'Vendas avulsas vinculadas, movimentações de caixa e lançamentos financeiros correspondentes', ...allBoletoInstallments.filter(b => !b.sale?.package_id).map(b => `${b.sale?.client?.name || 'Cliente não informado'} — parcela ${b.installment_number}/${b.total_installments}`)]}
                  preserved={['Boletos vinculados a pacotes e os próprios pacotes', 'Clientes e dados que não pertençam às vendas avulsas excluídas']}
                  details={['Pacotes devem ser cancelados individualmente, com o registro da devolução quando aplicável.']}
                />
                <div>
                  <Label className="text-xs">Para confirmar, digite <strong className="text-destructive">EXCLUIR TODOS</strong>:</Label>
                  <Input
                    value={bulkDeleteConfirm}
                    onChange={(e) => setBulkDeleteConfirm(e.target.value.toUpperCase())}
                    placeholder="EXCLUIR TODOS"
                    className="font-mono mt-1"
                  />
                </div>
              </div>
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={bulkDeleting}>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              onClick={(e) => { e.preventDefault(); handleBulkDeleteAllBoletos(); }}
              disabled={bulkDeleteConfirm !== 'EXCLUIR TODOS' || bulkDeleting}
              className="bg-destructive hover:bg-destructive/90"
            >
              {bulkDeleting ? 'Excluindo...' : 'Excluir Tudo'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </Card>
  );
}

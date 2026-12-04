import { DeletionSummary } from '@/components/DeletionConfirmationDialog';
import { useState, useMemo, useEffect } from 'react';
import { useEstablishment } from '@/hooks/useEstablishment';
import { useSearchParams } from 'react-router-dom';
import { format, parseISO } from 'date-fns';
import { AppLayout } from '@/components/layout/AppLayout';
import { useListPosition } from '@/hooks/useListPosition';
import { useProfessionalScopeFlags } from '@/hooks/useProfessionalScopeFlags';
import { useAccountOwnerId } from '@/hooks/useAccountOwnerId';

import { ResumePositionBanner } from '@/components/shared/ResumePositionBanner';
import { VisibilitySelect, useRecordVisibility } from '@/components/shared/VisibilitySelect';
import { DEFAULT_RECORD_VISIBILITY } from '@/lib/permissions';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { BulkDeleteBar } from '@/components/BulkDeleteBar';
import { BulkItemCheckbox, BulkSelectToggle } from '@/components/BulkSelectControls';
import { useBulkSelection } from '@/hooks/useBulkSelection';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { CurrencyInput } from '@/components/ui/currency-input';
import { Label } from '@/components/ui/label';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Switch } from '@/components/ui/switch';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Package,
  Plus,
  Trash2,
  ShoppingCart,
  Droplets,
  Box,
  AlertTriangle,
  Search,
  Eye,
  Store,
  Building2,
  Filter,
  X,
  Upload,
  Download,
  
  AlertCircle,
} from 'lucide-react';
import { cn, normalizeBrazilianCurrency, parseBrazilianCurrency, formatCurrency } from '@/lib/utils';
import { useProducts, useProductPurchases, type Product, type ProductType, type ProductUnit } from '@/hooks/useProducts';
import { resolveStockAfterPurchase } from '@/lib/productStockFlow';
import { isClientCreditPaymentMethod } from '@/lib/clientCreditPayment';

import { supabase } from '@/integrations/supabase/client';
import { useSuppliers } from '@/hooks/useSuppliers';
import { usePaymentMethods } from '@/hooks/usePaymentMethods';

import { useServices } from '@/hooks/useServices';
import { useServiceProducts } from '@/hooks/useServiceProducts';
import { useAppointments } from '@/hooks/useAppointments';
import { useAuth } from '@/contexts/AuthContext';
import { ManageSuppliersDialog } from '@/components/produtos/ManageSuppliersDialog';
import { ProductDetailDialog } from '@/components/produtos/ProductDetailDialog';

import { SafeDateInput } from '@/components/ui/safe-date-input';
import { toast } from 'sonner';
import { useLocalStorage } from '@/hooks/useLocalStorage';
import { exportToCSV } from '@/lib/exportUtils';
import { exportTableToPdf } from '@/lib/pdfExport';
import { isProductExpired } from '@/lib/productExpiry';

const PRODUCT_TYPES: { value: ProductType; label: string; icon: React.ReactNode }[] = [
  { value: 'solid', label: 'Sólido', icon: <Box className="h-4 w-4" /> },
  { value: 'liquid', label: 'Líquido', icon: <Droplets className="h-4 w-4" /> },
  { value: 'cream', label: 'Creme', icon: <Package className="h-4 w-4" /> },
  { value: 'gel', label: 'Gel', icon: <Droplets className="h-4 w-4" /> },
  { value: 'powder', label: 'Pó', icon: <Package className="h-4 w-4" /> },
  { value: 'other', label: 'Outro', icon: <Package className="h-4 w-4" /> },
];

const PRODUCT_UNITS: { value: ProductUnit; label: string }[] = [
  { value: 'un', label: 'Unidade(s)' },
  { value: 'ml', label: 'mL' },
  { value: 'l', label: 'L' },
  { value: 'g', label: 'g' },
  { value: 'kg', label: 'kg' },
  { value: 'other', label: 'Outros' },
];

const getTypeLabel = (type: ProductType) => PRODUCT_TYPES.find(t => t.value === type)?.label || type;
const getUnitLabel = (unit: ProductUnit) => PRODUCT_UNITS.find(u => u.value === unit)?.label || unit;

/** Map product_type to default unit */
function getDefaultUnit(type: ProductType): ProductUnit {
  switch (type) {
    case 'liquid': return 'ml';
    case 'cream':
    case 'gel': return 'g';
    case 'solid': return 'un';
    case 'powder': return 'g';
    default: return 'un';
  }
}

interface ProductFilters {
  type: string;
  status: string;
  forSale: string;
  usageScope: string;
  lowStock: boolean;
}

const defaultFilters: ProductFilters = {
  type: 'all',
  status: 'all',
  forSale: 'all',
  usageScope: 'all',
  lowStock: false,
};

const createEmptyProductForm = () => ({
  name: '',
  brand: '',
  category: '',
  product_type: 'solid' as ProductType,
  unit: 'un' as ProductUnit,
  min_stock_alert: 0,
  supplier: '',
  supplier_id: '',
  is_for_sale: false,
  sale_price: 0,
  usage_scope: 'appointments' as 'appointments' | 'general',
  expected_duration_days: '' as string,
});

const createEmptyPurchaseForm = () => ({
  product_id: '',
  quantity: 0,
  unit_price: 0,
  total_price: 0,
  supplier: '',
  supplier_id: '',
  purchase_date: format(new Date(), 'yyyy-MM-dd'),
  expiry_date: '',
  payment_method_id: '',
  manufacturer: '',
  lot_number: '',
  skip_cash_transaction: false,
});



export default function Produtos() {
  const est = useEstablishment();
  const [searchParams, setSearchParams] = useSearchParams();
  const { products, isLoading, createProduct, updateProduct, deleteProduct } = useProducts();
  const { purchases, createPurchase, updatePurchase, deletePurchase } = useProductPurchases();
  const { activeSuppliers } = useSuppliers();
  const { activePaymentMethods } = usePaymentMethods();

  const { serviceProducts, createServiceProduct: createSPMutation, updateServiceProduct: updateSPMutation, deleteServiceProduct: deleteSPMutation } = useServiceProducts();
  const { appointments } = useAppointments();
  const { hasRole, user, profile } = useAuth();
  const accountOwnerId = useAccountOwnerId();
  const { canManageProducts, canManageOwnProducts, productScope } = useProfessionalScopeFlags();
  const stockOwnerName = profile?.full_name || user?.email || '—';
  // O profissional pode cadastrar e editar produtos quando o administrador
  // libera a gestão geral ou a gestão dos próprios produtos.
  const canEdit = hasRole('admin') || hasRole('receptionist') || canManageProducts || canManageOwnProducts;
  const canDelete = hasRole('admin') || canManageProducts || canManageOwnProducts;

  const [filters, setFilters] = useLocalStorage<ProductFilters>('produtos-filters', defaultFilters);
  const [searchTerm, setSearchTerm] = useState<string>('');

  // Resume position
  const { savedState: resumeState, savePosition: savePos, restore: restorePos, dismiss: dismissPos } = useListPosition({ key: 'produtos' });
  const handleResumePos = () => {
    if (resumeState?.search) setSearchTerm(resumeState.search);
    restorePos();
  };
  useEffect(() => { savePos({ search: searchTerm }); }, [searchTerm, savePos]);

  // Marca o body para ativar regras CSS de densidade compacta na página de produtos
  useEffect(() => {
    document.body.setAttribute('data-page', 'produtos');
    return () => { document.body.removeAttribute('data-page'); };
  }, []);

  // ── Dialog states ───────────────────────────────────────
  const [productDialogOpen, setProductDialogOpen] = useState(false);
  const [purchaseDialogOpen, setPurchaseDialogOpen] = useState(false);

  // Product Detail
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [detailDialogOpen, setDetailDialogOpen] = useState(false);

  // ── Novo Produto form ───────────────────────────────────
  const [productForm, setProductForm] = useState(createEmptyProductForm);
  const productVis = useRecordVisibility('produtos');

  // ── Nova Compra form ────────────────────────────────────
  const [purchaseForm, setPurchaseForm] = useState(createEmptyPurchaseForm);


  // Open product from URL param
  useEffect(() => {
    const productId = searchParams.get('product');
    if (productId && products.length > 0) {
      const product = products.find(p => p.id === productId);
      if (product) {
        setSelectedProduct(product);
        setDetailDialogOpen(true);
        searchParams.delete('product');
        setSearchParams(searchParams, { replace: true });
      }
    }
  }, [searchParams, products, setSearchParams]);

  useEffect(() => {
    if (!selectedProduct) return;
    const updatedProduct = products.find(p => p.id === selectedProduct.id);
    if (updatedProduct && updatedProduct !== selectedProduct) {
      setSelectedProduct(updatedProduct);
    }
  }, [products, selectedProduct]);

  // ── Filtering ───────────────────────────────────────────
  const filteredProducts = useMemo(() => {
    return products.filter(p => {
      if (searchTerm) {
        const search = searchTerm.toLowerCase();
        if (!p.name.toLowerCase().includes(search) &&
            !p.brand?.toLowerCase().includes(search) &&
            !p.category?.toLowerCase().includes(search)) return false;
      }
      if (filters.type !== 'all' && p.product_type !== filters.type) return false;
      if (filters.status === 'active' && !p.is_active) return false;
      if (filters.status === 'inactive' && p.is_active) return false;
      if (filters.forSale === 'yes' && !p.is_for_sale) return false;
      if (filters.forSale === 'no' && p.is_for_sale) return false;
      if (filters.usageScope !== 'all' && (p.usage_scope ?? 'appointments') !== filters.usageScope) return false;
      if (filters.lowStock && !(p.current_stock <= (p.min_stock_alert || 0) && p.is_active)) return false;
      return true;
    });
  }, [products, searchTerm, filters]);

  const hasActiveFilters = filters.type !== 'all' || filters.status !== 'all' || filters.forSale !== 'all' || filters.lowStock;
  const activeFiltersCount = [filters.type !== 'all', filters.status !== 'all', filters.forSale !== 'all', filters.lowStock].filter(Boolean).length;
  const clearFilters = () => setFilters(defaultFilters);

  const lowStockProducts = useMemo(() => products.filter(p => p.current_stock <= (p.min_stock_alert || 0) && p.is_active), [products]);
  const expiredProducts = useMemo(() => products.filter(p => isProductExpired(p)), [products]);

  // "Crédito ao cliente" é saldo do cliente: não serve para pagar compras de fornecedor.
  const purchasePaymentMethods = useMemo(
    () => activePaymentMethods.filter(m => !isClientCreditPaymentMethod(m.name)),
    [activePaymentMethods],
  );



  // Calculate appointments for a product
  const getProductAppointments = (productId: string) => {
    const linkedServices = serviceProducts.filter(sp => sp.product_id === productId);
    const prod: any = products.find(p => p.id === productId);
    // Só conta atendimentos a partir do início do uso do produto.
    const start = prod?.started_using_at ? new Date(prod.started_using_at + 'T00:00:00') : null;
    if (!start) return 0;
    let total = 0;
    linkedServices.forEach(sp => {
      total += appointments.filter(apt => apt.service_id === sp.service_id && apt.status === 'completed' && new Date(apt.start_time) >= start).length;
    });
    return total;
  };

  // ── Handlers ────────────────────────────────────────────
  const handleProductSubmit = async () => {
    if (!productForm.name.trim()) return;
    try {
      await createProduct.mutateAsync({
        name: productForm.name,
        description: null,
        brand: productForm.brand || null,
        category: productForm.category || null,
        product_type: productForm.product_type,
        unit: productForm.unit,
        quantity_purchased: 0,
        unit_price: 0,
        total_price: 0,
        supplier: productForm.supplier || null,
        purchase_date: null,
        expiry_date: null,
        started_using_at: null,
        finished_at: null,
        current_stock: 0,
        min_stock_alert: productForm.min_stock_alert > 0 ? productForm.min_stock_alert : null,
        notes: null,
        is_active: true,
        is_for_sale: productForm.is_for_sale,
        usage_scope: productForm.usage_scope,
        expected_duration_days: productForm.usage_scope === 'general' && Number(productForm.expected_duration_days) > 0 ? Math.round(Number(productForm.expected_duration_days)) : null,
        sale_price: normalizeBrazilianCurrency(productForm.sale_price),
        ...productVis.visibilityField,
      });
      setProductDialogOpen(false);
      setProductForm(createEmptyProductForm());
      productVis.setVisibility(DEFAULT_RECORD_VISIBILITY);
    } catch {
      // toast already shown by mutation
    }
  };






  const handlePurchaseSubmit = async () => {
    if (!purchaseForm.product_id || purchaseForm.quantity <= 0) return;
    if (!purchaseForm.skip_cash_transaction && !purchaseForm.payment_method_id) {
      toast.error('Informe a forma de pagamento da compra ou marque "Produto já pago".');
      return;
    }
    try {
      const product = products.find(p => p.id === purchaseForm.product_id);
      if (!product) return;

      // Uma única operação: registra a compra, soma ao estoque e lança no caixa.
      await createPurchase.mutateAsync({
        product_id: purchaseForm.product_id,
        quantity: purchaseForm.quantity,
        unit_price: normalizeBrazilianCurrency(purchaseForm.unit_price),
        total_price: normalizeBrazilianCurrency(purchaseForm.total_price),
        supplier: purchaseForm.supplier || null,
        supplier_id: purchaseForm.supplier_id || null,
        purchase_date: purchaseForm.purchase_date,
        expiry_date: purchaseForm.expiry_date || null,
        manufacturer: purchaseForm.manufacturer.trim() || null,
        lot_number: purchaseForm.lot_number.trim() || null,
        payment_method_id: purchaseForm.payment_method_id || null,
        payment_method: purchasePaymentMethods.find(m => m.id === purchaseForm.payment_method_id)?.name || null,
        started_using_at: null,
        finished_at: null,
        notes: purchaseForm.expiry_date ? `Validade: ${purchaseForm.expiry_date}` : null,
        skip_cash_transaction: purchaseForm.skip_cash_transaction,
      });

      setPurchaseDialogOpen(false);
      setPurchaseForm(createEmptyPurchaseForm());
    } catch {
      // toast shown by mutation
    }
  };


  const buildExportPayload = () => ({
    headers: ['Nome', 'Marca', 'Categoria', 'Tipo', 'Estoque', 'Unidade', 'Tipo Uso', 'Status', 'Atendimentos'],
    rows: filteredProducts.map(p => [
      p.name, p.brand || '-', p.category || '-', getTypeLabel(p.product_type),
      p.current_stock, getUnitLabel(p.unit),
      p.is_for_sale ? 'Venda' : 'Clínica',
      p.is_active ? 'Ativo' : 'Inativo',
      getProductAppointments(p.id),
    ] as (string | number)[]),
  });

  const handleExport = () => {
    const payload = buildExportPayload();
    exportToCSV({ filename: 'produtos', ...payload, successMessage: 'Produtos exportados em CSV!' });
  };

  const handleExportPdf = () => {
    const payload = buildExportPayload();
    exportTableToPdf({
      filename: 'produtos',
      title: 'Produtos',
      subtitle: `${payload.rows.length} produto(s)`,
      orientation: 'landscape',
      ...payload,
    });
  };

  // Bidirectional price calc helpers — sempre normaliza para pt-BR (2 casas)
  // para evitar que valores em centavos/x1000 escapem da máscara R$.
  const round2 = (n: number) => Math.round((Number.isFinite(n) ? n : 0) * 100) / 100;
  const updatePurchaseUnitPrice = (price: number) => setPurchaseForm(prev => {
    const p = round2(normalizeBrazilianCurrency(price));
    return { ...prev, unit_price: p, total_price: round2(prev.quantity * p) };
  });
  const updatePurchaseTotalPrice = (total: number) => setPurchaseForm(prev => {
    const t = round2(normalizeBrazilianCurrency(total));
    return { ...prev, total_price: t, unit_price: prev.quantity > 0 ? round2(t / prev.quantity) : 0 };
  });
  const updatePurchaseQuantity = (qty: number) => setPurchaseForm(prev => {
    const q = Number.isFinite(qty) && qty > 0 ? qty : 0;
    return { ...prev, quantity: q, total_price: round2(q * prev.unit_price) };
  });


  const handlePurchaseProductSelect = (productId: string) => {
    const product = products.find(p => p.id === productId);
    // Prefere match por supplier_id (estável em renomeações); cai para match por nome.
    const supplier = product?.supplier_id
      ? activeSuppliers.find(s => s.id === product.supplier_id)
      : activeSuppliers.find(s => s.name === product?.supplier);
    setPurchaseForm(prev => ({
      ...prev,
      product_id: productId,
      supplier: supplier?.name || product?.supplier || '',
      supplier_id: supplier?.id || product?.supplier_id || '',
      manufacturer: product?.brand || '',
    }));
  };

  if (isLoading) {
    return (
      <AppLayout title="Produtos" subtitle="Gerenciamento de produtos e estoque">
        <div className="space-y-4">
          <Skeleton className="h-32 w-full" />
          <Skeleton className="h-64 w-full" />
        </div>
      </AppLayout>
    );
  }

  const [selecting, setSelecting] = useState(false);
  const selection = useBulkSelection(filteredProducts.map(p => p.id));
  const selectedProductItems = filteredProducts.filter(p => selection.isSelected(p.id)).map(p => ({ id: p.id, name: p.name }));

  return (
    <AppLayout title="Produtos" subtitle="Gerenciamento de produtos e estoque">
      <div className="space-y-2.5 page-enter">
        <ResumePositionBanner state={resumeState} onResume={handleResumePos} onDismiss={dismissPos} />

        {/* Identificação: de quem é este estoque */}
        <div className="rounded-md border bg-muted/30 px-3 py-2">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-muted-foreground">
            <span>
              <strong className="text-foreground">Usuário:</strong> {stockOwnerName}
            </span>
            <span>
              <strong className="text-foreground">ID do usuário:</strong> {user?.id ?? '—'}
            </span>
            <span>
              <strong className="text-foreground">ID {est.of}:</strong> {accountOwnerId ?? '—'}
            </span>
            <Badge variant={productScope === 'own' ? 'outline' : 'secondary'} className="h-5 text-[10px]">
              {productScope === 'own' ? 'Produtos próprios' : `Produtos ${est.of}`}
            </Badge>
          </div>
        </div>
        {/* Search */}
        <div className="relative w-full">
          <Search className="absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
          <Input type="search" placeholder="Buscar por nome, marca ou categoria..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="pl-8 h-8 text-xs" />
        </div>

        {/* Actions Row */}
        <div className="flex items-center justify-between gap-1.5 flex-wrap" data-filters>
          <div className="flex items-center gap-2">
            {/* Filters */}
            <Popover>
              <PopoverTrigger asChild>
                <Button variant="info" size="sm" className="h-8 gap-1 text-xs">
                  <Filter className="h-3.5 w-3.5" />
                  Filtros
                  {activeFiltersCount > 0 && <Badge variant="outline" className="h-4 w-4 p-0 text-[9px] justify-center bg-white/20 text-white border-white/30">{activeFiltersCount}</Badge>}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-72 p-3" align="start">
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between">
                    <h4 className="text-xs font-medium">Filtros</h4>
                    {hasActiveFilters && <Button variant="ghost" size="sm" onClick={clearFilters} className="h-6 px-2 text-[10px]">Limpar</Button>}
                  </div>
                  <div className="space-y-2">
                    <Label className="text-[10px] text-muted-foreground">Tipo</Label>
                    <Select value={filters.type} onValueChange={(v) => setFilters({...filters, type: v})}>
                      <SelectTrigger className="h-8 text-xs"><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all" className="text-xs">Todos</SelectItem>
                        {PRODUCT_TYPES.map(t => <SelectItem key={t.value} value={t.value} className="text-xs">{t.label}</SelectItem>)}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label className="text-[10px] text-muted-foreground">Status</Label>
                    <Select value={filters.status} onValueChange={(v) => setFilters({...filters, status: v})}>
                      <SelectTrigger className="h-8 text-xs"><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all" className="text-xs">Todos</SelectItem>
                        <SelectItem value="active" className="text-xs">Ativos</SelectItem>
                        <SelectItem value="inactive" className="text-xs">Inativos</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label className="text-[10px] text-muted-foreground">Para Venda</Label>
                    <Select value={filters.forSale} onValueChange={(v) => setFilters({...filters, forSale: v})}>
                      <SelectTrigger className="h-8 text-xs"><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all" className="text-xs">Todos</SelectItem>
                        <SelectItem value="yes" className="text-xs">Sim</SelectItem>
                        <SelectItem value="no" className="text-xs">Não</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label className="text-[10px] text-muted-foreground">Tipo de uso</Label>
                    <Select value={filters.usageScope} onValueChange={(v) => setFilters({...filters, usageScope: v})}>
                      <SelectTrigger className="h-8 text-xs"><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all" className="text-xs">Todos</SelectItem>
                        <SelectItem value="appointments" className="text-xs">Usado em atendimentos</SelectItem>
                        <SelectItem value="general" className="text-xs">Uso geral</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="flex items-center justify-between rounded-md border p-2">
                    <Label className="text-xs">Estoque Baixo</Label>
                    <Switch checked={filters.lowStock} onCheckedChange={(v) => setFilters({...filters, lowStock: v})} />
                  </div>
                </div>
              </PopoverContent>
            </Popover>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" size="sm" className="h-8 gap-1 text-xs">
                  <Upload className="h-3.5 w-3.5" /><span className="hidden sm:inline">/</span><Download className="h-3.5 w-3.5" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="start">
                <DropdownMenuItem onClick={handleExport}><Download className="h-4 w-4 mr-2" />Exportar CSV</DropdownMenuItem>
                <DropdownMenuItem onClick={handleExportPdf}><Download className="h-4 w-4 mr-2" />Exportar PDF</DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>

            <ManageSuppliersDialog />
          </div>

          {canEdit && (
            <div className="flex items-center gap-2">
              {/* ── Nova Compra ── */}
              <Dialog open={purchaseDialogOpen} onOpenChange={(open) => { setPurchaseDialogOpen(open); if (!open) setPurchaseForm(createEmptyPurchaseForm()); }}>
                <DialogTrigger asChild>
                  <Button size="sm" className="h-8 gap-1 text-xs btn-vibrant">
                    <ShoppingCart className="h-3.5 w-3.5" />
                    <span className="hidden sm:inline">Nova Compra</span>
                    <span className="sm:hidden">Compra</span>
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-lg">
                  <DialogHeader>
                    <DialogTitle className="text-base">Nova Compra</DialogTitle>
                    <DialogDescription className="text-xs">Registre uma nova compra de produto</DialogDescription>
                  </DialogHeader>
                  <div className="space-y-2.5">
                    <div>
                      <Label className="text-xs">Produto *</Label>
                      <Select value={purchaseForm.product_id} onValueChange={handlePurchaseProductSelect}>
                        <SelectTrigger className="h-7 text-xs"><SelectValue placeholder="Selecione um produto" /></SelectTrigger>
                        <SelectContent>
                          {products.map(p => {
                            const same = products.filter(o => o.name.trim().toLowerCase() === p.name.trim().toLowerCase()).length > 1;
                            return <SelectItem key={p.id} value={p.id} className="text-sm">{p.name} {p.brand && `(${p.brand})`}{same ? ` · ${getUnitLabel(p.unit)} · estoque ${p.current_stock} · #${p.id.slice(0, 4)}` : ''}</SelectItem>;
                          })}
                        </SelectContent>
                      </Select>
                    </div>
                    {purchaseForm.product_id && (() => {
                      const selectedProd = products.find(p => p.id === purchaseForm.product_id);
                      return selectedProd ? (
                        <div className="grid grid-cols-2 gap-2 rounded-md border bg-muted/30 p-2 text-[10px]">
                          <span><strong>Categoria:</strong> {selectedProd.category || '-'}</span>
                          <span><strong>Tipo:</strong> {getTypeLabel(selectedProd.product_type)}</span>
                          <span><strong>Unidade:</strong> {getUnitLabel(selectedProd.unit)}</span>
                          <span><strong>Alerta mín.:</strong> {selectedProd.min_stock_alert ?? 0} {getUnitLabel(selectedProd.unit)}</span>
                        </div>
                      ) : null;
                    })()}
                    <div className="grid grid-cols-3 gap-3">
                      <div>
                        <Label className="text-xs">Quantidade *{purchaseForm.product_id ? ` (${getUnitLabel(products.find(p => p.id === purchaseForm.product_id)?.unit || 'un')})` : ''}</Label>
                        <Input
                          type="text"
                          inputMode="decimal"
                          value={purchaseForm.quantity ? String(purchaseForm.quantity).replace('.', ',') : ''}
                          onChange={(e) => {
                            // Aceita apenas dígitos e UMA vírgula (sem ponto, evitando confusão BR/EUA)
                            const cleaned = e.target.value.replace(/[^\d,]/g, '').replace(/(,.*),/g, '$1');
                            updatePurchaseQuantity(parseBrazilianCurrency(cleaned));
                          }}
                          placeholder="0"
                          className="h-7 text-xs"
                        />
                      </div>
                      <div>
                        <Label className="text-xs">Preço Unitário (R$)</Label>
                        <CurrencyInput value={purchaseForm.unit_price} onValueChange={updatePurchaseUnitPrice} className="h-7 text-xs" />
                      </div>
                      <div>
                        <Label className="text-xs">Preço Total (R$)</Label>
                        <CurrencyInput value={purchaseForm.total_price} onValueChange={updatePurchaseTotalPrice} className="h-7 text-xs" />
                      </div>
                    </div>
                    {(purchaseForm.quantity > 0 || purchaseForm.unit_price > 0) && (
                      <div className="rounded-md border bg-muted/30 px-2 py-1.5 text-[10px] text-muted-foreground">
                        Cálculo: <strong className="text-foreground">{purchaseForm.quantity.toLocaleString('pt-BR')}</strong>
                        {' × '}
                        <strong className="text-foreground">{formatCurrency(purchaseForm.unit_price)}</strong>
                        {' = '}
                        <strong className="text-foreground">{formatCurrency(purchaseForm.total_price)}</strong>
                      </div>
                    )}
                    {purchaseForm.product_id && purchaseForm.quantity > 0 && (() => {
                      const prod = products.find(p => p.id === purchaseForm.product_id);
                      if (!prod) return null;
                      const novo = resolveStockAfterPurchase({
                        currentStock: prod.current_stock,
                        purchaseQuantity: purchaseForm.quantity,
                      });
                      return (
                        <div className="rounded-md border border-primary/30 bg-primary/5 px-2 py-1.5 text-[10px] text-muted-foreground">
                          Estoque: <strong className="text-foreground">{prod.current_stock.toLocaleString('pt-BR')} {getUnitLabel(prod.unit)}</strong>
                          {' → '}
                          <strong className="text-foreground">{novo.toLocaleString('pt-BR')} {getUnitLabel(prod.unit)}</strong>
                          {' '}(atualizado ao registrar a compra)
                        </div>
                      );
                    })()}
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <Label className="text-xs">Fornecedor</Label>
                        <Select
                          value={purchaseForm.supplier_id || "none"}
                          onValueChange={(v) => {
                            const supplier = activeSuppliers.find(s => s.id === v);
                            setPurchaseForm({ ...purchaseForm, supplier_id: v === "none" ? "" : v, supplier: supplier?.name || "" });
                          }}
                        >
                          <SelectTrigger className="h-7 text-xs"><SelectValue placeholder="Fornecedor" /></SelectTrigger>
                          <SelectContent>
                            <SelectItem value="none" className="text-sm">Nenhum</SelectItem>
                            {activeSuppliers.map(s => <SelectItem key={s.id} value={s.id} className="text-sm">{s.name}</SelectItem>)}
                          </SelectContent>
                        </Select>
                      </div>
                      <div>
                        <Label className="text-xs">Data da Compra</Label>
                        <SafeDateInput value={purchaseForm.purchase_date} onCommit={(v) => setPurchaseForm({ ...purchaseForm, purchase_date: v ?? format(new Date(), 'yyyy-MM-dd') })} className="h-7 text-xs" />
                      </div>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      <div>
                        <Label className="text-xs">Fabricante</Label>
                        <Input value={purchaseForm.manufacturer} onChange={(e) => setPurchaseForm({ ...purchaseForm, manufacturer: e.target.value })} placeholder="Fabricante do produto" className="h-7 text-xs" />
                      </div>
                      <div>
                        <Label className="text-xs">Lote</Label>
                        <Input value={purchaseForm.lot_number} onChange={(e) => setPurchaseForm({ ...purchaseForm, lot_number: e.target.value })} placeholder="Número do lote" className="h-7 text-xs" />
                      </div>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      <div>
                        <Label className="text-xs">Forma de Pagamento</Label>
                        <Select
                          value={purchaseForm.payment_method_id || 'none'}
                          onValueChange={(v) => setPurchaseForm({ ...purchaseForm, payment_method_id: v === 'none' ? '' : v })}
                        >
                          <SelectTrigger className="h-7 text-xs"><SelectValue placeholder="Selecione..." /></SelectTrigger>
                          <SelectContent>
                            <SelectItem value="none" className="text-sm">Não informada</SelectItem>
                            {purchasePaymentMethods.map(m => <SelectItem key={m.id} value={m.id} className="text-sm">{m.name}</SelectItem>)}
                          </SelectContent>
                        </Select>
                      </div>
                      <div>
                        <Label className="text-xs">Data de Validade</Label>
                        <SafeDateInput value={purchaseForm.expiry_date} onCommit={(v) => setPurchaseForm({ ...purchaseForm, expiry_date: v ?? '' })} className="h-7 text-xs" />
                      </div>
                    </div>

                    <div className="flex items-center justify-between rounded-md border p-3 bg-muted/30">
                      <div>
                        <Label className="text-xs font-medium">Produto já pago</Label>
                        <p className="text-[10px] text-muted-foreground">Não gerar saída no caixa/financeiro</p>
                      </div>
                      <Switch checked={purchaseForm.skip_cash_transaction} onCheckedChange={(v) => setPurchaseForm({ ...purchaseForm, skip_cash_transaction: v })} />
                    </div>
                    <div className="flex justify-end gap-2 pt-2">
                      <Button variant="outline" size="sm" onClick={() => setPurchaseDialogOpen(false)}>Cancelar</Button>
                      <Button size="sm" className="btn-vibrant" onClick={handlePurchaseSubmit} disabled={!purchaseForm.product_id || purchaseForm.quantity <= 0 || createPurchase.isPending}>
                        {createPurchase.isPending ? 'Salvando...' : 'Registrar Compra'}
                      </Button>
                    </div>
                  </div>
                </DialogContent>
              </Dialog>

              {/* ── Novo Produto ── */}
              <Dialog open={productDialogOpen} onOpenChange={(open) => { setProductDialogOpen(open); if (!open) setProductForm(createEmptyProductForm()); }}>
                <DialogTrigger asChild>
                  <Button size="sm" className="h-8 gap-1 text-xs btn-vibrant">
                    <Plus className="h-3.5 w-3.5" />
                    Novo Produto
                  </Button>
                </DialogTrigger>
                <DialogContent className="sm:max-w-md">
                  <DialogHeader>
                    <DialogTitle className="text-base">Novo Produto</DialogTitle>
                    <DialogDescription className="text-xs">Cadastre as informações básicas do produto</DialogDescription>
                  </DialogHeader>
                  <div className="space-y-2.5">
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <Label className="text-xs">Nome *</Label>
                        <Input value={productForm.name} onChange={(e) => setProductForm({ ...productForm, name: e.target.value })} placeholder="Nome do produto" className="h-7 text-xs" />
                      </div>
                      <div>
                        <Label className="text-xs">Marca</Label>
                        <Input value={productForm.brand} onChange={(e) => setProductForm({ ...productForm, brand: e.target.value })} placeholder="Marca" className="h-7 text-xs" />
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <Label className="text-xs">Categoria</Label>
                        <Input value={productForm.category} onChange={(e) => setProductForm({ ...productForm, category: e.target.value })} placeholder="Ex: Tratamento facial" className="h-7 text-xs" />
                      </div>
                      <div>
                        <Label className="text-xs">Tipo *</Label>
                        <Select value={productForm.product_type} onValueChange={(v: ProductType) => setProductForm({ ...productForm, product_type: v, unit: getDefaultUnit(v) })}>
                          <SelectTrigger className="h-7 text-xs"><SelectValue /></SelectTrigger>
                          <SelectContent>
                            {PRODUCT_TYPES.map(type => (
                              <SelectItem key={type.value} value={type.value} className="text-sm">
                                <div className="flex items-center gap-2">{type.icon}{type.label}</div>
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <Label className="text-xs">Unidade *</Label>
                        <Select value={productForm.unit} onValueChange={(v: ProductUnit) => setProductForm({ ...productForm, unit: v })}>
                          <SelectTrigger className="h-7 text-xs"><SelectValue /></SelectTrigger>
                          <SelectContent>
                            {PRODUCT_UNITS.map(unit => <SelectItem key={unit.value} value={unit.value} className="text-sm">{unit.label}</SelectItem>)}
                          </SelectContent>
                        </Select>
                      </div>
                      <div>
                        <Label className="text-xs">Alerta estoque mínimo</Label>
                        <Input type="number" value={productForm.min_stock_alert || ''} onChange={(e) => setProductForm({ ...productForm, min_stock_alert: parseFloat(e.target.value) || 0 })} min="0" step="0.01" placeholder="Ex: 1" className="h-7 text-xs" />
                      </div>
                    </div>
                    <div>
                      <Label className="text-xs">Fornecedor</Label>
                      <Select
                        value={productForm.supplier_id || "none"}
                        onValueChange={(v) => {
                          const supplier = activeSuppliers.find(s => s.id === v);
                          setProductForm({ ...productForm, supplier_id: v === "none" ? "" : v, supplier: supplier?.name || "" });
                        }}
                      >
                        <SelectTrigger className="h-7 text-xs"><SelectValue placeholder="Fornecedor" /></SelectTrigger>
                        <SelectContent>
                          <SelectItem value="none" className="text-sm">Nenhum</SelectItem>
                          {activeSuppliers.map(s => <SelectItem key={s.id} value={s.id} className="text-sm">{s.name}</SelectItem>)}
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label className="text-xs">Como o produto é usado? *</Label>
                      <Select value={productForm.usage_scope} onValueChange={(v: 'appointments' | 'general') => setProductForm({ ...productForm, usage_scope: v })}>
                        <SelectTrigger className="h-7 text-xs"><SelectValue /></SelectTrigger>
                        <SelectContent>
                          <SelectItem value="appointments" className="text-sm">Usado em atendimentos</SelectItem>
                          <SelectItem value="general" className="text-sm">Uso geral (limpeza, café, copos...)</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    {productForm.usage_scope === 'general' && (
                      <div>
                        <Label className="text-xs">Duração média em dias (opcional)</Label>
                        <Input type="number" min={1} max={3650} inputMode="numeric" value={productForm.expected_duration_days} onChange={(e) => setProductForm({ ...productForm, expected_duration_days: e.target.value })} placeholder="Deixe em branco para o app calcular" className="h-7 text-xs" />
                      </div>
                    )}
                    <div className="flex items-center justify-between rounded-md border p-2">
                      <div>
                        <Label className="text-xs">Para Venda</Label>
                        <p className="text-[10px] text-muted-foreground">Produto disponível para venda</p>
                      </div>
                      <Switch checked={productForm.is_for_sale} onCheckedChange={(v) => setProductForm({ ...productForm, is_for_sale: v })} />
                    </div>
                    {productForm.is_for_sale && (
                      <div>
                        <Label className="text-xs">Preço de Venda (R$)</Label>
                        <CurrencyInput value={productForm.sale_price} onValueChange={(value) => setProductForm({ ...productForm, sale_price: value })} className="h-7 text-xs" />
                      </div>
                    )}
                    <VisibilitySelect
                      module="produtos"
                      value={productVis.visibility}
                      onChange={productVis.setVisibility}
                      disabled={createProduct.isPending}
                    />
                    <div className="flex justify-end gap-2 pt-2">
                      <Button variant="outline" size="sm" onClick={() => setProductDialogOpen(false)}>Cancelar</Button>
                      <Button size="sm" className="btn-vibrant" onClick={handleProductSubmit} disabled={!productForm.name.trim() || createProduct.isPending}>
                        {createProduct.isPending ? 'Salvando...' : 'Cadastrar'}
                      </Button>
                    </div>
                  </div>
                </DialogContent>
              </Dialog>
            </div>
          )}
        </div>

        {/* Active Filters Badges */}
        {hasActiveFilters && (
          <div className="flex flex-wrap gap-1.5">
            {filters.type !== 'all' && (
              <Badge variant="secondary" className="gap-1 text-[10px] h-5">
                Tipo: {getTypeLabel(filters.type as ProductType)}
                <X className="h-2.5 w-2.5 cursor-pointer" onClick={() => setFilters({...filters, type: 'all'})} />
              </Badge>
            )}
            {filters.status !== 'all' && (
              <Badge variant="secondary" className="gap-1 text-[10px] h-5">
                Status: {filters.status === 'active' ? 'Ativo' : 'Inativo'}
                <X className="h-2.5 w-2.5 cursor-pointer" onClick={() => setFilters({...filters, status: 'all'})} />
              </Badge>
            )}
            {filters.forSale !== 'all' && (
              <Badge variant="secondary" className="gap-1 text-[10px] h-5">
                Venda: {filters.forSale === 'yes' ? 'Sim' : 'Não'}
                <X className="h-2.5 w-2.5 cursor-pointer" onClick={() => setFilters({...filters, forSale: 'all'})} />
              </Badge>
            )}
            {filters.lowStock && (
              <Badge variant="secondary" className="gap-1 text-[10px] h-5">
                Estoque Baixo
                <X className="h-2.5 w-2.5 cursor-pointer" onClick={() => setFilters({...filters, lowStock: false})} />
              </Badge>
            )}
          </div>
        )}

        {/* Expired Products Alert */}
        {expiredProducts.length > 0 && (
          <Card className="border-destructive/50 bg-destructive/5 card-hover">
            <CardHeader className="py-1.5 px-2.5">
              <CardTitle className="text-[11px] flex items-center gap-1.5 text-destructive">
                <AlertCircle className="h-3 w-3" />
                Produtos Vencidos ({expiredProducts.length})
              </CardTitle>
            </CardHeader>
            <CardContent className="py-1.5 px-2.5">
              <div className="flex flex-wrap gap-1">
                {expiredProducts.slice(0, 5).map(p => (
                  <Badge key={p.id} variant="outline" className="border-destructive/60 text-destructive text-[9px] px-1.5 py-0 h-4 cursor-pointer hover:bg-destructive/10" onClick={() => { setSelectedProduct(p); setDetailDialogOpen(true); }}>
                    {p.name} ({format(parseISO(p.expiry_date!), 'dd/MM/yyyy')})
                  </Badge>
                ))}
                {expiredProducts.length > 5 && <Badge variant="outline" className="text-[9px] px-1.5 py-0 h-4">+{expiredProducts.length - 5} mais</Badge>}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Low Stock Alert */}
        {lowStockProducts.length > 0 && !filters.lowStock && (
          <Card className="border-warning/50 bg-warning/5 card-hover">
            <CardHeader className="py-1.5 px-2.5">
              <CardTitle className="text-[11px] flex items-center gap-1.5 text-warning">
                <AlertTriangle className="h-3 w-3" />
                Estoque Baixo ({lowStockProducts.length})
              </CardTitle>
            </CardHeader>
            <CardContent className="py-1.5 px-2.5">
              <div className="flex flex-wrap gap-1">
                {lowStockProducts.slice(0, 5).map(p => (
                  <Badge key={p.id} variant="outline" className="border-warning/50 text-warning text-[9px] px-1.5 py-0 h-4 cursor-pointer hover:bg-warning/10" onClick={() => { setSelectedProduct(p); setDetailDialogOpen(true); }}>
                    {p.name} ({p.current_stock} {getUnitLabel(p.unit)})
                  </Badge>
                ))}
                {lowStockProducts.length > 5 && <Badge variant="outline" className="text-[9px] px-1.5 py-0 h-4">+{lowStockProducts.length - 5} mais</Badge>}
              </div>
            </CardContent>
          </Card>
        )}

        {canDelete && <div className="flex justify-end">
          <BulkSelectToggle active={selecting} onActiveChange={v => { setSelecting(v); if (!v) selection.clear(); }} allSelected={selection.allSelected} onToggleAll={selection.toggleAll} total={filteredProducts.length} />
        </div>}
        {selecting && <BulkDeleteBar entity="product" noun="produtos" items={selectedProductItems} onClear={selection.clear}
          removed={['Produto, compras, ciclos de uso, consumo e vínculos com serviços e pacotes']}
          preserved={['Atendimentos e vendas passadas, com o nome do produto guardado']} />}
        {/* Products Table */}
        <Card className="card-hover">
          <CardContent className="p-0">
            <div className="max-w-full">
              <Table className="text-[11px]">
                <TableHeader>
                  <TableRow className="h-7">
                    {selecting && <TableHead className="h-7 w-12" />}
                    <TableHead className="h-7 py-1 text-[10px]">Produto</TableHead>
                    <TableHead className="h-7 py-1 text-[10px]">Estoque</TableHead>
                    <TableHead className="h-7 py-1 text-[10px]">Status</TableHead>
                    <TableHead className="h-7 py-1 text-[10px] text-right">Ações</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredProducts.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={4} className="text-center py-6 text-muted-foreground text-xs">
                        <Package className="h-7 w-7 mx-auto mb-2 opacity-20" />
                        <p>Nenhum produto cadastrado</p>
                      </TableCell>
                    </TableRow>
                  ) : (
                    filteredProducts.map(product => {
                      const isLowStock = product.current_stock <= (product.min_stock_alert || 0) && product.is_active;
                      const expired = isProductExpired(product);

                      return (
                        <TableRow
                          key={product.id}
                          className={cn(
                            "cursor-pointer hover:bg-muted/50",
                            isLowStock && "bg-amber-50/50 dark:bg-amber-950/20",
                            expired && "bg-red-50/60 dark:bg-red-950/20"
                          )}
                          onClick={() => { setSelectedProduct(product); setDetailDialogOpen(true); }}
                        >
                          {selecting && <TableCell className="py-0"><BulkItemCheckbox checked={selection.isSelected(product.id)} onToggle={() => selection.toggle(product.id)} label={product.name} /></TableCell>}
                          <TableCell className="py-1">
                            <div>
                              <p className="font-medium text-[11px] leading-tight">{product.name}{product.usage_scope === 'general' && <Badge variant="outline" className="ml-1 text-[8px] px-1 py-0 h-3.5 leading-none font-normal">Uso geral</Badge>}</p>
                              <div className="flex items-center gap-1 text-[9px] text-muted-foreground mt-0.5">
                                {product.brand && <span className="truncate max-w-[70px]">{product.brand}</span>}
                                {product.category && <Badge variant="outline" className="text-[8px] px-1 py-0 h-3.5 leading-none font-normal">{product.category}</Badge>}
                                <Badge variant="outline" className="text-[8px] px-1 py-0 h-3.5 leading-none font-normal">{getTypeLabel(product.product_type)}</Badge>
                              </div>
                            </div>
                          </TableCell>
                          <TableCell className="py-1">
                            <span className={cn("font-medium text-[11px] tabular-nums", isLowStock && "text-amber-600")}>
                              {product.current_stock} {getUnitLabel(product.unit)}
                            </span>
                            {isLowStock && <Badge variant="outline" className="ml-1 text-[8px] px-1 py-0 h-3.5 leading-none font-normal border-amber-500 text-amber-600">Baixo</Badge>}
                          </TableCell>
                          <TableCell className="py-1">
                            <Badge variant={product.is_active ? 'default' : 'secondary'} className="text-[9px] px-1.5 py-0 h-4 leading-none font-normal">
                              {product.is_active ? 'Ativo' : 'Inativo'}
                            </Badge>
                            {expired && <Badge variant="destructive" className="ml-1 text-[8px] px-1 py-0 h-3.5 leading-none font-normal">Vencido</Badge>}
                          </TableCell>
                          <TableCell className="py-1 text-right" onClick={(e) => e.stopPropagation()}>
                            <div className="flex gap-0.5 justify-end">
                              <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => { setSelectedProduct(product); setDetailDialogOpen(true); }} title="Ver detalhes">
                                <Eye className="h-3 w-3" />
                              </Button>
                              {canDelete && (
                                <AlertDialog>
                                  <AlertDialogTrigger asChild>
                                    <Button variant="ghost" size="icon" className="h-6 w-6 text-destructive"><Trash2 className="h-3 w-3" /></Button>
                                  </AlertDialogTrigger>
                                  <AlertDialogContent>
                                    <AlertDialogHeader>
                                      <AlertDialogTitle>Excluir Produto</AlertDialogTitle>
                                      <AlertDialogDescription><DeletionSummary itemName={product.name} removed={['Cadastro do produto e estoque', 'Compras, ciclos de uso e registros de consumo', 'Vínculos com serviços e pacotes']} preserved={['Atendimentos e fichas, sem o vínculo com o produto']} details={['Lançamentos financeiros exclusivos das compras também podem ser removidos. Os serviços e pacotes não serão excluídos.']} /></AlertDialogDescription>
                                    </AlertDialogHeader>
                                    <AlertDialogFooter>
                                      <AlertDialogCancel>Cancelar</AlertDialogCancel>
                                      <AlertDialogAction onClick={() => deleteProduct.mutateAsync(product.id)} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">Excluir</AlertDialogAction>
                                    </AlertDialogFooter>
                                  </AlertDialogContent>
                                </AlertDialog>
                              )}
                            </div>
                          </TableCell>
                        </TableRow>
                      );
                    })
                  )}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>

        {/* Product Detail Dialog */}
        <ProductDetailDialog
          key={selectedProduct?.id ?? 'none'}
          product={selectedProduct}
          purchases={purchases}
          open={detailDialogOpen}
          onOpenChange={setDetailDialogOpen}
          onUpdateProduct={async (data) => { await updateProduct.mutateAsync(data); }}
          onUpdatePurchase={async (data) => { await updatePurchase.mutateAsync(data); }}
          onDeletePurchase={async (id) => { await deletePurchase.mutateAsync(id); }}
          onCreateServiceLink={async (data) => {
            await createSPMutation.mutateAsync(data);
          }}
          onUpdateServiceLink={async (data) => { await updateSPMutation.mutateAsync(data); }}
          onDeleteServiceLink={async (id) => { await deleteSPMutation.mutateAsync(id); }}
        />
      </div>
    </AppLayout>
  );
}

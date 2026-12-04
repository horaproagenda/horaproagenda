import { resolveFinancialDestination, resolveFinancialDestinationForPackage } from '@/lib/financialDestination';
import { useEffect, useMemo } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { toast } from '@/lib/toast';
import { useAuth } from '@/contexts/AuthContext';
import { useProfessionalScopeFlags } from '@/hooks/useProfessionalScopeFlags';

function useProductsRealtime() {
  const queryClient = useQueryClient();
  useEffect(() => {
    const invalidateAll = () => {
      // Mantém a página Produtos inteira em tempo real a cada mudança de
      // agendamento (especialmente status -> 'completed'), pois isso
      // afeta consumo, atendimentos restantes e ciclo do recipiente,
      // tanto via serviço quanto via pacote.
      queryClient.invalidateQueries({ queryKey: ['products'] });
      queryClient.invalidateQueries({ queryKey: ['product_purchases'] });
      queryClient.invalidateQueries({ queryKey: ['appointment_product_consumption'] });
      queryClient.invalidateQueries({ queryKey: ['product_daily_consumption'] });
      queryClient.invalidateQueries({ queryKey: ['product_usage_records'] });
      queryClient.invalidateQueries({ queryKey: ['products-for-prediction'] });
      queryClient.invalidateQueries({ queryKey: ['product-cycle-history'] });
      queryClient.invalidateQueries({ queryKey: ['product-active-cycles'] });
      queryClient.invalidateQueries({ queryKey: ['service_products'] });
      queryClient.invalidateQueries({ queryKey: ['package_template_products'] });
      queryClient.invalidateQueries({ queryKey: ['package_templates'] });
      queryClient.invalidateQueries({ queryKey: ['service_packages'] });
    };
    const ch = supabase
      .channel(`products-realtime-${Math.random().toString(36).slice(2)}`)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'products' }, invalidateAll)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'product_purchases' }, invalidateAll)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'appointment_product_consumption' }, invalidateAll)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'appointments' }, invalidateAll)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'package_appointments' }, invalidateAll)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'service_products' }, invalidateAll)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'package_template_products' }, invalidateAll)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'product_usage_records' }, invalidateAll)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'product_daily_consumption' }, invalidateAll)
      .subscribe();
    return () => { supabase.removeChannel(ch); };
  }, [queryClient]);
}

export type ProductType = 'solid' | 'liquid' | 'cream' | 'powder' | 'gel' | 'other';
export type ProductUnit = 'un' | 'ml' | 'l' | 'mg' | 'g' | 'kg' | 'other';

export interface Product {
  id: string;
  name: string;
  description: string | null;
  brand: string | null;
  category: string | null;
  product_type: ProductType;
  unit: ProductUnit;
  quantity_purchased: number;
  unit_price: number;
  total_price: number;
  supplier: string | null;
  supplier_id?: string | null;
  purchase_date: string | null;
  expiry_date: string | null;
  started_using_at: string | null;
  finished_at: string | null;
  current_stock: number;
  /** Quantidade colocada em uso no ciclo ativo (ex.: 100 de 600 unidades). */
  cycle_quantity?: number | null;
  /** Grandeza escolhida para a quantidade do ciclo ativo. */
  cycle_unit?: string | null;

  min_stock_alert: number | null;
  notes: string | null;
  is_active: boolean;
  is_for_sale: boolean;
  /** 'appointments' = usado em atendimentos; 'general' = uso geral (limpeza, café...). */
  usage_scope?: 'appointments' | 'general' | null;
  /** Duração média informada (dias) para produtos de uso geral. */
  expected_duration_days?: number | null;
  sale_price: number;
  created_at: string;
  updated_at: string;
  created_by: string | null;
  updated_by: string | null;
  /** Privacidade do cadastro (private/shared/clinic). */
  visibility?: 'private' | 'shared' | 'clinic' | null;
  /** Profissional dono do produto. Nulo = produto da clínica. */
  owner_professional_id?: string | null;
}

export interface ProductPurchase {
  id: string;
  product_id: string;
  /** Profissional dono do produto comprado. Nulo = compra da clínica. */
  owner_professional_id?: string | null;
  quantity: number;
  unit_price: number;
  total_price: number;
  supplier: string | null;
  purchase_date: string;
  manufacturer?: string | null;
  lot_number?: string | null;
  expiry_date?: string | null;
  /** Forma de pagamento usada para pagar a compra (opcional). */
  payment_method_id?: string | null;
  payment_method?: string | null;

  started_using_at: string | null;
  finished_at: string | null;
  duration_days: number | null;
  /** Quantidade colocada em uso neste ciclo (unidade do estoque). */
  cycle_quantity?: number | null;
  cycle_unit?: string | null;
  /** Atendimentos concluídos durante o ciclo. */
  cycle_appointments?: number | null;
  /** Média de consumo por atendimento apurada ao encerrar o ciclo. */
  avg_quantity_per_appointment?: number | null;

  notes: string | null;

  created_at: string;
  updated_at: string;
  created_by: string | null;
  updated_by: string | null;
  product?: Product;
}

export function useProducts() {
  const queryClient = useQueryClient();
  const { user, hasRole } = useAuth();
  const { professionalId, productScope, onlyOwnProducts } = useProfessionalScopeFlags();
  useProductsRealtime();

  // Resolve scope: admin/receptionist always see all; professionals respect their own permissions flag.
  const isPrivileged = hasRole('admin') || hasRole('receptionist');

  const { data: allProducts = [], isLoading, refetch } = useQuery({
    queryKey: ['products'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('products')
        .select('*')
        .order('name', { ascending: true });

      if (error) throw error;
      return data as Product[];
    },
  });

  // Escopo: admin/recepção e quem tem "produtos da clínica" enxergam o estoque
  // da clínica. Quem tem "produtos próprios" tem estoque totalmente separado:
  // só os produtos dele, nunca os da clínica nem de outro profissional.
  const products = useMemo(() => {
    if (isPrivileged || productScope === 'clinic') {
      return allProducts.filter((p) => !p.owner_professional_id || p.owner_professional_id === professionalId);
    }
    if (!user?.id && !professionalId) return [];
    return allProducts.filter((p) =>
      professionalId && p.owner_professional_id
        ? p.owner_professional_id === professionalId
        : !p.owner_professional_id && !!user?.id && p.created_by === user.id,
    );
  }, [allProducts, isPrivileged, productScope, professionalId, user?.id]);


  const createProduct = useMutation({
    mutationFn: async (product: Omit<Product, 'id' | 'created_at' | 'updated_at' | 'created_by' | 'updated_by'>) => {
      const { data: { user } } = await supabase.auth.getUser();
      
      const { data, error } = await supabase
        .from('products')
        .insert({
          ...product,
          created_by: user?.id,
          // Produtos próprios ficam no estoque do profissional (privados);
          // produtos da clínica ficam sem dono, visíveis para a clínica.
          ...(!isPrivileged && professionalId && productScope === 'own'
            ? { owner_professional_id: professionalId, visibility: 'private' as const }
            : {}),
          ...(!isPrivileged && productScope === 'clinic'
            ? { owner_professional_id: null, visibility: 'clinic' as const }
            : {}),
        })
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['products'] });
      toast.success('Produto cadastrado com sucesso!');
    },
    onError: (error: unknown) => {
      toast.error('Erro ao cadastrar produto: ' + (error instanceof Error ? error.message : ''));
    },
  });

  const updateProduct = useMutation({
    mutationFn: async ({ id, ...product }: Partial<Product> & { id: string }) => {
      const { data: { user } } = await supabase.auth.getUser();
      
      const { data, error } = await supabase
        .from('products')
        .update({
          ...product,
          updated_by: user?.id,
        })
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['products'] });
      toast.success('Produto atualizado com sucesso!');
    },
    onError: (error: unknown) => {
      toast.error('Erro ao atualizar produto: ' + (error instanceof Error ? error.message : ''));
    },
  });

  const deleteProduct = useMutation({
    mutationFn: async (id: string) => {
      const { data, error } = await (supabase as any).rpc('delete_product_safe', { p_id: id });
      if (error) throw error;
      return (data as { result?: string } | null)?.result ?? 'deleted';
    },
    onSuccess: (result: string) => {
      queryClient.invalidateQueries({ queryKey: ['products'] });
      void result;
      for (const key of ['product_purchases', 'product_usage_records', 'product_daily_consumption', 'service_products', 'package_template_products', 'product-cycle-history', 'product-active-cycles']) {
        queryClient.invalidateQueries({ queryKey: [key] });
      }
      toast.success('Produto e histórico excluídos.');
    },
    onError: (error: unknown) => {
      toast.error('Erro ao excluir produto: ' + (error instanceof Error ? error.message : ''));
    },
  });

  return {
    products,
    activeProducts: products.filter(p => p.is_active),
    inactiveProducts: products.filter(p => !p.is_active),
    productsForSale: products.filter(p => p.is_active && p.is_for_sale),
    isLoading,
    refetch,
    createProduct,
    updateProduct,
    deleteProduct,
  };
}

export function useProductPurchases(productId?: string) {
  const queryClient = useQueryClient();
  useProductsRealtime();

  const { data: purchases = [], isLoading, refetch } = useQuery({
    queryKey: ['product_purchases', productId],
    queryFn: async () => {
      let query = supabase
        .from('product_purchases')
        .select('*, product:products(*)')
        .order('purchase_date', { ascending: false });

      if (productId) {
        query = query.eq('product_id', productId);
      }

      const { data, error } = await query;

      if (error) throw error;
      return data as ProductPurchase[];
    },
  });

  // Compra de produto: uma única operação no banco grava a compra,
  // atualiza o estoque na hora e lança a saída no caixa correto.
  const createPurchase = useMutation({
    mutationFn: async (purchase: Omit<ProductPurchase, 'id' | 'created_at' | 'updated_at' | 'created_by' | 'updated_by' | 'duration_days' | 'product'> & {
      skip_cash_transaction?: boolean;
      expiry_date?: string | null;
      supplier_id?: string | null;
    }) => {
      const { data, error } = await supabase.rpc('register_product_purchase', {
        p_product_id: purchase.product_id,
        p_quantity: purchase.quantity,
        p_unit_price: purchase.unit_price ?? 0,
        p_total_price: purchase.total_price ?? 0,
        p_supplier: purchase.supplier ?? null,
        p_supplier_id: purchase.supplier_id ?? null,
        p_purchase_date: purchase.purchase_date,
        p_expiry_date: purchase.expiry_date ?? null,
        p_payment_method_id: purchase.payment_method_id ?? null,
        p_payment_method: purchase.payment_method ?? null,
        p_notes: purchase.notes ?? null,
        p_skip_cash_transaction: purchase.skip_cash_transaction ?? false,
        p_manufacturer: purchase.manufacturer ?? null,
        p_lot_number: purchase.lot_number ?? null,
      });

      if (error) throw error;
      return (data as { purchase?: unknown })?.purchase ?? data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['products'] });
      queryClient.invalidateQueries({ queryKey: ['product_purchases'] });
      queryClient.invalidateQueries({ queryKey: ['product-cycle-history'] });
      queryClient.invalidateQueries({ queryKey: ['product-active-cycles'] });
      queryClient.invalidateQueries({ queryKey: ['cash_transactions'] });
      queryClient.invalidateQueries({ queryKey: ['financial_entries'] });
      toast.success('Compra registrada e estoque atualizado!');
    },
    onError: (error: unknown) => {
      toast.error(error instanceof Error ? error.message : 'Não foi possível registrar a compra.');
    },
  });

  const invalidatePurchaseCaches = () => {
    queryClient.invalidateQueries({ queryKey: ['product_purchases'] });
    queryClient.invalidateQueries({ queryKey: ['products'] });
    queryClient.invalidateQueries({ queryKey: ['product-cycle-history'] });
    queryClient.invalidateQueries({ queryKey: ['product-active-cycles'] });
    queryClient.invalidateQueries({ queryKey: ['financial_entries'] });
    queryClient.invalidateQueries({ queryKey: ['cash_transactions'] });
  };

  // Compra + estoque mudam juntos numa única operação no banco.
  const updatePurchase = useMutation({
    mutationFn: async ({ id, ...p }: Partial<ProductPurchase> & { id: string }) => {
      const { data, error } = await (supabase as any).rpc('update_product_purchase', {
        p_id: id,
        p_quantity: Number(p.quantity ?? 0),
        p_unit_price: Number(p.unit_price ?? 0),
        p_total_price: Number(p.total_price ?? 0),
        p_purchase_date: p.purchase_date ?? null,
        p_supplier: p.supplier ?? null,
        p_started_using_at: (p as any).started_using_at ?? null,
        p_finished_at: (p as any).finished_at ?? null,
        p_payment_method_id: (p as any).payment_method_id ?? null,
        p_payment_method: (p as any).payment_method ?? null,
        p_skip_cash_transaction: (p as any).skip_cash_transaction ?? null,
      });
      if (error) throw error;
      return data as { product?: { current_stock?: number; unit?: string } };
    },
    onSuccess: (data) => {
      invalidatePurchaseCaches();
      const stock = data?.product?.current_stock;
      toast.success(stock != null
        ? `Compra atualizada: estoque agora ${Number(stock).toLocaleString('pt-BR')} ${data?.product?.unit ?? ''}`.trim()
        : 'Compra atualizada com sucesso!');
    },
    onError: (error: unknown) => {
      toast.error(error instanceof Error ? error.message : 'Não foi possível atualizar a compra.');
    },
  });

  const deletePurchase = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await (supabase as any).rpc('delete_product_purchase', { p_id: id });
      if (error) throw error;
    },
    onSuccess: () => {
      invalidatePurchaseCaches();
      toast.success('Compra excluída e estoque ajustado.');
    },
    onError: (error: unknown) => {
      toast.error(error instanceof Error ? error.message : 'Não foi possível excluir a compra.');
    },
  });

  return {
    purchases,
    isLoading,
    refetch,
    createPurchase,
    updatePurchase,
    deletePurchase,
  };
}

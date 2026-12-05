import { act, renderHook } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import type { ReactNode } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { useProductPurchases } from '../useProducts';

const mocks = vi.hoisted(() => ({ rpc: vi.fn() }));
vi.mock('@/integrations/supabase/client', () => ({
  supabase: {
    rpc: mocks.rpc,
    removeChannel: vi.fn(),
    channel: () => {
      const channel = { on: () => channel, subscribe: () => channel };
      return channel;
    },
    from: () => ({
      select: () => ({ order: async () => ({ data: [], error: null }) }),
    }),
  },
}));
vi.mock('@/lib/toast', () => ({ toast: { success: vi.fn(), error: vi.fn() } }));

function setup() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false }, mutations: { retry: false } } });
  const wrapper = ({ children }: { children: ReactNode }) => <QueryClientProvider client={client}>{children}</QueryClientProvider>;
  return renderHook(() => useProductPurchases(), { wrapper });
}

describe('compra com dados para a ficha', () => {
  beforeEach(() => vi.clearAllMocks());

  it('envia fabricante, lote e validade à operação oficial', async () => {
    mocks.rpc.mockResolvedValue({ data: { purchase: { id: 'compra-1' } }, error: null });
    const { result } = setup();
    await act(async () => {
      await result.current.createPurchase.mutateAsync({
        product_id: 'produto-1', quantity: 2, unit_price: 10, total_price: 20,
        supplier: null, purchase_date: '2026-12-05', payment_method_id: null,
        payment_method: null, started_using_at: null, finished_at: null, notes: null,
        manufacturer: 'Fabricante X', lot_number: 'LOTE-123', expiry_date: '2027-12-31',
        skip_cash_transaction: true,
      });
    });
    expect(mocks.rpc).toHaveBeenCalledWith('register_product_purchase', expect.objectContaining({
      p_product_id: 'produto-1', p_manufacturer: 'Fabricante X', p_lot_number: 'LOTE-123', p_expiry_date: '2027-12-31',
    }));
  });
});

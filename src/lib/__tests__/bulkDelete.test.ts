import { beforeEach, describe, expect, it, vi } from 'vitest';

const mocks = vi.hoisted(() => ({ rpc: vi.fn(), invoke: vi.fn() }));
vi.mock('@/integrations/supabase/client', () => ({ supabase: { rpc: mocks.rpc, functions: { invoke: mocks.invoke } } }));

import { bulkDeleteItems, bulkNamesPreview, summarizeBulkResult } from '../bulkDelete';

describe('exclusão em lote', () => {
  beforeEach(() => { vi.resetAllMocks(); mocks.invoke.mockResolvedValue({}); });

  it('mostra no máximo 10 nomes e resume o restante', () => {
    const names = Array.from({ length: 13 }, (_, i) => `Item ${i + 1}`);
    expect(bulkNamesPreview(names)).toEqual([...names.slice(0, 10), 'e mais 3']);
  });

  it('itens bloqueados não somem do resumo', () => {
    expect(summarizeBulkResult({ deleted: ['a', 'b'], blocked: [{ id: 'c', reason: 'Serviço possui atendimentos' }] }))
      .toBe('2 itens apagados, 1 não pôde ser apagado (Serviço possui atendimentos)');
  });

  it('divide seleções grandes em lotes de 500 sem repetir itens', async () => {
    mocks.rpc.mockImplementation(async (_fn: string, args: { _ids: string[] }) => ({ data: { deleted: args._ids, blocked: [] }, error: null }));
    const ids = Array.from({ length: 501 }, (_, i) => `id-${i}`);
    const result = await bulkDeleteItems('product', [...ids, 'id-0']);
    expect(mocks.rpc).toHaveBeenCalledTimes(2);
    expect(result.deleted).toHaveLength(501);
  });

  it('apagar clientes aciona a limpeza dos arquivos', async () => {
    mocks.rpc.mockResolvedValue({ data: { deleted: ['c1'], blocked: [] }, error: null });
    await bulkDeleteItems('client', ['c1']);
    expect(mocks.invoke).toHaveBeenCalledWith('process-storage-cleanup', { body: {} });
  });

  it('erro do banco não é tratado como sucesso', async () => {
    mocks.rpc.mockResolvedValue({ data: null, error: new Error('Negado') });
    await expect(bulkDeleteItems('service', ['s1'])).rejects.toThrow('Negado');
  });
});

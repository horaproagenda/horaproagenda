import { describe, it, expect } from 'vitest';
import { purgeDate, daysUntilPurge } from '../../supabase/functions/_shared/unpaidPurge';

const susp = { status: 'suspended', suspended_at: '2026-01-01T00:00:00Z' };

describe('exclusão após 90 dias sem pagamento', () => {
  it('apaga 90 dias após a suspensão', () => {
    expect(purgeDate(susp)?.toISOString()).toBe('2026-04-01T00:00:00.000Z');
  });
  it('conta paga (ativa) não entra na fila', () => {
    expect(purgeDate({ status: 'active', suspended_at: null })).toBeNull();
  });
  it('conta ainda na carência não entra na fila', () => {
    expect(purgeDate({ status: 'past_due', suspended_at: null })).toBeNull();
  });
  it('conta isenta nunca é apagada', () => {
    expect(purgeDate({ ...susp, is_grandfathered: true })).toBeNull();
  });
  it('adiar empurra a data', () => {
    expect(purgeDate({ ...susp, purge_postponed_until: '2026-05-01T00:00:00Z' })?.toISOString()).toBe('2026-05-01T00:00:00.000Z');
  });
  it('conta dias restantes', () => {
    expect(daysUntilPurge(new Date('2026-04-01T00:00:00Z'), new Date('2026-03-02T00:00:00Z'))).toBe(30);
  });
});

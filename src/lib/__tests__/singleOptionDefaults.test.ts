import { describe, expect, it } from 'vitest';
import { singleActiveOptionId, withSingleStepResourceDefaults } from '../singleOptionDefaults';

describe('preenchimento com opção única', () => {
  it('seleciona somente a única opção ativa', () => {
    expect(singleActiveOptionId([{ id: 'a', is_active: true }, { id: 'b', is_active: false }])).toBe('a');
  });
  it('não escolhe quando há várias opções ativas ou nenhuma', () => {
    expect(singleActiveOptionId([{ id: 'a' }, { id: 'b' }])).toBe('');
    expect(singleActiveOptionId([])).toBe('');
  });
  it('preenche etapas vazias sem substituir escolhas existentes', () => {
    const result = withSingleStepResourceDefaults(
      [{ professional_id: '', room_id: 'sala-antiga' }, { professional_id: 'profissional-antigo', room_id: '' }],
      [{ id: 'profissional-unico' }], [{ id: 'sala-unica' }],
    );
    expect(result).toEqual([
      { professional_id: 'profissional-unico', room_id: 'sala-antiga' },
      { professional_id: 'profissional-antigo', room_id: 'sala-unica' },
    ]);
  });
});

import { describe, it, expect } from 'vitest';
import { canConfirmProfessionalDeletion, describeImpact } from './professionalDeletion';

describe('professional deletion', () => {
  it('apagar tudo exige digitar EXCLUIR', () => {
    expect(canConfirmProfessionalDeletion('purge', '')).toBe(false);
    expect(canConfirmProfessionalDeletion('purge', 'excluir')).toBe(true);
  });
  it('manter cadastros não exige digitação', () => {
    expect(canConfirmProfessionalDeletion('detach', '')).toBe(true);
  });
  it('lista só o que existe', () => {
    expect(describeImpact({ appointments: 3, clients: 0, services: 1, packages: 0, package_templates: 0, documents: 0, financial: 0 }))
      .toEqual(['3 agendamento(s)', '1 serviço(s) e kit(s)']);
  });
});

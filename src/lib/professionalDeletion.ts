export type ProfessionalDeletionMode = 'detach' | 'purge';

export interface ProfessionalDeletionImpact {
  appointments: number;
  clients: number;
  services: number;
  packages: number;
  package_templates: number;
  documents: number;
  financial: number;
}

/** "Apagar tudo" removes data permanently and must be typed-confirmed. */
export function canConfirmProfessionalDeletion(mode: ProfessionalDeletionMode, typed: string): boolean {
  if (mode === 'detach') return true;
  return typed.trim().toUpperCase() === 'EXCLUIR';
}

export function describeImpact(i: ProfessionalDeletionImpact): string[] {
  const rows: [number, string][] = [
    [i.appointments, 'agendamento(s)'],
    [i.clients, 'cliente(s) vinculados'],
    [i.documents, 'documento(s) desses clientes'],
    [i.services, 'serviço(s) e kit(s)'],
    [i.packages, 'pacote(s) vendidos'],
    [i.package_templates, 'modelo(s) de pacote'],
    [i.financial, 'lançamento(s) financeiro(s)'],
  ];
  return rows.filter(([n]) => n > 0).map(([n, l]) => `${n} ${l}`);
}

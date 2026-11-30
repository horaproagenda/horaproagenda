// Registros de acesso não são mais guardados (decisão da proprietária, 30/11/2026).
// As funções seguem existindo como no-op para não quebrar chamadas antigas.
export interface LogAccessParams {
  module: string;
  action: 'view' | 'edit' | 'export' | 'open' | 'delete' | 'create';
  targetType?: string | null;
  targetId?: string | null;
  fieldsViewed?: string[];
  fieldsChanged?: string[];
  metadata?: Record<string, unknown>;
}

export async function logAccess(_params: LogAccessParams): Promise<void> {}

export function useLogAccessOnMount(_params: LogAccessParams & { key?: string; enabled?: boolean }): void {}

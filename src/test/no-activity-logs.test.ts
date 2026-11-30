import { describe, it, expect } from 'vitest';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

// Regra da proprietária: registros de acesso e histórico de alterações não são guardados.
function files(dir: string): string[] {
  return readdirSync(dir).flatMap(n => {
    const p = join(dir, n);
    if (statSync(p).isDirectory()) return ['integrations', 'test', '__tests__', 'node_modules'].includes(n) ? [] : files(p);
    return /\.(ts|tsx)$/.test(n) && !/\.test\./.test(n) ? [p] : [];
  });
}

describe('sem registros de atividade', () => {
  it('nenhum código lê ou grava access_logs, audit_logs ou audit_log', () => {
    const pattern = /from\(\s*['"](access_logs|audit_logs|audit_log)['"]|rpc\(\s*['"]log_access['"]/;
    const offenders = [...files('src'), ...files('supabase/functions')].filter(f => pattern.test(readFileSync(f, 'utf8')));
    expect(offenders).toEqual([]);
  });
});

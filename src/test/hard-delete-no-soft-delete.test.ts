import { describe, it, expect } from 'vitest';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

// Regra: apagar remove de verdade. Nenhum caminho do app pode "apagar" só desativando.
function files(dir: string): string[] {
  return readdirSync(dir).flatMap(n => {
    const p = join(dir, n);
    if (statSync(p).isDirectory()) return n === 'test' || n === 'integrations' ? [] : files(p);
    return /\.(ts|tsx)$/.test(n) && !/\.test\./.test(n) ? [p] : [];
  });
}

// Exceção: devolução de venda encerra o pacote mas mantém o registro financeiro (não é exclusão).
const ALLOWED = ['src/components/client-profile/ClientReportTab.tsx'];

describe('exclusão definitiva', () => {
  it('nenhum código desativa registros com update({ is_active: false })', () => {
    const offenders = files('src').filter(f => /\.update\(\{\s*is_active:\s*false/.test(readFileSync(f, 'utf8')) && !ALLOWED.includes(f));
    expect(offenders).toEqual([]);
  });
  it('apagar produto usa a exclusão definitiva do banco', () => {
    const src = readFileSync('src/hooks/useProducts.ts', 'utf8');
    expect(src).toMatch(/delete_product_safe/);
  });
});

// Pendente até o banco aceitar a nova exclusão definitiva do consumo manual.
const PENDING_DELETE_MUTATIONS = ['src/hooks/useProductDailyConsumption.ts:deleteConsumption'];

describe('mutações de apagar', () => {
  it('nenhuma mutação delete* apenas atualiza ou cancela o registro', () => {
    const offenders: string[] = [];
    for (const f of files('src')) {
      const src = readFileSync(f, 'utf8');
      for (const m of src.matchAll(/const (delete\w*) = useMutation\(\{([\s\S]{0,700}?)onSuccess/g)) {
        const body = m[2];
        if (/\.update\(\{[^}]*(is_active|status|cancelled_at|deleted_at)/.test(body) || /rpc\(['"]cancel_/.test(body)) {
          const key = `${f}:${m[1]}`;
          if (!PENDING_DELETE_MUTATIONS.includes(key)) offenders.push(key);
        }
      }
    }
    expect(offenders).toEqual([]);
  });
});

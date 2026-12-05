import { useEffect, useRef } from 'react';
import { singleActiveOptionId, type SingleOption } from '@/lib/singleOptionDefaults';

const DEFAULT_EMPTY_VALUES = ['', 'none', '_none', '__none__', '__unset__'];

/**
 * Preenche uma vez ao abrir o formulário quando só existe uma opção ativa.
 * Se a pessoa limpar o campo depois, a escolha não é imposta novamente.
 */
export function useAutoSelectSingleOption(
  options: readonly SingleOption[],
  value: string | null | undefined,
  onChange: (id: string) => void,
  enabled = true,
  emptyValues: readonly string[] = DEFAULT_EMPTY_VALUES,
  resetKey?: string | number | null,
) {
  const attemptedRef = useRef(false);
  const optionId = singleActiveOptionId(options);

  useEffect(() => {
    attemptedRef.current = false;
  }, [resetKey]);

  useEffect(() => {
    if (!enabled || !optionId) {
      if (!enabled) attemptedRef.current = false;
      return;
    }
    const current = value ?? '';
    if (!emptyValues.includes(current)) {
      attemptedRef.current = true;
      return;
    }
    if (attemptedRef.current) return;
    // Aguarda os efeitos que hidratam edições. Se um valor existente acabou de
    // ser carregado, este temporizador é cancelado na próxima renderização.
    const timer = setTimeout(() => {
      if (attemptedRef.current) return;
      attemptedRef.current = true;
      onChange(optionId);
    }, 0);
    return () => clearTimeout(timer);
  }, [enabled, optionId, value, onChange, emptyValues]);
}

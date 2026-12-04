export interface SingleOption {
  id: string;
  is_active?: boolean | null;
}

/** Retorna a única opção ativa; com zero ou várias opções, não escolhe nada. */
export function singleActiveOptionId(options: readonly SingleOption[] | null | undefined): string {
  const active = (options ?? []).filter((option) => option.is_active !== false);
  return active.length === 1 ? active[0].id : '';
}

interface StepResources {
  professional_id?: string | null;
  room_id?: string | null;
}

/** Preenche somente campos vazios das etapas, preservando escolhas já feitas. */
export function withSingleStepResourceDefaults<T extends StepResources>(
  steps: readonly T[],
  professionals: readonly SingleOption[],
  rooms: readonly SingleOption[],
): T[] {
  const professionalId = singleActiveOptionId(professionals);
  const roomId = singleActiveOptionId(rooms);
  return steps.map((step) => ({
    ...step,
    ...(!step.professional_id && professionalId ? { professional_id: professionalId } : {}),
    ...(!step.room_id && roomId ? { room_id: roomId } : {}),
  }));
}

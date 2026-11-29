// Regra: conta bloqueada por falta de pagamento é apagada 90 dias após o bloqueio.
export const UNPAID_PURGE_DAYS = 90;
export const PURGE_WARNING_DAYS = [30, 7, 1];
const DAY_MS = 86_400_000;
const BLOCKED = new Set(["suspended", "canceled", "expired", "past_due"]);

export interface PurgeSub {
  status: string;
  is_grandfathered?: boolean | null;
  suspended_at?: string | null;
  canceled_at?: string | null;
  trial_ends_at?: string | null;
  current_period_end?: string | null;
  purge_postponed_until?: string | null;
}

/** Data em que a conta será apagada, ou null se não estiver na fila. */
export function purgeDate(sub: PurgeSub): Date | null {
  if (sub.is_grandfathered || !BLOCKED.has(sub.status)) return null;
  // past_due ainda está na carência: só entra na fila depois de suspensa.
  if (sub.status === "past_due") return null;
  const ref = sub.suspended_at ?? sub.canceled_at ?? sub.current_period_end ?? sub.trial_ends_at;
  if (!ref) return null;
  const base = new Date(new Date(ref).getTime() + UNPAID_PURGE_DAYS * DAY_MS);
  const post = sub.purge_postponed_until ? new Date(sub.purge_postponed_until) : null;
  return post && post > base ? post : base;
}

export function daysUntilPurge(date: Date, now: Date): number {
  return Math.ceil((date.getTime() - now.getTime()) / DAY_MS);
}

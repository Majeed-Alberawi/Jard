/** Spaced-repetition schedule: 1, 7, 30, 90 days. Pure logic, no I/O. */
export const INTERVALS = [1, 7, 30, 90] as const;

export interface Step {
  /** Days until the next review, or null when the cycle is complete. */
  days: number | null;
}

/**
 * After a review at `currentDays`: remembered moves one step up (finished after the last);
 * forgotten restarts the cycle at the first interval.
 */
export function nextStep(currentDays: number, remembered: boolean): Step {
  if (!remembered) return { days: INTERVALS[0] };
  const i = INTERVALS.findIndex((d) => d === currentDays);
  if (i < 0) return { days: INTERVALS[0] };
  return { days: i >= INTERVALS.length - 1 ? null : INTERVALS[i + 1] };
}

export const addDaysISO = (from: Date, days: number): string => new Date(from.getTime() + days * 86_400_000).toISOString();

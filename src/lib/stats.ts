/** Pure logic: day keys, streaks, progress. Everything time-zone aware via Intl (no extra deps). */

export function dayKey(d: Date, timeZone: string): string {
  // en-CA formats as YYYY-MM-DD
  return new Intl.DateTimeFormat("en-CA", { timeZone, year: "numeric", month: "2-digit", day: "2-digit" }).format(d);
}

export function addDays(key: string, n: number): string {
  const [y, m, d] = key.split("-").map(Number);
  const t = new Date(Date.UTC(y, m - 1, d + n));
  return t.toISOString().slice(0, 10);
}

export interface Streaks {
  current: number;
  longest: number;
  total: number;
}

/**
 * activeDays: day keys with enough study. Current streak counts back from today; if today is not
 * active yet it still counts from yesterday (the day is not over), so the streak survives until midnight.
 */
export function computeStreaks(activeDays: Iterable<string>, today: string): Streaks {
  const set = new Set(activeDays);
  let current = 0;
  let cursor = set.has(today) ? today : addDays(today, -1);
  while (set.has(cursor)) {
    current++;
    cursor = addDays(cursor, -1);
  }
  const sorted = [...set].sort();
  let longest = 0;
  let run = 0;
  let prev: string | null = null;
  for (const k of sorted) {
    run = prev && addDays(prev, 1) === k ? run + 1 : 1;
    longest = Math.max(longest, run);
    prev = k;
  }
  return { current, longest, total: set.size };
}

export const activeDaysFrom = (rows: { date: string; seconds: number }[], minMinutes: number) =>
  rows.filter((r) => r.seconds >= minMinutes * 60).map((r) => r.date);

export function pct(part: number, whole: number): number {
  return whole > 0 ? Math.min(100, Math.round((part / whole) * 100)) : 0;
}

import { addDays } from "./stats";

/** Saturday-based week start (Arabic week), as a day key. */
export function weekStart(key: string): string {
  const [y, m, d] = key.split("-").map(Number);
  const dow = new Date(Date.UTC(y, m - 1, d)).getUTCDay(); // 0 = Sunday
  return addDays(key, -((dow + 1) % 7));
}

export interface Completion {
  date: string; // day key
  minutes: number; // content minutes of the finished video
}

export interface Cumulative {
  date: string;
  videos: number;
  minutes: number;
}

/** Cumulative completed videos/minutes for every day in [from, to]; completions before `from` seed the start value. */
export function cumulativeSeries(completions: Completion[], from: string, to: string): Cumulative[] {
  const byDay = new Map<string, { n: number; m: number }>();
  let videos = 0;
  let minutes = 0;
  for (const c of completions) {
    if (c.date < from) {
      videos++;
      minutes += c.minutes;
    } else {
      const e = byDay.get(c.date) ?? { n: 0, m: 0 };
      e.n++;
      e.m += c.minutes;
      byDay.set(c.date, e);
    }
  }
  const out: Cumulative[] = [];
  for (let d = from; d <= to; d = addDays(d, 1)) {
    const e = byDay.get(d);
    if (e) {
      videos += e.n;
      minutes += e.m;
    }
    out.push({ date: d, videos, minutes: Math.round(minutes) });
  }
  return out;
}

export interface Pace {
  /** Content minutes finished per day over the window. */
  perDay: number;
  remainingMin: number;
  /** Days left at this pace, or null with no recent progress. */
  daysLeft: number | null;
  /** Estimated finish day key, or null. */
  finishDate: string | null;
}

/** Estimated completion from the last `windowDays` days of finished content. */
export function estimatePace(completions: Completion[], remainingMin: number, today: string, windowDays = 14): Pace {
  const from = addDays(today, -(windowDays - 1));
  const done = completions.filter((c) => c.date >= from && c.date <= today).reduce((s, c) => s + c.minutes, 0);
  const perDay = done / windowDays;
  if (remainingMin <= 0) return { perDay, remainingMin: 0, daysLeft: 0, finishDate: today };
  if (perDay <= 0) return { perDay, remainingMin, daysLeft: null, finishDate: null };
  const daysLeft = Math.ceil(remainingMin / perDay);
  return { perDay, remainingMin, daysLeft, finishDate: addDays(today, daysLeft) };
}

/** Share of reviews that came due in the window and were actually done. */
export function adherence(dueInWindow: number, doneOfThose: number): number | null {
  return dueInWindow > 0 ? Math.round((doneOfThose / dueInWindow) * 100) : null;
}

const utc = (k: string) => { const [y, m, d] = k.split("-").map(Number); return Date.UTC(y, m - 1, d); };
const daysBetween = (a: string, b: string) => Math.round((utc(b) - utc(a)) / 86400000);

export interface Plan {
  /** Study sessions needed (days on which the user studies). */
  studyDays: number;
  /** Calendar days from `start` to the finish day, inclusive. */
  calendarDays: number;
  finishDate: string;
  /** Minutes left on the final day (0 = exactly full). */
  lastDayMin: number;
}

/**
 * When will `remainingMin` be finished if I study `minPerDay` on the chosen weekdays (0 = Sunday … 6 = Saturday),
 * counting from `start` (inclusive)? Null if the inputs can never finish (no days / no minutes), or beyond ~27 years.
 */
export function planFinish(remainingMin: number, minPerDay: number, weekdays: number[], start: string): Plan | null {
  if (remainingMin <= 0) return { studyDays: 0, calendarDays: 0, finishDate: start, lastDayMin: 0 };
  if (!(minPerDay > 0) || !weekdays.length) return null;
  const set = new Set(weekdays);
  const perWeek = set.size;
  // Skip whole weeks in O(1); simulate only the last partial stretch.
  const weekMin = perWeek * minPerDay;
  const fullWeeks = Math.max(0, Math.ceil(remainingMin / weekMin) - 1);
  let left = remainingMin - fullWeeks * weekMin;
  let day = addDays(start, fullWeeks * 7);
  let studyDays = fullWeeks * perWeek;
  for (let i = 0; i < 14; i++, day = addDays(day, 1)) {
    if (!set.has(new Date(utc(day)).getUTCDay())) continue;
    studyDays++;
    if (left <= minPerDay) {
      const calendarDays = daysBetween(start, day) + 1;
      return { studyDays, calendarDays, finishDate: day, lastDayMin: Math.round(left) };
    }
    left -= minPerDay;
  }
  return null;
}

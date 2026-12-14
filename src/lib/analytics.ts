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

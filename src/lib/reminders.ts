import { dayKey } from "./stats";

export type ReminderKind = "study" | "review" | "streak";
export type Channel = "push" | "email";

export const KIND_LABELS: Record<ReminderKind, string> = {
  study: "وقت الدراسة",
  review: "المراجعات المستحقة",
  streak: "حماية السلسلة",
};

/** Bit 0 = Sunday ... bit 6 = Saturday. 127 = every day. */
export const ALL_DAYS = 127;
export const hasDay = (mask: number, dow: number) => (mask & (1 << dow)) !== 0;
export const toggleDay = (mask: number, dow: number) => mask ^ (1 << dow);

/** Local wall-clock parts in a time zone. */
export function localParts(now: Date, timeZone: string): { date: string; minutes: number; dow: number } {
  const parts = new Intl.DateTimeFormat("en-US", { timeZone, hour: "2-digit", minute: "2-digit", hourCycle: "h23", weekday: "short" }).formatToParts(now);
  const get = (t: string) => parts.find((p) => p.type === t)!.value;
  const dow = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(get("weekday"));
  return { date: dayKey(now, timeZone), minutes: Number(get("hour")) * 60 + Number(get("minute")), dow };
}

export const toMinutes = (hhmm: string) => {
  const [h, m] = hhmm.split(":").map(Number);
  return h * 60 + m;
};

/**
 * A reminder fires once per local day, from its time up to `graceMin` minutes later
 * (so a scheduler that runs every few minutes, or restarts briefly, still catches it).
 */
export function isDue(
  r: { timeLocal: string; daysMask: number; enabled: boolean },
  now: Date,
  timeZone: string,
  lastSentDate: string | null,
  graceMin = 30,
): boolean {
  if (!r.enabled) return false;
  const p = localParts(now, timeZone);
  if (lastSentDate === p.date || !hasDay(r.daysMask, p.dow)) return false;
  const t = toMinutes(r.timeLocal);
  return p.minutes >= t && p.minutes < t + graceMin;
}

export interface Context {
  goalMin: number;
  todayMin: number;
  reviewsDue: number;
  streak: number;
  activeDayMin: number;
}

/** Message for a reminder, or null when there is nothing worth interrupting for. */
export function buildMessage(kind: ReminderKind, c: Context): { title: string; body: string; url: string } | null {
  switch (kind) {
    case "study": {
      const left = Math.max(0, c.goalMin - Math.floor(c.todayMin));
      if (left === 0) return null;
      return { title: "حان وقت الدراسة", body: `تبقّى ${left} دقيقة لبلوغ هدف اليوم (${c.goalMin} د).`, url: "/today" };
    }
    case "review":
      return c.reviewsDue > 0 ? { title: "مراجعات مستحقة", body: `لديك ${c.reviewsDue} مراجعة تنتظرك اليوم.`, url: "/review" } : null;
    case "streak":
      return c.streak > 0 && c.todayMin < c.activeDayMin
        ? { title: "حافظ على سلسلتك", body: `سلسلتك ${c.streak} يوماً. ${c.activeDayMin} دقائق فقط تحفظها اليوم.`, url: "/today" }
        : null;
  }
}

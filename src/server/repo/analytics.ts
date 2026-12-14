import "server-only";
import { sqlite } from "@/db/client";
import { adherence, cumulativeSeries, estimatePace, weekStart, type Cumulative, type Pace } from "@/lib/analytics";
import { addDays, dayKey } from "@/lib/stats";
import { listVideos } from "./videos";
import { listCentral } from "./browse";
import { getSettings } from "./state";
import { today as todayData } from "./today";

export interface AnalyticsData {
  timeZone: string;
  goalMin: number;
  progress: Cumulative[];
  daily: { date: string; minutes: number }[];
  weekly: { week: string; minutes: number }[];
  byTrack: { track: string; minutes: number }[];
  pace: Pace & { studyPerDay: number };
  bySeries: { id: number; title: string; done: number; indexed: number }[];
  byPeriod: { year: number; done: number; total: number }[];
  reviews: { dueLast30: number; doneLast30: number; adherence: number | null; overdueNow: number };
}

const SKIP = "تخطّي";

export function analytics(timeZone: string, now = new Date()): AnalyticsData {
  const db = sqlite();
  const today = dayKey(now, timeZone);
  const { dailyGoalMin } = getSettings();

  // Completions in the user's time zone, with the content minutes of each finished video.
  const done = db
    .prepare("SELECT u.completed_at c, v.duration_min m FROM user_video_state u JOIN videos v ON v.id=u.video_id WHERE u.completed_at IS NOT NULL")
    .all() as { c: string; m: number | null }[];
  const completions = done.map((r) => ({ date: dayKey(new Date(r.c), timeZone), minutes: r.m ?? 0 }));
  const first = completions.length ? completions.map((c) => c.date).sort()[0] : today;
  const from90 = addDays(today, -89);
  const progress = cumulativeSeries(completions, first > from90 ? first : from90, today);

  const act = db.prepare("SELECT date, seconds FROM daily_activity").all() as { date: string; seconds: number }[];
  const sec = new Map(act.map((r) => [r.date, r.seconds]));
  const daily: AnalyticsData["daily"] = [];
  for (let d = addDays(today, -29); d <= today; d = addDays(d, 1)) daily.push({ date: d, minutes: Math.round((sec.get(d) ?? 0) / 60) });

  const weeks = new Map<string, number>();
  for (let i = 11; i >= 0; i--) weeks.set(weekStart(addDays(today, -7 * i)), 0);
  for (const [d, s] of sec) {
    const w = weekStart(d);
    if (weeks.has(w)) weeks.set(w, weeks.get(w)! + s);
  }
  const weekly = [...weeks].map(([week, s]) => ({ week, minutes: Math.round(s / 60) }));

  const byTrack = (
    db
      .prepare(
        `SELECT COALESCE(t.name,'غير محدد') track, sum(s.seconds) sec
         FROM study_sessions s JOIN videos v ON v.id=s.video_id
         LEFT JOIN user_video_state u ON u.video_id=v.id
         LEFT JOIN tracks t ON t.id=COALESCE(u.track_override, v.track_id)
         GROUP BY track ORDER BY sec DESC`,
      )
      .all() as { track: string; sec: number }[]
  ).map((r) => ({ track: r.track, minutes: Math.round(r.sec / 60) }));

  const open = listVideos({}).filter((v) => v.track !== SKIP && v.status !== "done");
  const remaining = open.reduce((s, v) => s + (v.durationMin ?? 0), 0);
  const pace = estimatePace(completions, remaining, today);
  const last14 = daily.slice(-14).reduce((s, d) => s + d.minutes, 0);

  const from30 = addDays(today, -29);
  const q = db.prepare("SELECT due_at, done_at FROM review_queue").all() as { due_at: string; done_at: string | null }[];
  const inWin = q.filter((r) => {
    const k = dayKey(new Date(r.due_at), timeZone);
    return k >= from30 && k <= today;
  });
  const doneInWin = inWin.filter((r) => r.done_at).length;
  const overdueNow = q.filter((r) => !r.done_at && dayKey(new Date(r.due_at), timeZone) < today).length;

  return {
    timeZone,
    goalMin: dailyGoalMin,
    progress,
    daily,
    weekly,
    byTrack,
    pace: { ...pace, studyPerDay: Math.round(last14 / 14) },
    bySeries: listCentral().filter((s) => s.indexed > 0).map((s) => ({ id: s.id, title: s.title, done: s.done, indexed: s.indexed })),
    byPeriod: todayData(timeZone, now).periods.map((p) => ({ year: p.year, done: p.done, total: p.total })),
    reviews: { dueLast30: inWin.length, doneLast30: doneInWin, adherence: adherence(inWin.length, doneInWin), overdueNow },
  };
}

import "server-only";
import { sqlite } from "@/db/client";
import { adherence, cumulativeSeries, estimatePace, weekStart, type Cumulative, type Pace } from "@/lib/analytics";
import { addDays, dayKey } from "@/lib/stats";
import { listVideos } from "./videos";
import { listCentral } from "./browse";
import { getSettings } from "./state";
import { today as todayData } from "./today";

export interface PlanScopes {
  allMin: number;
  series: { id: number; title: string; min: number }[];
  tracks: { track: string; min: number }[];
}

export interface AnalyticsData {
  timeZone: string;
  today: string;
  plan: PlanScopes;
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

export async function analytics(timeZone: string, now = new Date()): Promise<AnalyticsData> {
  const db = sqlite();
  const today = dayKey(now, timeZone);
  const { dailyGoalMin } = await getSettings();

  // Completions in the user's time zone, with the content minutes of each finished video.
  const done = (await db
    .prepare("SELECT u.completed_at c, v.duration_min m FROM user_video_state u JOIN videos v ON v.id=u.video_id WHERE u.completed_at IS NOT NULL")
    .all()) as { c: string; m: number | null }[];
  const completions = done.map((r) => ({ date: dayKey(new Date(r.c), timeZone), minutes: r.m ?? 0 }));
  const first = completions.length ? completions.map((c) => c.date).sort()[0] : today;
  const from90 = addDays(today, -89);
  const progress = cumulativeSeries(completions, first > from90 ? first : from90, today);

  const act = (await db.prepare("SELECT date, seconds FROM daily_activity").all()) as { date: string; seconds: number }[];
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
    (await db
      .prepare(
        `SELECT COALESCE(t.name,'غير محدد') track, sum(s.seconds) sec
         FROM study_sessions s JOIN videos v ON v.id=s.video_id
         LEFT JOIN user_video_state u ON u.video_id=v.id
         LEFT JOIN tracks t ON t.id=COALESCE(u.track_override, v.track_id)
         GROUP BY track ORDER BY sec DESC`,
      )
      .all()) as { track: string; sec: number }[]
  ).map((r) => ({ track: r.track, minutes: Math.round(r.sec / 60) }));

  const open = (await listVideos({})).filter((v) => v.track !== SKIP && v.status !== "done");
  const remaining = open.reduce((s, v) => s + (v.durationMin ?? 0), 0);
  const left = (v: (typeof open)[number]) => Math.max(0, (v.durationMin ?? 0) - (v.status === "in_progress" ? v.positionSec / 60 : 0));
  const sMap = new Map<number, { id: number; title: string; min: number }>();
  const tMap = new Map<string, number>();
  for (const v of open) {
    const m = left(v);
    if (v.seriesId != null) sMap.set(v.seriesId, { id: v.seriesId, title: v.seriesTitle ?? "", min: (sMap.get(v.seriesId)?.min ?? 0) + m });
    if (v.track) tMap.set(v.track, (tMap.get(v.track) ?? 0) + m);
  }
  const plan: PlanScopes = {
    allMin: Math.round(open.reduce((a, v) => a + left(v), 0)),
    series: [...sMap.values()].filter((x) => x.min > 0).map((x) => ({ ...x, min: Math.round(x.min) })).sort((a, b) => a.title.localeCompare(b.title, "ar")),
    tracks: [...tMap].filter(([, m]) => m > 0).map(([track, m]) => ({ track, min: Math.round(m) })),
  };
  const pace = estimatePace(completions, remaining, today);
  const last14 = daily.slice(-14).reduce((s, d) => s + d.minutes, 0);

  const from30 = addDays(today, -29);
  const q = (await db.prepare("SELECT due_at, done_at FROM review_queue").all()) as { due_at: string; done_at: string | null }[];
  const inWin = q.filter((r) => {
    const k = dayKey(new Date(r.due_at), timeZone);
    return k >= from30 && k <= today;
  });
  const doneInWin = inWin.filter((r) => r.done_at).length;
  const overdueNow = q.filter((r) => !r.done_at && dayKey(new Date(r.due_at), timeZone) < today).length;

  return {
    timeZone,
    today,
    plan,
    goalMin: dailyGoalMin,
    progress,
    daily,
    weekly,
    byTrack,
    pace: { ...pace, studyPerDay: Math.round(last14 / 14) },
    bySeries: (await listCentral()).filter((s) => s.indexed > 0).map((s) => ({ id: s.id, title: s.title, done: s.done, indexed: s.indexed })),
    byPeriod: (await todayData(timeZone, now)).periods.map((p) => ({ year: p.year, done: p.done, total: p.total })),
    reviews: { dueLast30: inWin.length, doneLast30: doneInWin, adherence: adherence(inWin.length, doneInWin), overdueNow },
  };
}

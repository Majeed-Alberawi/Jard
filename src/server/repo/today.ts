import "server-only";
import { sqlite } from "@/db/client";
import { activeDaysFrom, addDays, computeStreaks, dayKey } from "@/lib/stats";
import type { TodayData, VideoRow } from "@/lib/types";
import { lastOpened, listVideos } from "./videos";
import { getSettings } from "./state";

const SKIP_TRACK = "تخطّي";

/**
 * Next suggested video: chronological, skips the "skip" track and finished items.
 * Within the earliest period that still has work, central series come first; then series/episode order.
 */
export function suggestNext(all: VideoRow[]): VideoRow | null {
  const open = all.filter((v) => v.status !== "done" && v.track !== SKIP_TRACK);
  if (!open.length) return null;
  const firstYear = Math.min(...open.map((v) => v.approxYear ?? 9999));
  const inPeriod = open.filter((v) => (v.approxYear ?? 9999) === firstYear);
  return inPeriod.find((v) => v.isCentral) ?? inPeriod[0];
}

export function today(timeZone: string, now = new Date()): TodayData {
  const db = sqlite();
  const { dailyGoalMin, activeDayMin } = getSettings();
  const todayKey = dayKey(now, timeZone);
  const all = listVideos({}); // already chronological
  const counted = all.filter((v) => v.track !== SKIP_TRACK);
  const done = counted.filter((v) => v.status === "done");
  const sum = (a: VideoRow[]) => a.reduce((s, v) => s + (v.durationMin ?? 0), 0);

  const periodMap = new Map<number, { year: number; stage: number; done: number; total: number }>();
  for (const v of counted) {
    if (v.approxYear == null) continue;
    const p = periodMap.get(v.approxYear) ?? { year: v.approxYear, stage: v.stage ?? 0, done: 0, total: 0 };
    p.total++;
    if (v.status === "done") p.done++;
    periodMap.set(v.approxYear, p);
  }

  const act = db.prepare("SELECT date, seconds FROM daily_activity").all() as { date: string; seconds: number }[];
  const from = addDays(todayKey, -7 * 17);
  const bySec = new Map(act.map((r) => [r.date, r.seconds]));
  const heatmap: { date: string; seconds: number }[] = [];
  for (let d = from; d <= todayKey; d = addDays(d, 1)) heatmap.push({ date: d, seconds: bySec.get(d) ?? 0 });

  const reviewsDue = (
    db
      .prepare("SELECT count(*) c FROM user_video_state WHERE needs_review=1 AND (next_review_at IS NULL OR next_review_at <= ?)")
      .get(now.toISOString()) as { c: number }
  ).c;

  return {
    timeZone,
    goalMin: dailyGoalMin,
    activeDayMin,
    todaySec: bySec.get(todayKey) ?? 0,
    progress: { videosDone: done.length, videosTotal: counted.length, minDone: sum(done), minTotal: sum(counted) },
    periods: [...periodMap.values()].sort((a, b) => a.year - b.year),
    streaks: computeStreaks(activeDaysFrom(act, activeDayMin), todayKey),
    heatmap,
    reviewsDue,
    last: lastOpened(),
    next: suggestNext(all),
  };
}

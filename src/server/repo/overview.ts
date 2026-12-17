import "server-only";
import { sqlite } from "@/db/client";

export interface Overview {
  totals: { videos: number; minutes: number; done: number; inProgress: number; central: number; series: number; books: number };
  byTrack: { track: string; videos: number; minutes: number }[];
  byYear: { year: number; videos: number; minutes: number }[];
  stages: { stage: number; fromYear: number; toYear: number; videos: number; minutes: number; central: number; done: number; inProgress: number; image: string | null; imageAlt: string }[];
}

export async function overview(): Promise<Overview> {
  const db = sqlite();
  const one = async <T,>(sql: string) => (await db.prepare(sql).get()) as T;
  const t = await one<{ videos: number; minutes: number; central: number }>(
    "SELECT count(*) videos, coalesce(sum(duration_min),0) minutes, coalesce(sum(is_central),0) central FROM videos",
  );
  const st = await one<{ done: number; inProgress: number }>(
    "SELECT coalesce(sum(status='done'),0) done, coalesce(sum(status='in_progress'),0) inProgress FROM user_video_state",
  );
  return {
    totals: {
      ...t,
      ...st,
      series: (await one<{ c: number }>("SELECT count(*) c FROM series")).c,
      books: (await one<{ c: number }>("SELECT count(*) c FROM books")).c,
    },
    byTrack: (await db.prepare(
      "SELECT t.name track, count(v.id) videos, round(coalesce(sum(v.duration_min),0)) minutes FROM tracks t JOIN videos v ON v.track_id=t.id GROUP BY t.id ORDER BY t.sort_order",
    ).all()) as Overview["byTrack"],
    byYear: (await db.prepare(
      "SELECT approx_year year, count(*) videos, round(sum(duration_min)) minutes FROM videos WHERE approx_year IS NOT NULL GROUP BY approx_year ORDER BY approx_year",
    ).all()) as Overview["byYear"],
    stages: (await db.prepare(
      `SELECT v.stage, min(v.approx_year) fromYear, max(v.approx_year) toYear, count(*) videos, round(sum(v.duration_min)) minutes,
              sum(v.is_central) central, coalesce(sum(u.status='done'),0) done, coalesce(sum(u.status='in_progress'),0) inProgress,
              si.image image, coalesce(si.alt,'') imageAlt
       FROM videos v LEFT JOIN user_video_state u ON u.video_id=v.id LEFT JOIN stage_images si ON si.stage=v.stage WHERE v.stage IS NOT NULL GROUP BY v.stage ORDER BY v.stage`,
    ).all()) as Overview["stages"],
  };
}

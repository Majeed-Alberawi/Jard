import "server-only";
import { sqlite } from "@/db/client";
import { dayKey } from "@/lib/stats";
import type { FilterOptions, VideoDetail, VideoFilters, VideoRow, VideoStatus } from "@/lib/types";

const FROM = `
  SELECT v.id, v.youtube_id, v.title, v.series_id, s.title AS series_title, v.episode_label,
         t.id AS track_id, t.name AS track, v.duration_min, i.name AS importance, i.rank AS importance_rank,
         v.is_central, v.listen_in_gaps, v.approx_year, v.published_at, v.stage, v.note, v.content_type, v.core_idea AS inv_core_idea,
         COALESCE(u.status,'unsorted') AS status, u.importance AS user_importance,
         u.core_idea AS user_core_idea, COALESCE(u.position_sec,0) AS position_sec,
         COALESCE(u.needs_review,0) AS needs_review, u.last_opened_at, u.next_review_at
  FROM videos v
  LEFT JOIN series s ON s.id = v.series_id
  LEFT JOIN user_video_state u ON u.video_id = v.id
  LEFT JOIN tracks t ON t.id = COALESCE(u.track_override, v.track_id)
  LEFT JOIN importance_levels i ON i.id = v.importance_id`;

type Raw = Record<string, unknown>;

function map(r: Raw): VideoRow {
  return {
    id: r.id as number,
    youtubeId: r.youtube_id as string,
    title: r.title as string,
    seriesId: (r.series_id as number) ?? null,
    seriesTitle: (r.series_title as string) ?? null,
    episodeLabel: (r.episode_label as string) ?? null,
    trackId: (r.track_id as number) ?? null,
    track: (r.track as string) ?? null,
    durationMin: (r.duration_min as number) ?? null,
    importance: (r.importance as string) ?? null,
    importanceRank: (r.importance_rank as number) ?? null,
    isCentral: !!r.is_central,
    listenInGaps: !!r.listen_in_gaps,
    approxYear: (r.approx_year as number) ?? null,
    publishedAt: (r.published_at as string) ?? null,
    stage: (r.stage as number) ?? null,
    status: r.status as VideoStatus,
    userImportance: (r.user_importance as number) ?? null,
    coreIdea: ((r.user_core_idea ?? r.inv_core_idea) as string) ?? null,
    positionSec: r.position_sec as number,
    needsReview: !!r.needs_review,
    lastOpenedAt: (r.last_opened_at as string) ?? null,
  };
}

/** Build an FTS5 MATCH expression from free text: every token is a quoted prefix term. */
export function ftsQuery(q: string): string | null {
  const tokens = q.split(/[\s"'*():^-]+/u).filter(Boolean);
  if (!tokens.length) return null;
  return tokens.map((t) => `"${t}"*`).join(" ");
}

export async function listVideos(f: VideoFilters): Promise<VideoRow[]> {
  const where: string[] = [];
  const params: Record<string, unknown> = {};
  const fts = f.q ? ftsQuery(f.q) : null;
  if (fts) {
    where.push("v.id IN (SELECT rowid FROM video_fts WHERE video_fts MATCH @fts)");
    params.fts = fts;
  }
  const add = (clause: string, key?: string, val?: unknown) => {
    where.push(clause);
    if (key) params[key] = val;
  };
  if (f.track) add("t.id = @track", "track", f.track);
  if (f.series) add("v.series_id = @series", "series", f.series);
  if (f.year) add("v.approx_year = @year", "year", f.year);
  if (f.stage) add("v.stage = @stage", "stage", f.stage);
  if (f.status) add("COALESCE(u.status,'unsorted') = @status", "status", f.status);
  if (f.noListen) add("COALESCE(t.name, '') <> 'استماع'");
  if (f.scope) add(`COALESCE(u.status,'unsorted') ${f.scope === "done" ? "=" : "<>"} 'done'`);
  if (f.importance) add("u.importance = @imp", "imp", f.importance);
  if (f.central) add("v.is_central = 1");
  if (f.needsReview) add("COALESCE(u.needs_review,0) = 1");
  if (f.tag) add("v.id IN (SELECT video_id FROM video_tags WHERE tag_id = @tag)", "tag", f.tag);
  if (f.minDur != null) add("v.duration_min >= @minDur", "minDur", f.minDur);
  if (f.maxDur != null) add("v.duration_min <= @maxDur", "maxDur", f.maxDur);

  // Base order: chronological, oldest first; then series episode order; then id.
  const sql = `${FROM} ${where.length ? "WHERE " + where.join(" AND ") : ""}
    ORDER BY v.approx_year ASC, v.series_id ASC, v.episode_label ASC, v.id ASC`;
  return ((await sqlite().prepare(sql).all(params)) as Raw[]).map(map);
}

export async function getVideo(id: number): Promise<VideoDetail | null> {
  const db = sqlite();
  const r = (await db.prepare(`${FROM} WHERE v.id = ?`).get(id)) as Raw | undefined;
  if (!r) return null;
  const tags = (await db
    .prepare("SELECT g.name FROM video_tags vt JOIN tags g ON g.id = vt.tag_id WHERE vt.video_id = ?")
    .all(id)) as { name: string }[];
  // Neighbours in the same chronological ordering used by the library.
  const ids = ((await db
    .prepare("SELECT id FROM videos ORDER BY approx_year ASC, series_id ASC, episode_label ASC, id ASC")
    .all()) as { id: number }[]).map((x) => x.id);
  const idx = ids.indexOf(id);
  const watch = (await db.prepare("SELECT watch_url FROM videos WHERE id = ?").get(id)) as { watch_url: string };
  return {
    ...map(r),
    watchUrl: watch.watch_url,
    note: (r.note as string) ?? null,
    contentType: (r.content_type as string) ?? null,
    tags: tags.map((t) => t.name),
    prevId: idx > 0 ? ids[idx - 1] : null,
    nextReviewAt: (r.next_review_at as string) ?? null,
    nextId: idx >= 0 && idx < ids.length - 1 ? ids[idx + 1] : null,
  };
}

export async function filterOptions(): Promise<FilterOptions> {
  const db = sqlite();
  return {
    tracks: (await db.prepare("SELECT id, name FROM tracks ORDER BY sort_order").all()) as unknown as FilterOptions["tracks"],
    series: (
      (await db
        .prepare(
          "SELECT id, title, is_central FROM series WHERE id IN (SELECT DISTINCT series_id FROM videos WHERE series_id IS NOT NULL) ORDER BY is_central DESC, title",
        )
        .all()) as { id: number; title: string; is_central: number }[]
    ).map((s) => ({ id: s.id, title: s.title, isCentral: !!s.is_central })),
    years: (
      (await db.prepare("SELECT DISTINCT approx_year y FROM videos WHERE approx_year IS NOT NULL ORDER BY y").all()) as { y: number }[]
    ).map((r) => r.y),
    tags: (await db.prepare("SELECT id, name FROM tags ORDER BY name").all()) as unknown as FilterOptions["tags"],
  };
}

/** Save playback position. Upserts user state; first open moves unsorted/assigned to in_progress. */
export async function savePosition(videoId: number, positionSec: number, deltaSec = 0, timeZone = "Europe/Istanbul", now = new Date()): Promise<void> {
  const db = sqlite();
  const delta = Math.max(0, Math.min(600, Math.floor(deltaSec)));
  if (delta > 0) await recordStudy(videoId, delta, timeZone, now);
  await db
    .prepare(
      `INSERT INTO user_video_state(video_id, status, position_sec, last_opened_at)
       VALUES(@id, 'in_progress', @pos, @now)
       ON CONFLICT(video_id) DO UPDATE SET
         position_sec = @pos, last_opened_at = @now,
         status = CASE WHEN status IN ('unsorted','assigned') THEN 'in_progress' ELSE status END`,
    )
    .run({ id: videoId, pos: Math.max(0, positionSec), now: now.toISOString() });
}

export async function lastOpened(): Promise<VideoRow | null> {
  const r = (await sqlite()
    .prepare(`${FROM} WHERE u.last_opened_at IS NOT NULL ORDER BY u.last_opened_at DESC LIMIT 1`)
    .get()) as Raw | undefined;
  return r ? map(r) : null;
}

/** Add watched seconds: extends the open session (same video, touched < 2 min ago) or starts a new one; updates daily_activity. */
async function recordStudy(videoId: number, delta: number, timeZone: string, now: Date) {
  const iso = now.toISOString();
  await sqlite().transaction(async (db) => {
    const open = (await db
      .prepare("SELECT id, ended_at FROM study_sessions WHERE video_id=? ORDER BY id DESC LIMIT 1")
      .get(videoId)) as { id: number; ended_at: string | null } | undefined;
    const fresh = open?.ended_at && now.getTime() - new Date(open.ended_at).getTime() < 120_000;
    if (open && fresh) await db.prepare("UPDATE study_sessions SET seconds=seconds+?, ended_at=? WHERE id=?").run(delta, iso, open.id);
    else await db.prepare("INSERT INTO study_sessions(started_at, ended_at, seconds, video_id, kind) VALUES(?,?,?,?, 'watch')").run(iso, iso, delta, videoId);
    await db.prepare(
      "INSERT INTO daily_activity(date, seconds) VALUES(?,?) ON CONFLICT(date) DO UPDATE SET seconds = seconds + excluded.seconds",
    ).run(dayKey(now, timeZone), delta);
  });
}

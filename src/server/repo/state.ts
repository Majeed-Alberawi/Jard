import "server-only";
import { sqlite, type Db } from "@/db/client";
import { dayKey } from "@/lib/stats";
import { addDaysISO } from "@/lib/review";
import type { Note, VideoStatus } from "@/lib/types";

export interface StatePatch {
  status?: VideoStatus;
  importance?: number | null;
  coreIdea?: string | null;
  trackOverride?: number | null;
  needsReview?: boolean;
  nextReviewAt?: string | null;
}

const COL: Record<keyof StatePatch, string> = {
  status: "status",
  importance: "importance",
  coreIdea: "core_idea",
  trackOverride: "track_override",
  needsReview: "needs_review",
  nextReviewAt: "next_review_at",
};

/** Partial upsert of user state. Moving to `done` stamps completed_at once and counts toward daily items_done. */
export async function patchState(videoId: number, patch: StatePatch, timeZone: string, now = new Date()): Promise<void> {
  await sqlite().transaction(async (db) => {
    await db.prepare("INSERT OR IGNORE INTO user_video_state(video_id) VALUES(?)").run(videoId);
    const sets: string[] = [];
    const params: Record<string, unknown> = { id: videoId };
    for (const k of Object.keys(patch) as (keyof StatePatch)[]) {
      const v = patch[k];
      if (v === undefined) continue;
      sets.push(`${COL[k]} = @${k}`);
      params[k] = typeof v === "boolean" ? (v ? 1 : 0) : v;
    }
    if (patch.status === "done") {
      const row = (await db.prepare("SELECT completed_at FROM user_video_state WHERE video_id=?").get(videoId)) as { completed_at: string | null };
      if (!row.completed_at) {
        sets.push("completed_at = @now");
        params.now = now.toISOString();
        await db.prepare("INSERT INTO daily_activity(date, items_done) VALUES(?,1) ON CONFLICT(date) DO UPDATE SET items_done = items_done + 1").run(dayKey(now, timeZone));
      }
    } else if (patch.status) {
      sets.push("completed_at = NULL");
    }
    if (patch.needsReview === true && patch.status === undefined) sets.push("status = 'to_repeat'");
    if (sets.length) await db.prepare(`UPDATE user_video_state SET ${sets.join(", ")} WHERE video_id=@id`).run(params);
    await syncReviewQueue(db, videoId, patch, now);
  });
}

const mapNote = (r: Record<string, unknown>): Note => ({
  id: r.id as number,
  videoId: r.video_id as number,
  body: r.body as string,
  timestampSec: (r.timestamp_sec as number) ?? null,
  createdAt: r.created_at as string,
});

export const listNotes = async (videoId: number): Promise<Note[]> =>
  ((await sqlite().prepare("SELECT * FROM notes WHERE video_id=? ORDER BY COALESCE(timestamp_sec, 1e9), id").all(videoId)) as Record<string, unknown>[]).map(mapNote);

export async function addNote(videoId: number, body: string, timestampSec: number | null, now = new Date()): Promise<Note> {
  const iso = now.toISOString();
  const r = await sqlite()
    .prepare("INSERT INTO notes(video_id, body, timestamp_sec, created_at, updated_at) VALUES(?,?,?,?,?)")
    .run(videoId, body, timestampSec, iso, iso);
  return mapNote((await sqlite().prepare("SELECT * FROM notes WHERE id=?").get(r.lastInsertRowid)) as Record<string, unknown>);
}

export async function updateNote(id: number, body: string, now = new Date()): Promise<boolean> {
  return (await sqlite().prepare("UPDATE notes SET body=?, updated_at=? WHERE id=?").run(body, now.toISOString(), id)).changes > 0;
}

export const deleteNote = async (id: number): Promise<boolean> => (await sqlite().prepare("DELETE FROM notes WHERE id=?").run(id)).changes > 0;

export async function getSettings(): Promise<{ dailyGoalMin: number; activeDayMin: number }> {
  const rows = (await sqlite().prepare("SELECT key, value FROM settings").all()) as { key: string; value: string }[];
  const m = Object.fromEntries(rows.map((r) => [r.key, r.value]));
  return { dailyGoalMin: Number(m.daily_goal_min ?? 30), activeDayMin: Number(m.active_day_min ?? 5) };
}

export const getRaw = async (key: string): Promise<string | null> =>
  ((await sqlite().prepare("SELECT value FROM settings WHERE key=?").get(key)) as { value: string } | undefined)?.value ?? null;
export const getReminderEmail = () => getRaw("reminder_email");
export const getTimeZoneSetting = () => getRaw("time_zone");

export async function setSettings(p: { dailyGoalMin?: number; activeDayMin?: number; timeZone?: string; reminderEmail?: string | null }) {
  const up = sqlite().prepare("INSERT INTO settings(key,value) VALUES(?,?) ON CONFLICT(key) DO UPDATE SET value=excluded.value");
  if (p.dailyGoalMin != null) await up.run("daily_goal_min", String(p.dailyGoalMin));
  if (p.activeDayMin != null) await up.run("active_day_min", String(p.activeDayMin));
  if (p.timeZone) await up.run("time_zone", p.timeZone);
  if (p.reminderEmail !== undefined) {
    if (p.reminderEmail) await up.run("reminder_email", p.reminderEmail);
    else await sqlite().prepare("DELETE FROM settings WHERE key='reminder_email'").run();
  }
}

/** Keep review_queue in step with the needs-repeat flag and the chosen review date. */
async function syncReviewQueue(db: Db, videoId: number, patch: StatePatch, now: Date) {
  const open = (await db.prepare("SELECT id FROM review_queue WHERE video_id=? AND done_at IS NULL").get(videoId)) as { id: number } | undefined;
  if (patch.needsReview === false) {
    await db.prepare("DELETE FROM review_queue WHERE video_id=? AND done_at IS NULL").run(videoId);
    await db.prepare("UPDATE user_video_state SET next_review_at=NULL WHERE video_id=?").run(videoId);
    return;
  }
  const flagged = patch.needsReview === true || ((await db.prepare("SELECT needs_review n FROM user_video_state WHERE video_id=?").get(videoId)) as { n: number }).n === 1;
  if (!flagged) return;
  if (!open) {
    const due = patch.nextReviewAt ?? addDaysISO(now, 1);
    await db.prepare("INSERT INTO review_queue(video_id, due_at, interval_days) VALUES(?,?,1)").run(videoId, due);
    await db.prepare("UPDATE user_video_state SET next_review_at=? WHERE video_id=?").run(due, videoId);
  } else if (patch.nextReviewAt) {
    await db.prepare("UPDATE review_queue SET due_at=? WHERE id=?").run(patch.nextReviewAt, open.id);
  }
}

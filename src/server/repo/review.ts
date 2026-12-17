import "server-only";
import { sqlite } from "@/db/client";
import { addDaysISO, nextStep } from "@/lib/review";
import { dayKey } from "@/lib/stats";

export interface ReviewItem {
  id: number;
  videoId: number;
  title: string;
  seriesTitle: string | null;
  coreIdea: string | null;
  noteCount: number;
  dueAt: string;
  intervalDays: number;
  reviewCount: number;
}

const SELECT = `
  SELECT q.id, q.video_id, v.title, s.title series_title, u.core_idea, q.due_at, q.interval_days, COALESCE(u.review_count,0) review_count,
         (SELECT count(*) FROM notes n WHERE n.video_id = q.video_id) note_count
  FROM review_queue q
  JOIN videos v ON v.id = q.video_id
  LEFT JOIN series s ON s.id = v.series_id
  LEFT JOIN user_video_state u ON u.video_id = q.video_id
  WHERE q.done_at IS NULL`;

const map = (r: Record<string, unknown>): ReviewItem => ({
  id: r.id as number,
  videoId: r.video_id as number,
  title: r.title as string,
  seriesTitle: (r.series_title as string) ?? null,
  coreIdea: (r.core_idea as string) ?? null,
  noteCount: r.note_count as number,
  dueAt: r.due_at as string,
  intervalDays: r.interval_days as number,
  reviewCount: r.review_count as number,
});

/** Everything due by the end of today in the user's time zone (overdue included), oldest first. */
export async function listReviews(timeZone: string, now = new Date()) {
  const today = dayKey(now, timeZone);
  const all = ((await sqlite().prepare(`${SELECT} ORDER BY q.due_at`).all()) as Record<string, unknown>[]).map(map);
  const due = all.filter((r) => dayKey(new Date(r.dueAt), timeZone) <= today);
  const upcoming = all.filter((r) => dayKey(new Date(r.dueAt), timeZone) > today);
  return { due, upcoming };
}

export const dueCount = async (timeZone: string, now = new Date()) => (await listReviews(timeZone, now)).due.length;

/** Record a review. Remembered climbs the 1/7/30/90 ladder; forgotten restarts at 1 day. */
export async function completeReview(id: number, remembered: boolean, now = new Date()): Promise<boolean> {
  return sqlite().transaction(async (db) => {
    const q = (await db.prepare("SELECT video_id, interval_days FROM review_queue WHERE id=? AND done_at IS NULL").get(id)) as
      | { video_id: number; interval_days: number }
      | undefined;
    if (!q) return false;
    await db.prepare("UPDATE review_queue SET done_at=? WHERE id=?").run(now.toISOString(), id);
    await db.prepare("INSERT OR IGNORE INTO user_video_state(video_id) VALUES(?)").run(q.video_id);
    const { days } = nextStep(q.interval_days, remembered);
    if (days === null) {
      await db.prepare("UPDATE user_video_state SET review_count=review_count+1, needs_review=0, next_review_at=NULL, status='done' WHERE video_id=?").run(q.video_id);
    } else {
      const due = addDaysISO(now, days);
      await db.prepare("INSERT INTO review_queue(video_id, due_at, interval_days) VALUES(?,?,?)").run(q.video_id, due, days);
      await db.prepare("UPDATE user_video_state SET review_count=review_count+1, needs_review=1, next_review_at=? WHERE video_id=?").run(due, q.video_id);
    }
    return true;
  });
}

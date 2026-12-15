import "server-only";
import { sqlite } from "@/db/client";
import type { Backup } from "@/lib/transfer-schema";
import { toCsv } from "@/lib/csv";

const TABLES = [
  "user_video_state",
  "notes",
  "study_sessions",
  "daily_activity",
  "review_queue",
  "book_progress",
  "period_summaries",
  "reminders",
  "settings",
  "saved_views",
] as const;

/** Databases seeded before saved views existed get the table on first use. */
export function ensureSavedViews() {
  sqlite().exec(
    "CREATE TABLE IF NOT EXISTS saved_views(id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT NOT NULL, query TEXT NOT NULL, created_at TEXT NOT NULL)",
  );
}

export function exportAll(now = new Date()): Backup {
  ensureSavedViews();
  const db = sqlite();
  const t = Object.fromEntries(TABLES.map((n) => [n, db.prepare(`SELECT * FROM ${n}`).all()])) as Record<
    string,
    Record<string, unknown>[]
  >;
  // Per-day "already sent" markers are runtime state, not user data.
  t.settings = t.settings.filter((s) => !String(s.key).startsWith("reminder_sent_"));
  return { app: "jard", version: 1, exportedAt: now.toISOString(), tables: t } as unknown as Backup;
}

/** Replace all user data with the backup, atomically. Rows pointing at videos/books that do not exist are dropped. */
export function importAll(b: Backup): Record<string, number> {
  ensureSavedViews();
  const db = sqlite();
  const counts: Record<string, number> = {};
  const videos = new Set((db.prepare("SELECT id FROM videos").all() as { id: number }[]).map((r) => r.id));
  const books = new Set((db.prepare("SELECT id FROM books").all() as { id: number }[]).map((r) => r.id));
  const insert = (table: string, rows: Record<string, unknown>[]) => {
    counts[table] = 0;
    if (!rows.length) return;
    const cols = Object.keys(rows[0]);
    const st = db.prepare(`INSERT INTO ${table}(${cols.join(",")}) VALUES(${cols.map((c) => "@" + c).join(",")})`);
    for (const r of rows) {
      st.run(r);
      counts[table]++;
    }
  };
  db.transaction(() => {
    for (const n of [...TABLES].reverse()) {
      if (n === "settings") db.prepare("DELETE FROM settings WHERE key NOT LIKE 'reminder_sent_%'").run();
      else db.prepare(`DELETE FROM ${n}`).run();
    }
    const T = b.tables;
    insert("user_video_state", T.user_video_state.filter((r) => videos.has(r.video_id)));
    insert(
      "notes",
      T.notes.filter((r) => (r.video_id == null || videos.has(r.video_id)) && (r.book_id == null || books.has(r.book_id))),
    );
    insert("study_sessions", T.study_sessions.filter((r) => r.video_id == null || videos.has(r.video_id)));
    insert("daily_activity", T.daily_activity);
    insert("review_queue", T.review_queue.filter((r) => videos.has(r.video_id)));
    insert("book_progress", T.book_progress.filter((r) => books.has(r.book_id)));
    insert("period_summaries", T.period_summaries);
    insert("reminders", T.reminders);
    insert("settings", T.settings);
    insert("saved_views", T.saved_views);
  })();
  return counts;
}

export function videosCsv(): string {
  const rows = sqlite()
    .prepare(
      `SELECT v.id, v.title, s.title series, v.episode_label episode, t.name track, v.duration_min, v.approx_year year,
              COALESCE(u.status,'unsorted') status, u.importance, u.core_idea, COALESCE(u.position_sec,0) position_sec,
              u.completed_at, COALESCE(u.needs_review,0) needs_review, u.next_review_at, COALESCE(u.review_count,0) review_count,
              v.watch_url url
       FROM videos v LEFT JOIN series s ON s.id=v.series_id
       LEFT JOIN user_video_state u ON u.video_id=v.id
       LEFT JOIN tracks t ON t.id=COALESCE(u.track_override, v.track_id)
       ORDER BY v.approx_year, v.series_id, v.episode_label, v.id`,
    )
    .all() as Record<string, unknown>[];
  return toCsv(rows, [
    { key: "id", header: "id" },
    { key: "title", header: "العنوان" },
    { key: "series", header: "السلسلة" },
    { key: "episode", header: "الحلقة" },
    { key: "track", header: "المسار" },
    { key: "duration_min", header: "المدة (د)" },
    { key: "year", header: "السنة" },
    { key: "status", header: "الحالة" },
    { key: "importance", header: "الأهمية" },
    { key: "core_idea", header: "الفكرة المحركة" },
    { key: "position_sec", header: "الموضع (ث)" },
    { key: "completed_at", header: "تاريخ الإنهاء" },
    { key: "needs_review", header: "للتكرار" },
    { key: "next_review_at", header: "موعد المراجعة" },
    { key: "review_count", header: "عدد المراجعات" },
    { key: "url", header: "الرابط" },
  ]);
}

export function notesCsv(): string {
  const rows = sqlite()
    .prepare(
      `SELECT n.id, COALESCE(v.title, b.title) item, CASE WHEN n.video_id IS NOT NULL THEN 'فيديو' ELSE 'كتاب' END kind,
              n.timestamp_sec, n.body, n.created_at
       FROM notes n LEFT JOIN videos v ON v.id=n.video_id LEFT JOIN books b ON b.id=n.book_id ORDER BY n.id`,
    )
    .all() as Record<string, unknown>[];
  return toCsv(rows, [
    { key: "id", header: "id" },
    { key: "kind", header: "النوع" },
    { key: "item", header: "العنصر" },
    { key: "timestamp_sec", header: "اللحظة (ث)" },
    { key: "body", header: "الملاحظة" },
    { key: "created_at", header: "التاريخ" },
  ]);
}

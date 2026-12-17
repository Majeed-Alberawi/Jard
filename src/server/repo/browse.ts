import "server-only";
import { sqlite } from "@/db/client";
import type { BookItem, Note, SeriesCard, SeriesDetail, VideoRow } from "@/lib/types";
import { listVideos } from "./videos";

/** First number in an episode label ("ج12", "04", "الحلقة 7"); labels without a number sort last. */
export function episodeKey(label: string | null): number {
  const m = label?.match(/\d+/);
  return m ? Number(m[0]) : Number.MAX_SAFE_INTEGER;
}

export function teachingOrder(rows: VideoRow[]): VideoRow[] {
  return [...rows].sort((a, b) => episodeKey(a.episodeLabel) - episodeKey(b.episodeLabel) || a.id - b.id);
}

type R = Record<string, unknown>;

async function seriesBooks(seriesId: number) {
  return (await sqlite()
    .prepare("SELECT b.id, b.title FROM book_series bs JOIN books b ON b.id=bs.book_id WHERE bs.series_id=? ORDER BY b.read_order, b.id")
    .all(seriesId)) as { id: number; title: string }[];
}

export async function listCentral(): Promise<SeriesCard[]> {
  // Suggested starting order: foundational categories first (category id), then the channel's own order.
  const rows = (await sqlite()
    .prepare(
      `SELECT s.id, s.title, s.video_count, s.note, s.playlist_id, c.name category, t.name track
       FROM series s LEFT JOIN categories c ON c.id=s.category_id LEFT JOIN tracks t ON t.id=s.primary_track_id
       WHERE s.is_central=1 ORDER BY s.category_id, s.id`,
    )
    .all()) as R[];
  const vids = await listVideos({});
  return Promise.all(rows.map(async (r, i) => {
    const eps = vids.filter((v) => v.seriesId === r.id);
    return {
      id: r.id as number,
      title: r.title as string,
      category: (r.category as string) ?? null,
      track: (r.track as string) ?? null,
      playlistUrl: r.playlist_id ? `https://www.youtube.com/playlist?list=${r.playlist_id}` : null,
      totalVideos: (r.video_count as number) ?? null,
      indexed: eps.length,
      done: eps.filter((v) => v.status === "done").length,
      order: i + 1,
      note: (r.note as string) ?? null,
      books: await seriesBooks(r.id as number),
    };
  }));
}

export async function getSeries(id: number): Promise<SeriesDetail | null> {
  const card = (await listCentral()).find((s) => s.id === id);
  if (card) return { ...card, episodes: teachingOrder(await listVideos({ series: id })) };
  // Non-central series are still viewable.
  const r = (await sqlite().prepare("SELECT id, title, video_count, note, playlist_id FROM series WHERE id=?").get(id)) as R | undefined;
  if (!r) return null;
  const eps = teachingOrder(await listVideos({ series: id }));
  return {
    id, title: r.title as string, category: null, track: null, order: 0, note: (r.note as string) ?? null,
    playlistUrl: r.playlist_id ? `https://www.youtube.com/playlist?list=${r.playlist_id}` : null,
    totalVideos: (r.video_count as number) ?? null, indexed: eps.length, done: eps.filter((v) => v.status === "done").length,
    books: await seriesBooks(id), episodes: eps,
  };
}

const FOCUS = "تركيز";
const SKIP = "تخطّي";

import { importanceScore } from "@/features/listening/score";
export { importanceScore };

/** "Listen in gaps": listening-track or gap-flagged videos, unfinished, not promoted to focus, not skipped. */
/** done=false: lessons still to hear (importance order). done=true: finished ones, most recently heard first. */
export async function listListening(maxMin?: number, done = false): Promise<VideoRow[]> {
  const rows = (await listVideos({})).filter(
    (v) => (v.track === "استماع" || v.listenInGaps) && v.track !== FOCUS && v.track !== SKIP && (done ? v.status === "done" : v.status !== "done"),
  );
  if (done) return rows.sort((a, b) => (b.lastOpenedAt ?? "").localeCompare(a.lastOpenedAt ?? "") || b.id - a.id);
  const fit = maxMin ? rows.filter((v) => (v.durationMin ?? 0) <= maxMin) : rows;
  return fit.sort((a, b) => importanceScore(b) - importanceScore(a) || (a.durationMin ?? 0) - (b.durationMin ?? 0));
}

export async function listBooks(): Promise<BookItem[]> {
  const rows = (await sqlite()
    .prepare(
      `SELECT b.*, COALESCE(p.pages_read,0) pages_read, p.total_pages, COALESCE(p.status,'unsorted') pstatus
       FROM books b LEFT JOIN book_progress p ON p.book_id=b.id
       ORDER BY CASE b.group_name WHEN 'المنهج الإصلاحي' THEN 0 WHEN 'تعزيز اليقين' THEN 1 ELSE 2 END, b.group_name, COALESCE(b.read_order, 999), b.id`,
    )
    .all()) as R[];
  const links = (await sqlite()
    .prepare("SELECT bs.book_id, s.id, s.title FROM book_series bs JOIN series s ON s.id=bs.series_id")
    .all()) as { book_id: number; id: number; title: string }[];
  return rows.map((r) => ({
    id: r.id as number,
    group: (r.group_name as string) ?? null,
    readOrder: (r.read_order as number) ?? null,
    title: r.title as string,
    howToRead: (r.how_to_read as string) ?? null,
    note: (r.note as string) ?? null,
    series: links.filter((l) => l.book_id === r.id).map((l) => ({ id: l.id, title: l.title })),
    pagesRead: r.pages_read as number,
    totalPages: (r.total_pages as number) ?? null,
    status: r.pstatus as string,
  }));
}

export async function setBookProgress(bookId: number, p: { pagesRead?: number; totalPages?: number | null; status?: string }) {
  await sqlite().transaction(async (db) => {
    await db.prepare("INSERT OR IGNORE INTO book_progress(book_id) VALUES(?)").run(bookId);
    if (p.pagesRead !== undefined) await db.prepare("UPDATE book_progress SET pages_read=? WHERE book_id=?").run(p.pagesRead, bookId);
    if (p.totalPages !== undefined) await db.prepare("UPDATE book_progress SET total_pages=? WHERE book_id=?").run(p.totalPages, bookId);
    const row = (await db.prepare("SELECT pages_read, total_pages FROM book_progress WHERE book_id=?").get(bookId)) as { pages_read: number; total_pages: number | null };
    const status = p.status ?? (row.total_pages && row.pages_read >= row.total_pages ? "done" : row.pages_read > 0 ? "in_progress" : "unsorted");
    await db.prepare("UPDATE book_progress SET status=? WHERE book_id=?").run(status, bookId);
  });
}

const mapNote = (r: R): Note => ({
  id: r.id as number, videoId: (r.book_id as number), body: r.body as string,
  timestampSec: (r.timestamp_sec as number) ?? null, createdAt: r.created_at as string,
});

export const listBookNotes = async (bookId: number): Promise<Note[]> =>
  ((await sqlite().prepare("SELECT * FROM notes WHERE book_id=? ORDER BY id").all(bookId)) as R[]).map(mapNote);

export async function addBookNote(bookId: number, body: string, now = new Date()): Promise<Note> {
  const iso = now.toISOString();
  const r = await sqlite().prepare("INSERT INTO notes(book_id, body, created_at, updated_at) VALUES(?,?,?,?)").run(bookId, body, iso, iso);
  return mapNote((await sqlite().prepare("SELECT * FROM notes WHERE id=?").get(r.lastInsertRowid)) as R);
}

export const bookExists = async (id: number) => !!(await sqlite().prepare("SELECT 1 FROM books WHERE id=?").get(id));

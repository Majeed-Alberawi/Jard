import { z } from "zod";

const iso = z.string().max(40);
const int = z.number().int();

/** Backup file: user tables only (inventory is read-only; push subscriptions are device-specific and excluded). */
export const backupSchema = z.object({
  app: z.literal("jard"),
  version: z.literal(1),
  exportedAt: iso,
  tables: z.object({
    user_video_state: z
      .array(
        z.object({
          video_id: int,
          status: z.enum(["unsorted", "assigned", "in_progress", "done", "to_repeat"]),
          importance: int.min(1).max(5).nullable(),
          track_override: int.nullable(),
          core_idea: z.string().max(2000).nullable(),
          position_sec: z.number().min(0),
          completed_at: iso.nullable(),
          last_opened_at: iso.nullable(),
          needs_review: int.min(0).max(1),
          next_review_at: iso.nullable(),
          review_count: int.min(0),
        }),
      )
      .max(100_000),
    notes: z
      .array(
        z.object({
          id: int,
          video_id: int.nullable(),
          book_id: int.nullable(),
          body: z.string().max(10_000),
          timestamp_sec: z.number().nullable(),
          created_at: iso,
          updated_at: iso,
        }),
      )
      .max(200_000),
    study_sessions: z
      .array(
        z.object({
          id: int,
          started_at: iso,
          ended_at: iso.nullable(),
          seconds: int.min(0),
          video_id: int.nullable(),
          kind: z.string().max(40),
        }),
      )
      .max(500_000),
    daily_activity: z
      .array(z.object({ date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/), seconds: int.min(0), items_done: int.min(0) }))
      .max(50_000),
    review_queue: z
      .array(z.object({ id: int, video_id: int, due_at: iso, interval_days: int.min(1), done_at: iso.nullable() }))
      .max(200_000),
    book_progress: z
      .array(z.object({ book_id: int, pages_read: int.min(0), total_pages: int.min(1).nullable(), status: z.string().max(40) }))
      .max(10_000),
    period_summaries: z.array(z.object({ approx_year: int, stage: int, body: z.string().max(10_000) })).max(1_000),
    reminders: z
      .array(
        z.object({
          id: int,
          kind: z.enum(["study", "review", "streak"]),
          time_local: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/),
          days_mask: int.min(1).max(127),
          channel: z.enum(["push", "email"]),
          enabled: int.min(0).max(1),
        }),
      )
      .max(1_000),
    settings: z.array(z.object({ key: z.string().max(100), value: z.string().max(1000) })).max(1_000),
    saved_views: z
      .array(z.object({ id: int, name: z.string().max(100), query: z.string().max(2000), created_at: iso }))
      .max(1_000),
  }),
});
export type Backup = z.infer<typeof backupSchema>;

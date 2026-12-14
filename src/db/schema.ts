import { sqliteTable, integer, text, real } from "drizzle-orm/sqlite-core";

/** Typed mirror of src/db/user-schema.sql (user tables only; inventory tables are read-only raw SQL). */
export const userVideoState = sqliteTable("user_video_state", {
  videoId: integer("video_id").primaryKey(),
  status: text("status", {
    enum: ["unsorted", "assigned", "in_progress", "done", "to_repeat"],
  })
    .notNull()
    .default("unsorted"),
  importance: integer("importance"),
  trackOverride: integer("track_override"),
  coreIdea: text("core_idea"),
  positionSec: real("position_sec").notNull().default(0),
  completedAt: text("completed_at"),
  lastOpenedAt: text("last_opened_at"),
  needsReview: integer("needs_review").notNull().default(0),
  nextReviewAt: text("next_review_at"),
  reviewCount: integer("review_count").notNull().default(0),
});

export const notes = sqliteTable("notes", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  videoId: integer("video_id"),
  bookId: integer("book_id"),
  body: text("body").notNull(),
  timestampSec: real("timestamp_sec"),
  createdAt: text("created_at").notNull(),
  updatedAt: text("updated_at").notNull(),
});

export const studySessions = sqliteTable("study_sessions", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  startedAt: text("started_at").notNull(),
  endedAt: text("ended_at"),
  seconds: integer("seconds").notNull().default(0),
  videoId: integer("video_id"),
  kind: text("kind").notNull().default("watch"),
});

export const dailyActivity = sqliteTable("daily_activity", {
  date: text("date").primaryKey(),
  seconds: integer("seconds").notNull().default(0),
  itemsDone: integer("items_done").notNull().default(0),
});

export const reviewQueue = sqliteTable("review_queue", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  videoId: integer("video_id").notNull(),
  dueAt: text("due_at").notNull(),
  intervalDays: integer("interval_days").notNull(),
  doneAt: text("done_at"),
});

export const bookProgress = sqliteTable("book_progress", {
  bookId: integer("book_id").primaryKey(),
  pagesRead: integer("pages_read").notNull().default(0),
  totalPages: integer("total_pages"),
  status: text("status").notNull().default("unsorted"),
});

export const periodSummaries = sqliteTable("period_summaries", {
  approxYear: integer("approx_year").notNull(),
  stage: integer("stage").notNull(),
  body: text("body").notNull().default(""),
});

export const reminders = sqliteTable("reminders", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  kind: text("kind").notNull(),
  timeLocal: text("time_local").notNull(),
  daysMask: integer("days_mask").notNull().default(127),
  channel: text("channel").notNull().default("push"),
  enabled: integer("enabled").notNull().default(1),
});

export const pushSubscriptions = sqliteTable("push_subscriptions", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  endpoint: text("endpoint").notNull().unique(),
  p256dh: text("p256dh").notNull(),
  auth: text("auth").notNull(),
  createdAt: text("created_at").notNull(),
});

export const settings = sqliteTable("settings", {
  key: text("key").primaryKey(),
  value: text("value").notNull(),
});

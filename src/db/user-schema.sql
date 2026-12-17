-- User tables. Added on top of the read-only inventory tables. Idempotent.
-- Statuses (user_video_state.status): unsorted | assigned | in_progress | done | to_repeat

CREATE TABLE IF NOT EXISTS user_video_state(
  video_id INTEGER PRIMARY KEY REFERENCES videos(id),
  status TEXT NOT NULL DEFAULT 'unsorted'
    CHECK(status IN ('unsorted','assigned','in_progress','done','to_repeat')),
  importance INTEGER CHECK(importance BETWEEN 1 AND 5),
  track_override INTEGER REFERENCES tracks(id),
  core_idea TEXT,
  position_sec REAL NOT NULL DEFAULT 0,
  completed_at TEXT,
  last_opened_at TEXT,
  needs_review INTEGER NOT NULL DEFAULT 0,
  next_review_at TEXT,
  review_count INTEGER NOT NULL DEFAULT 0
);
CREATE INDEX IF NOT EXISTS ix_uvs_status ON user_video_state(status);
CREATE INDEX IF NOT EXISTS ix_uvs_opened ON user_video_state(last_opened_at);

CREATE TABLE IF NOT EXISTS notes(
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  video_id INTEGER REFERENCES videos(id),
  book_id INTEGER REFERENCES books(id),
  body TEXT NOT NULL,
  timestamp_sec REAL,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS ix_notes_video ON notes(video_id);

CREATE TABLE IF NOT EXISTS study_sessions(
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  started_at TEXT NOT NULL,
  ended_at TEXT,
  seconds INTEGER NOT NULL DEFAULT 0,
  video_id INTEGER REFERENCES videos(id),
  kind TEXT NOT NULL DEFAULT 'watch'
);
CREATE INDEX IF NOT EXISTS ix_sessions_started ON study_sessions(started_at);

CREATE TABLE IF NOT EXISTS daily_activity(
  date TEXT PRIMARY KEY,           -- YYYY-MM-DD in the user's time zone
  seconds INTEGER NOT NULL DEFAULT 0,
  items_done INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS review_queue(
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  video_id INTEGER NOT NULL REFERENCES videos(id),
  due_at TEXT NOT NULL,
  interval_days INTEGER NOT NULL,  -- 1, 7, 30, 90
  done_at TEXT
);
CREATE INDEX IF NOT EXISTS ix_review_due ON review_queue(due_at) WHERE done_at IS NULL;

CREATE TABLE IF NOT EXISTS book_progress(
  book_id INTEGER PRIMARY KEY REFERENCES books(id),
  pages_read INTEGER NOT NULL DEFAULT 0,
  total_pages INTEGER,
  status TEXT NOT NULL DEFAULT 'unsorted'
);

CREATE TABLE IF NOT EXISTS period_summaries(
  approx_year INTEGER NOT NULL,
  stage INTEGER NOT NULL,
  body TEXT NOT NULL DEFAULT '',
  PRIMARY KEY(approx_year, stage)
);

CREATE TABLE IF NOT EXISTS reminders(
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  kind TEXT NOT NULL,
  time_local TEXT NOT NULL,        -- HH:mm in user time zone
  days_mask INTEGER NOT NULL DEFAULT 127,
  channel TEXT NOT NULL DEFAULT 'push',
  enabled INTEGER NOT NULL DEFAULT 1
);

CREATE TABLE IF NOT EXISTS push_subscriptions(
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  endpoint TEXT UNIQUE NOT NULL,
  p256dh TEXT NOT NULL,
  auth TEXT NOT NULL,
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS settings(
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS saved_views(
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  query TEXT NOT NULL,
  created_at TEXT NOT NULL
);

-- Cover image per stage (المرحلة), shown on the landing cards. Files live in public/stages/.
-- Managed with: npm run stage-image -- <stage> <file>   (survives npm run sync)
CREATE TABLE IF NOT EXISTS stage_images(
  stage INTEGER PRIMARY KEY,
  image TEXT NOT NULL,             -- public URL path, e.g. /stages/stage-1.jpg
  alt TEXT NOT NULL DEFAULT '',
  updated_at TEXT NOT NULL
);

-- قاعدة بيانات جرد قنوات اليوتيوب (SQLite؛ متوافقة في الغالب مع PostgreSQL بعد تعديل أنواع بسيطة)
CREATE TABLE channels(
  id INTEGER PRIMARY KEY, handle TEXT UNIQUE NOT NULL, name TEXT NOT NULL, url TEXT, topic TEXT,
  total_videos_approx INTEGER, notes TEXT);
CREATE TABLE categories(id INTEGER PRIMARY KEY, name TEXT UNIQUE NOT NULL);           -- فئة السلسلة
CREATE TABLE tracks(id INTEGER PRIMARY KEY, name TEXT UNIQUE NOT NULL, effort_factor REAL NOT NULL, sort_order INTEGER); -- المسارات
CREATE TABLE importance_levels(id INTEGER PRIMARY KEY, name TEXT UNIQUE NOT NULL, rank INTEGER NOT NULL);
CREATE TABLE statuses(id INTEGER PRIMARY KEY, name TEXT UNIQUE NOT NULL, sort_order INTEGER);
CREATE TABLE tags(id INTEGER PRIMARY KEY, name TEXT UNIQUE NOT NULL);
CREATE TABLE series(
  id INTEGER PRIMARY KEY, channel_id INTEGER NOT NULL REFERENCES channels(id),
  title TEXT NOT NULL, playlist_id TEXT, video_count INTEGER,
  category_id INTEGER REFERENCES categories(id),
  owner_rating TEXT CHECK(owner_rating IN ('مركزية','مهمة') OR owner_rating IS NULL), -- تصنيف صاحب القناة
  is_central INTEGER NOT NULL DEFAULT 0,
  track_raw TEXT, primary_track_id INTEGER REFERENCES tracks(id), note TEXT,
  status_id INTEGER NOT NULL DEFAULT 1 REFERENCES statuses(id),
  playlist_url TEXT GENERATED ALWAYS AS (CASE WHEN playlist_id IS NULL THEN NULL ELSE 'https://www.youtube.com/playlist?list='||playlist_id END) VIRTUAL);
CREATE TABLE series_tracks(series_id INTEGER REFERENCES series(id), track_id INTEGER REFERENCES tracks(id), position INTEGER, PRIMARY KEY(series_id,track_id));
CREATE TABLE series_tags(series_id INTEGER REFERENCES series(id), tag_id INTEGER REFERENCES tags(id), PRIMARY KEY(series_id,tag_id));
CREATE TABLE videos(
  id INTEGER PRIMARY KEY, channel_id INTEGER NOT NULL REFERENCES channels(id),
  youtube_id TEXT UNIQUE NOT NULL, title TEXT NOT NULL,
  series_id INTEGER REFERENCES series(id), episode_label TEXT,
  content_type TEXT, track_id INTEGER REFERENCES tracks(id),
  duration_min REAL, importance_id INTEGER REFERENCES importance_levels(id),
  owner_rating TEXT, is_central INTEGER NOT NULL DEFAULT 0,
  listen_in_gaps INTEGER NOT NULL DEFAULT 0, language TEXT DEFAULT 'ar',
  years_ago INTEGER, approx_year INTEGER, stage INTEGER,
  status_id INTEGER NOT NULL DEFAULT 1 REFERENCES statuses(id),
  core_idea TEXT,               -- الفكرة المحركة (تُملأ عند المعالجة)
  note TEXT,
  watch_url TEXT GENERATED ALWAYS AS ('https://www.youtube.com/watch?v='||youtube_id) VIRTUAL);
CREATE TABLE video_tags(video_id INTEGER REFERENCES videos(id), tag_id INTEGER REFERENCES tags(id), PRIMARY KEY(video_id,tag_id));
CREATE TABLE books(id INTEGER PRIMARY KEY, channel_id INTEGER REFERENCES channels(id), group_name TEXT, read_order INTEGER, title TEXT NOT NULL, how_to_read TEXT, note TEXT);
CREATE TABLE book_series(book_id INTEGER REFERENCES books(id), series_id INTEGER REFERENCES series(id), PRIMARY KEY(book_id,series_id));
CREATE INDEX ix_videos_series ON videos(series_id);
CREATE INDEX ix_videos_track ON videos(track_id);
CREATE INDEX ix_videos_year ON videos(approx_year);
CREATE INDEX ix_videos_flags ON videos(is_central,listen_in_gaps);
CREATE INDEX ix_series_cat ON series(category_id);
CREATE VIRTUAL TABLE video_fts USING fts5(title,note,tokenize='unicode61 remove_diacritics 2');
CREATE VIRTUAL TABLE series_fts USING fts5(title,note,tokenize='unicode61 remove_diacritics 2');
CREATE VIEW v_videos AS
 SELECT v.id,v.youtube_id,v.watch_url,v.title,v.series_id,s.title AS series_title,v.episode_label,v.content_type,
        t.name AS track,v.duration_min,round(v.duration_min*t.effort_factor,1) AS effort_min,i.name AS importance,v.owner_rating,v.is_central,v.listen_in_gaps,
        v.language,v.years_ago,v.approx_year,v.stage,st.name AS status,v.core_idea,v.note
 FROM videos v LEFT JOIN series s ON s.id=v.series_id LEFT JOIN tracks t ON t.id=v.track_id
 LEFT JOIN importance_levels i ON i.id=v.importance_id LEFT JOIN statuses st ON st.id=v.status_id;
CREATE VIEW v_series AS
 SELECT s.id,s.title,s.playlist_url,s.video_count,c.name AS category,s.owner_rating,s.is_central,s.track_raw,
        t.name AS primary_track,s.note,st.name AS status,
        (SELECT count(*) FROM videos v WHERE v.series_id=s.id) AS indexed_videos
 FROM series s LEFT JOIN categories c ON c.id=s.category_id LEFT JOIN tracks t ON t.id=s.primary_track_id LEFT JOIN statuses st ON st.id=s.status_id;
CREATE VIEW v_track_stats AS
 SELECT t.name AS track,count(v.id) AS videos,round(sum(v.duration_min),1) AS total_min,round(sum(v.duration_min*t.effort_factor),1) AS effort_min
 FROM tracks t LEFT JOIN videos v ON v.track_id=t.id GROUP BY t.id ORDER BY t.sort_order;
CREATE VIEW v_year_stats AS
 SELECT v.approx_year,v.stage,count(*) AS videos,round(sum(v.duration_min),1) AS total_min,round(sum(v.duration_min*t.effort_factor),1) AS effort_min,
        sum(v.is_central) AS central_videos,sum(v.listen_in_gaps) AS gap_listening
 FROM videos v JOIN tracks t ON t.id=v.track_id GROUP BY v.approx_year,v.stage ORDER BY v.approx_year;

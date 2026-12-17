/**
 * Seed: build data/jard.db from the read-only inventory + add user tables.
 *   npm run seed                 copy channel_inventory.db (default)
 *   npm run seed -- --json       build from schema.sql + data.json instead
 *   npm run seed -- --reset      overwrite an existing data/jard.db (DESTROYS user data; backs up first)
 *   To ship catalogue edits without losing progress use: npm run sync / sync:apply
 * The inventory tables are never altered; user tables are created alongside.
 */
import Database from "better-sqlite3";
import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const target = process.env.JARD_DB ?? path.join(root, "data", "jard.db");
const args = new Set(process.argv.slice(2));

fs.mkdirSync(path.dirname(target), { recursive: true });

if (fs.existsSync(target)) {
  if (!args.has("--reset")) {
    console.log(`Exists: ${target}. Applying user tables only (use --reset to rebuild).`);
  } else {
    const bdir = path.join(path.dirname(target), "backups");
    fs.mkdirSync(bdir, { recursive: true });
    const b = new Database(target);
    b.prepare("VACUUM INTO ?").run(path.join(bdir, `pre-reset-${Date.now()}.db`));
    b.close();
    for (const s of ["", "-wal", "-shm"]) fs.rmSync(target + s, { force: true });
  }
}

if (!fs.existsSync(target)) {
  if (args.has("--json")) {
    const db = new Database(target);
    db.exec(fs.readFileSync(path.join(root, "schema.sql"), "utf8"));
    type Rows = Record<string, unknown>[];
    const data = JSON.parse(fs.readFileSync(path.join(root, "data.json"), "utf8")) as Record<string, Rows>;
    db.pragma("foreign_keys = OFF");
    const idBy = (rows: Rows, key = "name") => new Map(rows.map((r) => [r[key] as string, r.id as number]));
    const cat = idBy(data.categories), trk = idBy(data.tracks), imp = idBy(data.importance_levels), sts = idBy(data.statuses);
    const insert = (table: string, rows: Rows) => {
      if (!rows.length) return;
      const cols = Object.keys(rows[0]);
      const st = db.prepare(`insert into ${table}(${cols.join(",")}) values(${cols.map((c) => "@" + c).join(",")})`);
      for (const r of rows) st.run(r);
    };
    const pick = (r: Record<string, unknown>, keys: string[]) => Object.fromEntries(keys.map((k) => [k, r[k] ?? null]));
    db.transaction(() => {
      for (const t of ["channels", "categories", "tracks", "importance_levels", "statuses", "tags", "series_tracks", "series_tags", "video_tags", "books", "book_series"])
        insert(t, data[t]);
      insert("series", data.series.map((r) => ({
        ...pick(r, ["id", "title", "video_count", "owner_rating", "is_central", "track_raw", "note"]),
        channel_id: data.channels[0].id,
        playlist_id: typeof r.playlist_url === "string" ? r.playlist_url.split("list=")[1] ?? null : null,
        category_id: cat.get(r.category as string) ?? null,
        primary_track_id: trk.get(r.primary_track as string) ?? null,
        status_id: sts.get(r.status as string) ?? 1,
      })));
      insert("videos", data.videos.map((r) => ({
        ...pick(r, ["id", "youtube_id", "title", "series_id", "episode_label", "content_type", "duration_min", "owner_rating", "is_central", "listen_in_gaps", "language", "years_ago", "approx_year", "stage", "core_idea", "note"]),
        channel_id: data.channels[0].id,
        track_id: trk.get(r.track as string) ?? null,
        importance_id: imp.get(r.importance as string) ?? null,
        status_id: sts.get(r.status as string) ?? 1,
      })));
      db.exec(`insert into video_fts(rowid,title,note) select id,title,coalesce(note,'') from videos;
               insert into series_fts(rowid,title,note) select id,title,coalesce(note,'') from series;`);
    })();
    db.close();
    console.log("Built from schema.sql + data.json");
  } else {
    const src = path.join(root, "channel_inventory.db");
    if (!fs.existsSync(src)) throw new Error("channel_inventory.db not found; try --json");
    fs.copyFileSync(src, target);
    console.log("Copied channel_inventory.db");
  }
}

const db = new Database(target);
db.pragma("journal_mode = WAL");
db.exec(fs.readFileSync(path.join(root, "src", "db", "user-schema.sql"), "utf8"));
const n = db.prepare("select count(*) c from videos").get() as { c: number };
console.log(`OK ${target} (${n.c} videos)`);
db.close();

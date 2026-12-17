/**
 * Non-destructive inventory sync.
 *
 * channel_inventory.db is the read-only catalogue (videos, series, ...). data/jard.db holds the same
 * catalogue plus the user's tables (progress, notes, sessions, ...). To ship catalogue edits or new
 * videos we UPSERT catalogue rows into jard.db by stable key. We never DROP, DELETE or REPLACE a
 * catalogue row, and never touch a user table, so progress survives.
 *
 * Safety rules:
 *  - videos match on youtube_id, series on id (+ playlist_id must agree when both set). If an id is
 *    already used locally by a different video/series the whole sync aborts (user rows point at ids).
 *  - rows that exist locally but vanished from the inventory are kept and reported.
 *  - user tables' row counts must be identical before/after, else the transaction is rolled back.
 *  - apply mode takes a backup first.
 */
import Database from "better-sqlite3";
import fs from "node:fs";
import path from "node:path";

/** Parent tables first (FK order). `key` = natural key used to detect conflicts. */
const ENTITY_TABLES = ["channels", "categories", "tracks", "importance_levels", "statuses", "tags", "series", "videos", "books"] as const;
/** Pure link tables: only ever INSERT OR IGNORE. */
const LINK_TABLES: Record<string, string[]> = {
  series_tracks: ["series_id", "track_id"],
  series_tags: ["series_id", "tag_id"],
  video_tags: ["video_id", "tag_id"],
  book_series: ["book_id", "series_id"],
};
export const USER_TABLES = [
  "user_video_state", "notes", "study_sessions", "daily_activity", "review_queue",
  "book_progress", "period_summaries", "reminders", "push_subscriptions", "settings", "saved_views",
] as const;

export interface TableReport { added: number; updated: number; unchanged: number; orphaned: number }
export interface SyncReport {
  applied: boolean;
  backup: string | null;
  tables: Record<string, TableReport>;
  links: Record<string, { added: number }>;
  orphanedVideos: string[]; // youtube_ids present locally, missing from inventory
  addedColumns: string[];
}

export class SyncConflictError extends Error {}

type Row = Record<string, unknown>;

function columns(db: Database.Database, schema: string, table: string): string[] {
  // table_xinfo hidden: 0 = normal, 2/3 = generated (can't be written)
  return (db.prepare(`PRAGMA ${schema}.table_xinfo(${table})`).all() as { name: string; hidden: number }[])
    .filter((c) => c.hidden === 0)
    .map((c) => c.name);
}

function userCounts(db: Database.Database): Record<string, number> {
  const out: Record<string, number> = {};
  for (const t of USER_TABLES) {
    const exists = db.prepare("select 1 from sqlite_master where type='table' and name=?").get(t);
    out[t] = exists ? (db.prepare(`select count(*) c from ${t}`).get() as { c: number }).c : 0;
  }
  return out;
}

export function backupDb(db: Database.Database, target: string): Promise<string> {
  const dir = path.join(path.dirname(target), "backups");
  fs.mkdirSync(dir, { recursive: true });
  const file = path.join(dir, `jard-${new Date().toISOString().replace(/[:.]/g, "-")}.db`);
  return db.backup(file).then(() => file);
}

export async function syncInventory(targetPath: string, inventoryPath: string, opts: { apply: boolean }): Promise<SyncReport> {
  if (!fs.existsSync(targetPath)) throw new Error(`Target DB missing: ${targetPath} (run npm run seed first)`);
  if (!fs.existsSync(inventoryPath)) throw new Error(`Inventory missing: ${inventoryPath}`);

  const db = new Database(targetPath);
  db.pragma("journal_mode = WAL");
  db.pragma("foreign_keys = ON");
  const report: SyncReport = { applied: false, backup: null, tables: {}, links: {}, orphanedVideos: [], addedColumns: [] };

  try {
    db.prepare("ATTACH DATABASE ? AS inv").run(path.resolve(inventoryPath));
    if (opts.apply) report.backup = await backupDb(db, targetPath);

    const before = userCounts(db);

    const run = db.transaction(() => {
      // ---- conflict guards ----
      const vConflict = db.prepare(
        `select i.id, i.youtube_id as inv_yt, l.youtube_id as loc_yt from inv.videos i join main.videos l on l.id=i.id
         where l.youtube_id<>i.youtube_id limit 5`).all();
      if (vConflict.length) throw new SyncConflictError(`video id reused with different youtube_id: ${JSON.stringify(vConflict)}`);
      const sConflict = db.prepare(
        `select i.id, i.playlist_id as inv_pl, l.playlist_id as loc_pl from inv.series i join main.series l on l.id=i.id
         where i.playlist_id is not null and l.playlist_id is not null and i.playlist_id<>l.playlist_id limit 5`).all();
      if (sConflict.length) throw new SyncConflictError(`series id reused with different playlist: ${JSON.stringify(sConflict)}`);

      // ---- additive schema: columns the new inventory has and the local catalogue lacks (e.g. published_at) ----
      for (const t of ENTITY_TABLES) {
        const have = new Set(columns(db, "main", t));
        const infos = db.prepare(`PRAGMA inv.table_xinfo(${t})`).all() as { name: string; type: string; notnull: number; dflt_value: string | null; pk: number; hidden: number }[];
        for (const c of infos) {
          if (c.hidden !== 0 || have.has(c.name) || c.pk) continue;
          if (!/^\w+$/.test(c.name) || !/^[\w ()]*$/.test(c.type)) throw new SyncConflictError(`unsafe column ${t}.${c.name}`);
          const def = c.dflt_value != null ? ` DEFAULT ${c.dflt_value}` : "";
          if (c.notnull && c.dflt_value == null) throw new SyncConflictError(`cannot add NOT NULL column without default: ${t}.${c.name}`);
          db.exec(`ALTER TABLE main.${t} ADD COLUMN ${c.name} ${c.type}${c.notnull ? " NOT NULL" : ""}${def}`);
          report.addedColumns.push(`${t}.${c.name}`);
        }
      }

      // ---- entity upserts ----
      for (const t of ENTITY_TABLES) {
        const cols = columns(db, "inv", t);
        const local = new Set(columns(db, "main", t));
        const use = cols.filter((c) => local.has(c));
        const rep: TableReport = { added: 0, updated: 0, unchanged: 0, orphaned: 0 };
        const existing = new Map<number, Row>(
          (db.prepare(`select ${use.join(",")} from main.${t}`).all() as Row[]).map((r) => [r.id as number, r]));
        const incoming = db.prepare(`select ${use.join(",")} from inv.${t}`).all() as Row[];
        const sets = use.filter((c) => c !== "id").map((c) => `${c}=excluded.${c}`).join(",");
        const up = db.prepare(
          `insert into main.${t}(${use.join(",")}) values(${use.map((c) => "@" + c).join(",")})
           on conflict(id) do update set ${sets}`);
        const seen = new Set<number>();
        for (const r of incoming) {
          seen.add(r.id as number);
          const old = existing.get(r.id as number);
          if (!old) { up.run(r); rep.added++; }
          else if (use.some((c) => old[c] !== r[c])) { up.run(r); rep.updated++; }
          else rep.unchanged++;
        }
        rep.orphaned = [...existing.keys()].filter((id) => !seen.has(id)).length;
        report.tables[t] = rep;
      }

      // ---- link tables: additive only ----
      for (const [t, cols] of Object.entries(LINK_TABLES)) {
        const ex = (db.prepare(`select count(*) c from main.${t}`).get() as { c: number }).c;
        db.prepare(`insert or ignore into main.${t}(${cols.join(",")}) select ${cols.join(",")} from inv.${t}`).run();
        const now = (db.prepare(`select count(*) c from main.${t}`).get() as { c: number }).c;
        report.links[t] = { added: now - ex };
      }

      // ---- derived search indexes (not user data) ----
      db.exec(`delete from video_fts; delete from series_fts;
        insert into video_fts(rowid,title,note) select id,title,coalesce(note,'') from videos;
        insert into series_fts(rowid,title,note) select id,title,coalesce(note,'') from series;`);

      report.orphanedVideos = (db.prepare(
        "select youtube_id from main.videos where youtube_id not in (select youtube_id from inv.videos)").all() as { youtube_id: string }[])
        .map((r) => r.youtube_id);

      // ---- invariants ----
      const fk = db.prepare("PRAGMA foreign_key_check").all();
      if (fk.length) throw new SyncConflictError(`foreign key violations after sync: ${JSON.stringify(fk.slice(0, 3))}`);
      const after = userCounts(db);
      for (const t of USER_TABLES) {
        if (after[t] !== before[t]) throw new SyncConflictError(`user table ${t} changed (${before[t]} -> ${after[t]})`);
      }
      if (!opts.apply) throw new DryRun();
    });

    try {
      run();
      report.applied = true;
    } catch (e) {
      if (!(e instanceof DryRun)) throw e;
    }
    return report;
  } finally {
    db.close();
  }
}

class DryRun extends Error {}

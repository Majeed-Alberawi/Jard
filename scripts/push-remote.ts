/**
 * Upload the local SQLite database (data/jard.db, or JARD_DB) to Turso.
 *   npm run push:remote               first-time copy of everything; refuses if the remote already has user data
 *   npm run push:remote -- --force    wipe the remote and copy everything again (DESTROYS remote progress)
 *   npm run push:remote -- --catalog  update only catalogue tables (videos, series, ...); user data on the remote is kept
 * Reads TURSO_URL and TURSO_TOKEN from .env.local or the environment.
 */
import Database from "better-sqlite3";
import { createClient, type InStatement, type InValue } from "@libsql/client";
import fs from "node:fs";
import path from "node:path";

for (const line of fs.existsSync(".env.local") ? fs.readFileSync(".env.local", "utf8").split("\n") : []) {
  const m = line.match(/^([A-Z_]+)=(.*)$/);
  if (m && !process.env[m[1]]) process.env[m[1]] = m[2].replace(/^["']|["']$/g, "");
}

const url = process.env.TURSO_URL;
if (!url || !process.env.TURSO_TOKEN) throw new Error("Set TURSO_URL and TURSO_TOKEN in .env.local");
const args = new Set(process.argv.slice(2));
const catalog = args.has("--catalog");
const force = args.has("--force");

const src = new Database(process.env.JARD_DB ?? path.join(process.cwd(), "data", "jard.db"), { readonly: true });
const remote = createClient({ url, authToken: process.env.TURSO_TOKEN });

/** Tables owned by the user, never touched by --catalog. */
const USER_TABLES = new Set([
  "user_video_state", "notes", "study_sessions", "daily_activity", "review_queue", "book_progress",
  "period_summaries", "reminders", "settings", "saved_views", "push_subscriptions",
]);
const FTS = ["video_fts", "series_fts"];
const isShadow = (n: string) => FTS.some((f) => n.startsWith(f + "_"));

type Obj = { type: string; name: string; sql: string | null };
const objs = (src.prepare("SELECT type, name, sql FROM sqlite_master WHERE name NOT LIKE 'sqlite_%' AND sql IS NOT NULL").all() as Obj[]).filter(
  (o) => !isShadow(o.name),
);
const tables = objs.filter((o) => o.type === "table" && !FTS.includes(o.name)).map((o) => o.name);

/** Parents before children so inserts satisfy foreign keys. */
function topo(names: string[]): string[] {
  const deps = new Map(
    names.map((n) => [n, (src.prepare(`PRAGMA foreign_key_list(${n})`).all() as { table: string }[]).map((f) => f.table).filter((t) => t !== n && names.includes(t))]),
  );
  const out: string[] = [];
  const seen = new Set<string>();
  const visit = (n: string) => {
    if (seen.has(n)) return;
    seen.add(n);
    deps.get(n)!.forEach(visit);
    out.push(n);
  };
  names.forEach(visit);
  return out;
}

/** Writable columns only: generated columns (hidden = 2 or 3) are computed by the database. */
const cols = (t: string) =>
  (src.prepare(`PRAGMA table_xinfo(${t})`).all() as { name: string; hidden: number }[]).filter((c) => c.hidden === 0).map((c) => c.name);
const rowsOf = (t: string) => src.prepare(`SELECT ${cols(t).join(",")} FROM ${t}`).all() as Record<string, unknown>[];

const cell = (v: unknown): InValue => (Buffer.isBuffer(v) ? new Uint8Array(v) : (v as InValue));

async function batched(stmts: InStatement[], size = 100) {
  for (let i = 0; i < stmts.length; i += size) await remote.batch(stmts.slice(i, i + size), "write");
}

async function insertRows(table: string, verb: string) {
  const rows = rowsOf(table);
  if (!rows.length) return 0;
  const names = cols(table);
  const sql = `${verb} INTO ${table}(${names.join(",")}) VALUES(${names.map(() => "?").join(",")})`;
  await batched(rows.map((r) => ({ sql, args: names.map((c) => cell(r[c])) })));
  return rows.length;
}

async function rebuildFts() {
  await remote.batch(
    [
      "DELETE FROM video_fts",
      "DELETE FROM series_fts",
      "INSERT INTO video_fts(rowid,title,note) SELECT id,title,coalesce(note,'') FROM videos",
      "INSERT INTO series_fts(rowid,title,note) SELECT id,title,coalesce(note,'') FROM series",
    ],
    "write",
  );
}

async function main() {
  const existing = (await remote.execute("SELECT type, name FROM sqlite_master WHERE name NOT LIKE 'sqlite_%' AND name NOT LIKE '%\\_fts\\_%' ESCAPE '\\'")).rows.map((r) => ({
    type: String(r[0]),
    name: String(r[1]),
  }));
  const has = (n: string) => existing.some((e) => e.name === n);

  if (catalog) {
    if (!has("videos")) throw new Error("Remote has no schema yet. Run without --catalog first.");
    const cat = topo(tables.filter((t) => !USER_TABLES.has(t)));
    for (const t of cat) {
      // REPLACE deletes then inserts; defer FK checks to commit so user rows pointing at the id survive.
      const rows = rowsOf(t);
      if (!rows.length) continue;
      const names = cols(t);
      const sql = `INSERT OR REPLACE INTO ${t}(${names.join(",")}) VALUES(${names.map(() => "?").join(",")})`;
      for (let i = 0; i < rows.length; i += 100) {
        await remote.batch(
          [{ sql: "PRAGMA defer_foreign_keys = ON", args: [] }, ...rows.slice(i, i + 100).map((r) => ({ sql, args: names.map((c) => cell(r[c])) }))],
          "write",
        );
      }
      console.log(`  ${t}: ${rows.length}`);
    }
    await rebuildFts();
    console.log("Catalogue updated. User data untouched.");
    return;
  }

  if (has("user_video_state")) {
    const n = Number((await remote.execute("SELECT count(*) FROM user_video_state")).rows[0][0]);
    if (n > 0 && !force) throw new Error(`Remote already has ${n} progress rows. Use --catalog to update the catalogue, or --force to wipe it.`);
  }

  // Wipe: views, then tables children-first.
  for (const e of existing.filter((x) => x.type === "view")) await remote.execute(`DROP VIEW IF EXISTS ${e.name}`);
  for (const f of FTS) await remote.execute(`DROP TABLE IF EXISTS ${f}`);
  const old = existing.filter((x) => x.type === "table" && !FTS.includes(x.name)).map((x) => x.name);
  for (const t of [...topo(old.filter((n) => tables.includes(n)))].reverse()) await remote.execute(`DROP TABLE IF EXISTS ${t}`);
  for (const t of old.filter((n) => !tables.includes(n))) await remote.execute(`DROP TABLE IF EXISTS ${t}`);

  const ordered = topo(tables);
  for (const t of ordered) await remote.execute(objs.find((o) => o.type === "table" && o.name === t)!.sql!);
  for (const f of FTS) await remote.execute(objs.find((o) => o.name === f)!.sql!);
  for (const o of objs.filter((x) => x.type === "index")) await remote.execute(o.sql!);
  for (const o of objs.filter((x) => x.type === "view")) await remote.execute(o.sql!);
  for (const o of objs.filter((x) => x.type === "trigger")) await remote.execute(o.sql!);

  for (const t of ordered) console.log(`  ${t}: ${await insertRows(t, "INSERT")}`);
  await rebuildFts();
  console.log("Done. Remote database is ready.");
}

main()
  .catch((e) => {
    console.error(String(e instanceof Error ? e.message : e));
    process.exitCode = 1;
  })
  .finally(() => {
    src.close();
    remote.close();
  });

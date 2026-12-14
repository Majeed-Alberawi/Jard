import "server-only";
import Database from "better-sqlite3";
import { drizzle } from "drizzle-orm/better-sqlite3";
import fs from "node:fs";
import path from "node:path";
import * as schema from "./schema";

export const DB_PATH = process.env.JARD_DB ?? path.join(process.cwd(), "data", "jard.db");

type G = typeof globalThis & { __jardSqlite?: Database.Database };

function open(): Database.Database {
  if (!fs.existsSync(/*turbopackIgnore: true*/ DB_PATH)) {
    throw new Error(`Database not found at ${DB_PATH}. Run: npm run seed`);
  }
  const db = new Database(/*turbopackIgnore: true*/ DB_PATH);
  db.pragma("journal_mode = WAL");
  db.pragma("foreign_keys = ON");
  return db;
}

/** Raw handle (read queries, FTS5). Cached across HMR reloads. */
export function sqlite(): Database.Database {
  const g = globalThis as G;
  return (g.__jardSqlite ??= open());
}

/** Drizzle handle for user tables. */
export function orm() {
  return drizzle(sqlite(), { schema });
}

import "server-only";
import { createClient, type Client, type InValue, type Transaction } from "@libsql/client";
import fs from "node:fs";
import path from "node:path";

/**
 * Remote: Turso (TURSO_URL + TURSO_TOKEN), used in production builds or when JARD_REMOTE=1.
 * Local dev/tests: a SQLite file (JARD_DB, default data/jard.db) so `npm run dev` never touches production data.
 * Serverless hosts (Vercel) have no persistent disk, so production must use Turso.
 */
export const DB_PATH = process.env.JARD_DB ?? path.join(process.cwd(), "data", "jard.db");
const useRemote = process.env.NODE_ENV === "production" || process.env.JARD_REMOTE === "1";
const REMOTE = useRemote && process.env.TURSO_URL && !process.env.JARD_DB ? process.env.TURSO_URL : null;

type Row = Record<string, unknown>;
type Args = InValue[] | Record<string, InValue>;
type Exec = Pick<Client | Transaction, "execute">;

const norm = (v: unknown): InValue => (v === undefined ? null : typeof v === "boolean" ? (v ? 1 : 0) : (v as InValue));

/** better-sqlite3 style call args: `(a, b)` positional or `({name: v})` named. */
function toArgs(a: unknown[]): Args {
  if (a.length === 1 && a[0] !== null && typeof a[0] === "object" && !Array.isArray(a[0]) && !(a[0] instanceof ArrayBuffer)) {
    return Object.fromEntries(Object.entries(a[0] as Row).map(([k, v]) => [k, norm(v)]));
  }
  return a.map(norm);
}

export class Statement {
  constructor(
    private readonly ex: Exec,
    private readonly sql: string,
  ) {}

  private async rows(a: unknown[]): Promise<{ rows: Row[]; changes: number; lastId: number }> {
    const rs = await this.ex.execute({ sql: this.sql, args: toArgs(a) });
    const rows = rs.rows.map((r) => Object.fromEntries(rs.columns.map((c, i) => [c, r[i]])) as Row);
    return { rows, changes: rs.rowsAffected, lastId: Number(rs.lastInsertRowid ?? 0) };
  }

  async all(...a: unknown[]): Promise<Row[]> {
    return (await this.rows(a)).rows;
  }

  async get(...a: unknown[]): Promise<Row | undefined> {
    return (await this.rows(a)).rows[0];
  }

  async run(...a: unknown[]): Promise<{ changes: number; lastInsertRowid: number }> {
    const r = await this.rows(a);
    return { changes: r.changes, lastInsertRowid: r.lastId };
  }
}

export class Db {
  constructor(
    private readonly ex: Exec,
    private readonly client: Client,
  ) {}

  prepare(sql: string): Statement {
    return new Statement(this.ex, sql);
  }

  /** Run several `;`-separated statements (DDL). */
  async exec(sql: string): Promise<void> {
    await this.client.executeMultiple(sql);
  }

  /** Atomic read/write block. Roll back if `fn` throws. Use the `Db` it receives, not the outer one. */
  async transaction<T>(fn: (db: Db) => Promise<T>): Promise<T> {
    const tx = await this.client.transaction("write");
    try {
      const out = await fn(new Db(tx, this.client));
      await tx.commit();
      return out;
    } catch (e) {
      await tx.rollback().catch(() => {});
      throw e;
    } finally {
      tx.close();
    }
  }
}

type G = typeof globalThis & { __jardDb?: Db };

function open(): Db {
  if (process.env.NODE_ENV === "production" && !process.env.JARD_DB) {
    if (!process.env.TURSO_URL) throw new Error("TURSO_URL is not set in this environment (Vercel: Settings > Environment Variables, tick Production, then redeploy)");
    if (!process.env.TURSO_TOKEN) throw new Error("TURSO_TOKEN is not set in this environment");
  }
  let url = REMOTE;
  if (!url) {
    if (!fs.existsSync(/*turbopackIgnore: true*/ DB_PATH)) {
      throw new Error(`Database not found at ${DB_PATH}. Run: npm run seed (or set TURSO_URL and TURSO_TOKEN)`);
    }
    url = `file:${DB_PATH}`;
  }
  const client = createClient({ url, authToken: REMOTE ? process.env.TURSO_TOKEN : undefined });
  return new Db(client, client);
}

/** Cached across HMR reloads and warm serverless invocations. */
export function sqlite(): Db {
  const g = globalThis as G;
  return (g.__jardDb ??= open());
}

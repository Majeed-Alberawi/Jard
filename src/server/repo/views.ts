import "server-only";
import { sqlite } from "@/db/client";
import { ensureSavedViews } from "./transfer";

export interface SavedView {
  id: number;
  name: string;
  query: string;
  createdAt: string;
}

export async function listViews(): Promise<SavedView[]> {
  await ensureSavedViews();
  return ((await sqlite().prepare("SELECT * FROM saved_views ORDER BY id").all()) as Record<string, unknown>[]).map((r) => ({
    id: r.id as number,
    name: r.name as string,
    query: r.query as string,
    createdAt: r.created_at as string,
  }));
}

export async function createView(name: string, query: string, now = new Date()): Promise<SavedView> {
  await ensureSavedViews();
  const r = await sqlite()
    .prepare("INSERT INTO saved_views(name, query, created_at) VALUES(?,?,?)")
    .run(name, query, now.toISOString());
  return { id: Number(r.lastInsertRowid), name, query, createdAt: now.toISOString() };
}

export async function deleteView(id: number): Promise<boolean> {
  await ensureSavedViews();
  return (await sqlite().prepare("DELETE FROM saved_views WHERE id=?").run(id)).changes > 0;
}

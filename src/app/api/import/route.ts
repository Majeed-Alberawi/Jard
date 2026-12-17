import { NextResponse } from "next/server";
import { getCurrentUser } from "@/server/user";
import { isSameOriginJson } from "@/server/same-origin";
import { backupSchema } from "@/lib/transfer-schema";
import { exportAll, importAll } from "@/server/repo/transfer";

export const dynamic = "force-dynamic";
const MAX = 25 * 1024 * 1024;

/** Replaces ALL user data with the backup. Nothing is touched when validation fails. */
export async function POST(req: Request) {
  if (!isSameOriginJson(req)) return NextResponse.json({ error: "forbidden" }, { status: 403 });
  await getCurrentUser();
  if (Number(req.headers.get("content-length") ?? 0) > MAX) return NextResponse.json({ error: "too_large" }, { status: 413 });
  const text = await req.text();
  if (text.length > MAX) return NextResponse.json({ error: "too_large" }, { status: 413 });
  let json: unknown;
  try {
    json = JSON.parse(text);
  } catch {
    return NextResponse.json({ error: "bad_json" }, { status: 400 });
  }
  const p = backupSchema.safeParse(json);
  if (!p.success) {
    const detail = p.error.issues.slice(0, 3).map((i) => `${i.path.join(".")}: ${i.message}`);
    return NextResponse.json({ error: "invalid_backup", detail }, { status: 400 });
  }
  const previous = (await exportAll()); // returned so the client can offer an undo download
  const counts = (await importAll(p.data));
  return NextResponse.json({ ok: true, counts, previous });
}

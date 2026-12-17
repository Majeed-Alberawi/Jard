import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/server/user";
import { exportAll, notesCsv, videosCsv } from "@/server/repo/transfer";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  await getCurrentUser();
  const kind = req.nextUrl.searchParams.get("kind") ?? "json";
  const stamp = new Date().toISOString().slice(0, 10);
  const send = (body: string, type: string, name: string) =>
    new NextResponse(body, {
      headers: {
        "Content-Type": type,
        "Content-Disposition": `attachment; filename="${name}"`,
        "Cache-Control": "no-store",
      },
    });
  if (kind === "json") return send(JSON.stringify((await exportAll()), null, 1), "application/json; charset=utf-8", `jard-backup-${stamp}.json`);
  if (kind === "videos") return send((await videosCsv()), "text/csv; charset=utf-8", `jard-videos-${stamp}.csv`);
  if (kind === "notes") return send((await notesCsv()), "text/csv; charset=utf-8", `jard-notes-${stamp}.csv`);
  return NextResponse.json({ error: "bad_request" }, { status: 400 });
}

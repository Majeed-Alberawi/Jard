import { NextResponse } from "next/server";
import { positionSchema } from "@/lib/api";
import { getCurrentUser } from "@/server/user";
import { isSameOriginJson } from "@/server/same-origin";
import { getVideo, savePosition } from "@/server/repo/videos";

export const dynamic = "force-dynamic";

// POST (not PUT) so navigator.sendBeacon can flush on tab close.
export async function POST(req: Request, ctx: { params: Promise<{ id: string }> }) {
  if (!isSameOriginJson(req)) return NextResponse.json({ error: "forbidden" }, { status: 403 });
  const user = await getCurrentUser();
  const id = Number((await ctx.params).id);
  const body = positionSchema.safeParse(await req.json().catch(() => null));
  if (!Number.isInteger(id) || !body.success) return NextResponse.json({ error: "bad_request" }, { status: 400 });
  if (!(await getVideo(id))) return NextResponse.json({ error: "not_found" }, { status: 404 });
  (await savePosition(id, body.data.positionSec, body.data.deltaSec ?? 0, user.timeZone));
  return NextResponse.json({ ok: true });
}

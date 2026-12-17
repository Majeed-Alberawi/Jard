import { NextResponse } from "next/server";
import { getCurrentUser } from "@/server/user";
import { isSameOriginJson } from "@/server/same-origin";
import { statePatchSchema } from "@/lib/api-schemas";
import { patchState } from "@/server/repo/state";
import { getVideo } from "@/server/repo/videos";

export const dynamic = "force-dynamic";

export async function PATCH(req: Request, ctx: { params: Promise<{ id: string }> }) {
  if (!isSameOriginJson(req)) return NextResponse.json({ error: "forbidden" }, { status: 403 });
  const user = await getCurrentUser();
  const id = Number((await ctx.params).id);
  const body = statePatchSchema.safeParse(await req.json().catch(() => null));
  if (!Number.isInteger(id) || !body.success) return NextResponse.json({ error: "bad_request" }, { status: 400 });
  if (!(await getVideo(id))) return NextResponse.json({ error: "not_found" }, { status: 404 });
  (await patchState(id, body.data, user.timeZone));
  return NextResponse.json((await getVideo(id)));
}

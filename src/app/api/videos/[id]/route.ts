import { NextResponse } from "next/server";
import { getVideo } from "@/server/repo/videos";

export const dynamic = "force-dynamic";

export async function GET(_: Request, ctx: { params: Promise<{ id: string }> }) {
  const id = Number((await ctx.params).id);
  const v = Number.isInteger(id) ? (await getVideo(id)) : null;
  return v ? NextResponse.json(v) : NextResponse.json({ error: "not_found" }, { status: 404 });
}

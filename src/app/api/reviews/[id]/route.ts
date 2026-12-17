import { NextResponse } from "next/server";
import { z } from "zod";
import { getCurrentUser } from "@/server/user";
import { isSameOriginJson } from "@/server/same-origin";
import { completeReview } from "@/server/repo/review";

export const dynamic = "force-dynamic";
const schema = z.object({ remembered: z.boolean() });

export async function POST(req: Request, ctx: { params: Promise<{ id: string }> }) {
  if (!isSameOriginJson(req)) return NextResponse.json({ error: "forbidden" }, { status: 403 });
  await getCurrentUser();
  const id = Number((await ctx.params).id);
  const p = schema.safeParse(await req.json().catch(() => null));
  if (!Number.isInteger(id) || !p.success) return NextResponse.json({ error: "bad_request" }, { status: 400 });
  return (await completeReview(id, p.data.remembered)) ? NextResponse.json({ ok: true }) : NextResponse.json({ error: "not_found" }, { status: 404 });
}

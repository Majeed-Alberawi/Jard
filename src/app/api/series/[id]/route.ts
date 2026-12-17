import { NextResponse } from "next/server";
import { getCurrentUser } from "@/server/user";
import { getSeries } from "@/server/repo/browse";

export const dynamic = "force-dynamic";

export async function GET(_: Request, ctx: { params: Promise<{ id: string }> }) {
  await getCurrentUser();
  const id = Number((await ctx.params).id);
  const s = Number.isInteger(id) ? (await getSeries(id)) : null;
  return s ? NextResponse.json(s) : NextResponse.json({ error: "not_found" }, { status: 404 });
}

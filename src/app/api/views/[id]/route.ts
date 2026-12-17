import { NextResponse } from "next/server";
import { getCurrentUser } from "@/server/user";
import { deleteView } from "@/server/repo/views";

export const dynamic = "force-dynamic";

export async function DELETE(req: Request, ctx: { params: Promise<{ id: string }> }) {
  const site = req.headers.get("sec-fetch-site");
  if (site && site !== "same-origin" && site !== "none") return NextResponse.json({ error: "forbidden" }, { status: 403 });
  await getCurrentUser();
  const id = Number((await ctx.params).id);
  return Number.isInteger(id) && (await deleteView(id))
    ? NextResponse.json({ ok: true })
    : NextResponse.json({ error: "not_found" }, { status: 404 });
}

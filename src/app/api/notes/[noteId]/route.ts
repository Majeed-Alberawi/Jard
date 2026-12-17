import { NextResponse } from "next/server";
import { getCurrentUser } from "@/server/user";
import { isSameOriginJson } from "@/server/same-origin";
import { z } from "zod";
import { deleteNote, updateNote } from "@/server/repo/state";

export const dynamic = "force-dynamic";
const body = z.object({ body: z.string().trim().min(1).max(5000) });

export async function PATCH(req: Request, ctx: { params: Promise<{ noteId: string }> }) {
  if (!isSameOriginJson(req)) return NextResponse.json({ error: "forbidden" }, { status: 403 });
  await getCurrentUser();
  const id = Number((await ctx.params).noteId);
  const p = body.safeParse(await req.json().catch(() => null));
  if (!Number.isInteger(id) || !p.success) return NextResponse.json({ error: "bad_request" }, { status: 400 });
  return (await updateNote(id, p.data.body)) ? NextResponse.json({ ok: true }) : NextResponse.json({ error: "not_found" }, { status: 404 });
}

export async function DELETE(req: Request, ctx: { params: Promise<{ noteId: string }> }) {
  // DELETE has no body, so require same-origin via fetch metadata / Origin only.
  const site = req.headers.get("sec-fetch-site");
  if (site && site !== "same-origin" && site !== "none") return NextResponse.json({ error: "forbidden" }, { status: 403 });
  await getCurrentUser();
  const id = Number((await ctx.params).noteId);
  return Number.isInteger(id) && (await deleteNote(id)) ? NextResponse.json({ ok: true }) : NextResponse.json({ error: "not_found" }, { status: 404 });
}

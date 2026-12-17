import { NextResponse } from "next/server";
import { getCurrentUser } from "@/server/user";
import { isSameOriginJson } from "@/server/same-origin";
import { noteSchema } from "@/lib/api-schemas";
import { addBookNote, bookExists, listBookNotes } from "@/server/repo/browse";

export const dynamic = "force-dynamic";

export async function GET(_: Request, ctx: { params: Promise<{ id: string }> }) {
  await getCurrentUser();
  const id = Number((await ctx.params).id);
  if (!Number.isInteger(id)) return NextResponse.json({ error: "bad_request" }, { status: 400 });
  return NextResponse.json((await listBookNotes(id)));
}

export async function POST(req: Request, ctx: { params: Promise<{ id: string }> }) {
  if (!isSameOriginJson(req)) return NextResponse.json({ error: "forbidden" }, { status: 403 });
  await getCurrentUser();
  const id = Number((await ctx.params).id);
  const body = noteSchema.safeParse(await req.json().catch(() => null));
  if (!Number.isInteger(id) || !body.success) return NextResponse.json({ error: "bad_request" }, { status: 400 });
  if (!(await bookExists(id))) return NextResponse.json({ error: "not_found" }, { status: 404 });
  return NextResponse.json((await addBookNote(id, body.data.body)), { status: 201 });
}

import { NextResponse } from "next/server";
import { getCurrentUser } from "@/server/user";
import { isSameOriginJson } from "@/server/same-origin";
import { reminderPatchSchema } from "@/lib/api-schemas";
import { deleteReminder, updateReminder } from "@/server/repo/reminders";

export const dynamic = "force-dynamic";

export async function PATCH(req: Request, ctx: { params: Promise<{ id: string }> }) {
  if (!isSameOriginJson(req)) return NextResponse.json({ error: "forbidden" }, { status: 403 });
  await getCurrentUser();
  const id = Number((await ctx.params).id);
  const p = reminderPatchSchema.safeParse(await req.json().catch(() => null));
  if (!Number.isInteger(id) || !p.success) return NextResponse.json({ error: "bad_request" }, { status: 400 });
  return (await updateReminder(id, p.data)) ? NextResponse.json({ ok: true }) : NextResponse.json({ error: "not_found" }, { status: 404 });
}

export async function DELETE(req: Request, ctx: { params: Promise<{ id: string }> }) {
  const site = req.headers.get("sec-fetch-site");
  if (site && site !== "same-origin" && site !== "none") return NextResponse.json({ error: "forbidden" }, { status: 403 });
  await getCurrentUser();
  const id = Number((await ctx.params).id);
  return Number.isInteger(id) && (await deleteReminder(id)) ? NextResponse.json({ ok: true }) : NextResponse.json({ error: "not_found" }, { status: 404 });
}

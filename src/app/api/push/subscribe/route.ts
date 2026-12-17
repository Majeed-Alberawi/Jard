import { NextResponse } from "next/server";
import { getCurrentUser } from "@/server/user";
import { isSameOriginJson } from "@/server/same-origin";
import { z } from "zod";
import { subscribeSchema } from "@/lib/api-schemas";
import { removeSub, saveSub } from "@/server/repo/reminders";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  if (!isSameOriginJson(req)) return NextResponse.json({ error: "forbidden" }, { status: 403 });
  await getCurrentUser();
  const p = subscribeSchema.safeParse(await req.json().catch(() => null));
  if (!p.success) return NextResponse.json({ error: "bad_request" }, { status: 400 });
  (await saveSub({ endpoint: p.data.endpoint, p256dh: p.data.keys.p256dh, auth: p.data.keys.auth }));
  return NextResponse.json({ ok: true }, { status: 201 });
}

export async function DELETE(req: Request) {
  if (!isSameOriginJson(req)) return NextResponse.json({ error: "forbidden" }, { status: 403 });
  await getCurrentUser();
  const p = z.object({ endpoint: z.string().url() }).safeParse(await req.json().catch(() => null));
  if (!p.success) return NextResponse.json({ error: "bad_request" }, { status: 400 });
  (await removeSub(p.data.endpoint));
  return NextResponse.json({ ok: true });
}

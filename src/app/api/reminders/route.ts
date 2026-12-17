import { NextResponse } from "next/server";
import { getCurrentUser } from "@/server/user";
import { isSameOriginJson } from "@/server/same-origin";
import { reminderSchema } from "@/lib/api-schemas";
import { createReminder, listReminders } from "@/server/repo/reminders";

export const dynamic = "force-dynamic";

export async function GET() {
  await getCurrentUser();
  return NextResponse.json((await listReminders()));
}

export async function POST(req: Request) {
  if (!isSameOriginJson(req)) return NextResponse.json({ error: "forbidden" }, { status: 403 });
  await getCurrentUser();
  const p = reminderSchema.safeParse(await req.json().catch(() => null));
  if (!p.success) return NextResponse.json({ error: "bad_request" }, { status: 400 });
  return NextResponse.json((await createReminder(p.data)), { status: 201 });
}

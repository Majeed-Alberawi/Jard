import { NextResponse } from "next/server";
import { getCurrentUser } from "@/server/user";
import { isSameOriginJson } from "@/server/same-origin";
import { settingsSchema } from "@/lib/api-schemas";
import { getReminderEmail, getSettings, setSettings } from "@/server/repo/state";

export const dynamic = "force-dynamic";

export async function GET() {
  const user = await getCurrentUser();
  return NextResponse.json({ ...getSettings(), timeZone: user.timeZone, reminderEmail: (await getReminderEmail()) });
}

export async function PUT(req: Request) {
  if (!isSameOriginJson(req)) return NextResponse.json({ error: "forbidden" }, { status: 403 });
  await getCurrentUser();
  const p = settingsSchema.safeParse(await req.json().catch(() => null));
  if (!p.success) return NextResponse.json({ error: "bad_request" }, { status: 400 });
  (await setSettings(p.data));
  const user = await getCurrentUser();
  return NextResponse.json({ ...getSettings(), timeZone: user.timeZone, reminderEmail: (await getReminderEmail()) });
}

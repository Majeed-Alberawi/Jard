import { NextResponse } from "next/server";
import { getCurrentUser } from "@/server/user";
import { isSameOriginJson } from "@/server/same-origin";
import { z } from "zod";
import { sendEmail, sendPush } from "@/server/notify";
import { getReminderEmail } from "@/server/repo/state";
import { allow } from "@/server/rate-limit";

export const dynamic = "force-dynamic";
const msg = { title: "تجربة الجرد", body: "الإشعارات تعمل. بالتوفيق في دراستك!", url: "/today" };

export async function POST(req: Request) {
  if (!isSameOriginJson(req)) return NextResponse.json({ error: "forbidden" }, { status: 403 });
  await getCurrentUser();
  const p = z.object({ channel: z.enum(["push", "email"]) }).safeParse(await req.json().catch(() => null));
  if (!p.success) return NextResponse.json({ error: "bad_request" }, { status: 400 });
  // Test sends cost real messages: at most 5 per channel per 10 minutes.
  if (!allow(`push-test:${p.data.channel}`, 5, 10 * 60_000)) return NextResponse.json({ error: "rate_limited" }, { status: 429 });
  try {
    if (p.data.channel === "push") {
      const n = await sendPush(msg);
      return n > 0 ? NextResponse.json({ ok: true, delivered: n }) : NextResponse.json({ error: "no_devices" }, { status: 409 });
    }
    const to = (await getReminderEmail());
    if (!to) return NextResponse.json({ error: "no_email" }, { status: 409 });
    await sendEmail(to, msg, process.env.APP_URL ?? null);
    return NextResponse.json({ ok: true });
  } catch (e) {
    const m = (e as Error).message;
    return NextResponse.json({ error: m }, { status: m.endsWith("not_configured") ? 501 : 502 });
  }
}

import { NextResponse } from "next/server";
import { timingSafeEqual } from "node:crypto";
import { getCurrentUser } from "@/server/user";
import { dispatchDue } from "@/server/repo/dispatch";

export const dynamic = "force-dynamic";

function authorized(req: Request): boolean {
  const secret = process.env.CRON_SECRET;
  if (!secret) return process.env.NODE_ENV !== "production"; // dev convenience only
  const got = Buffer.from(
    (req.headers.get("authorization") ?? "").replace(/^Bearer\s+/i, ""),
  );
  const want = Buffer.from(secret);
  return got.length === want.length && timingSafeEqual(got, want);
}

/** Hit every minute or few minutes by a scheduler (system cron, Vercel Cron, `npm run cron`). */
async function run(req: Request) {
  if (!authorized(req))
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const user = await getCurrentUser();
  const origin = process.env.APP_URL ?? new URL(req.url).origin;
  return NextResponse.json({
    results: await dispatchDue(user.timeZone, origin),
  });
}

export const GET = run;
export const POST = run;

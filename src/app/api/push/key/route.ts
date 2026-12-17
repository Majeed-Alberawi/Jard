import { NextResponse } from "next/server";
import { getCurrentUser } from "@/server/user";
import { emailConfigured, pushConfigured } from "@/server/notify";
import { listSubs } from "@/server/repo/reminders";

export const dynamic = "force-dynamic";

export async function GET() {
  await getCurrentUser();
  return NextResponse.json({
    publicKey: pushConfigured() ? process.env.VAPID_PUBLIC_KEY : null,
    emailConfigured: emailConfigured(),
    devices: (await listSubs()).length,
  });
}

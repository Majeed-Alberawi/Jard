import { NextResponse } from "next/server";
import { getCurrentUser } from "@/server/user";
import { analytics } from "@/server/repo/analytics";

export const dynamic = "force-dynamic";

export async function GET() {
  const user = await getCurrentUser();
  return NextResponse.json((await analytics(user.timeZone)));
}

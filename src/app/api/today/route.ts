import { NextResponse } from "next/server";
import { getCurrentUser } from "@/server/user";
import { today } from "@/server/repo/today";

export const dynamic = "force-dynamic";

export async function GET() {
  const user = await getCurrentUser();
  return NextResponse.json((await today(user.timeZone)));
}

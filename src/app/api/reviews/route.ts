import { NextResponse } from "next/server";
import { getCurrentUser } from "@/server/user";
import { listReviews } from "@/server/repo/review";

export const dynamic = "force-dynamic";

export async function GET() {
  const user = await getCurrentUser();
  return NextResponse.json((await listReviews(user.timeZone)));
}

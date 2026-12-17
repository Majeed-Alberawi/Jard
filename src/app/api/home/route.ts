import { NextResponse } from "next/server";
import { lastOpened } from "@/server/repo/videos";

export const dynamic = "force-dynamic";

export async function GET() {
  return NextResponse.json({ last: (await lastOpened()) });
}

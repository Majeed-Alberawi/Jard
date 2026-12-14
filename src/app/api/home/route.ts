import { NextResponse } from "next/server";
import { lastOpened } from "@/server/repo/videos";

export const dynamic = "force-dynamic";

export function GET() {
  return NextResponse.json({ last: lastOpened() });
}

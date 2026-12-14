import { NextRequest, NextResponse } from "next/server";
import { parseFilters } from "@/lib/api";
import { listVideos } from "@/server/repo/videos";

export const dynamic = "force-dynamic";

export function GET(req: NextRequest) {
  return NextResponse.json(listVideos(parseFilters(req.nextUrl.searchParams)));
}

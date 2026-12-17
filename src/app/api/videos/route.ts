import { NextRequest, NextResponse } from "next/server";
import { parseFilters } from "@/lib/api";
import { listVideos } from "@/server/repo/videos";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  return NextResponse.json((await listVideos(parseFilters(req.nextUrl.searchParams))));
}

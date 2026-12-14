import { NextResponse } from "next/server";
import { filterOptions } from "@/server/repo/videos";

export const dynamic = "force-dynamic";

export function GET() {
  return NextResponse.json(filterOptions());
}

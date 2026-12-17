import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getCurrentUser } from "@/server/user";
import { listListening } from "@/server/repo/browse";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  await getCurrentUser();
  const m = z.coerce.number().min(1).max(600).optional().safeParse(req.nextUrl.searchParams.get("maxMin") || undefined);
  return NextResponse.json((await listListening(m.success ? m.data : undefined, req.nextUrl.searchParams.get("done") === "1")));
}

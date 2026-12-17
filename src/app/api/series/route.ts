import { NextResponse } from "next/server";
import { getCurrentUser } from "@/server/user";
import { listCentral } from "@/server/repo/browse";

export const dynamic = "force-dynamic";

export async function GET() {
  await getCurrentUser();
  return NextResponse.json((await listCentral()));
}

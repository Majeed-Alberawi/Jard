import { NextResponse } from "next/server";
import { overview } from "@/server/repo/overview";

export const dynamic = "force-dynamic";
export const GET = async () => NextResponse.json((await overview()));

import { NextResponse } from "next/server";
import { z } from "zod";
import { getCurrentUser } from "@/server/user";
import { isSameOriginJson } from "@/server/same-origin";
import { filtersSchema, toQuery } from "@/lib/api";
import { createView, listViews } from "@/server/repo/views";

export const dynamic = "force-dynamic";
const schema = z.object({ name: z.string().trim().min(1).max(60), query: z.string().max(1000) });

export async function GET() {
  await getCurrentUser();
  return NextResponse.json((await listViews()));
}

export async function POST(req: Request) {
  if (!isSameOriginJson(req)) return NextResponse.json({ error: "forbidden" }, { status: 403 });
  await getCurrentUser();
  const p = schema.safeParse(await req.json().catch(() => null));
  if (!p.success) return NextResponse.json({ error: "bad_request" }, { status: 400 });
  // Normalise: keep only known filters so a view can never smuggle arbitrary params.
  const raw: Record<string, string> = {};
  new URLSearchParams(p.data.query).forEach((v, k) => {
    if (v) raw[k] = v;
  });
  const f = filtersSchema.safeParse(raw);
  return NextResponse.json((await createView(p.data.name, f.success ? toQuery(f.data) : "")), { status: 201 });
}

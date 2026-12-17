import { NextResponse } from "next/server";
import { getCurrentUser } from "@/server/user";
import { isSameOriginJson } from "@/server/same-origin";
import { z } from "zod";
import { bookExists, setBookProgress } from "@/server/repo/browse";

export const dynamic = "force-dynamic";
const schema = z
  .object({
    pagesRead: z.number().int().min(0).max(100000),
    totalPages: z.number().int().min(1).max(100000).nullable(),
    status: z.enum(["unsorted", "in_progress", "done"]),
  })
  .partial()
  .strict();

export async function PUT(req: Request, ctx: { params: Promise<{ id: string }> }) {
  if (!isSameOriginJson(req)) return NextResponse.json({ error: "forbidden" }, { status: 403 });
  await getCurrentUser();
  const id = Number((await ctx.params).id);
  const p = schema.safeParse(await req.json().catch(() => null));
  if (!Number.isInteger(id) || !p.success) return NextResponse.json({ error: "bad_request" }, { status: 400 });
  if (!(await bookExists(id))) return NextResponse.json({ error: "not_found" }, { status: 404 });
  (await setBookProgress(id, p.data));
  return NextResponse.json({ ok: true });
}

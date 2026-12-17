import { z } from "zod";
import type { VideoFilters } from "./types";

const num = z.coerce.number().finite().optional();
const bool = z.enum(["1", "true"]).optional().transform((v) => !!v);

export const filtersSchema = z.object({
  q: z.string().trim().max(200).optional(),
  track: num,
  series: num,
  year: num,
  stage: num,
  status: z.enum(["unsorted", "assigned", "in_progress", "done", "to_repeat"]).optional(),
  noListen: bool,
  scope: z.enum(["todo", "done"]).optional(),
  importance: z.coerce.number().int().min(1).max(5).optional(),
  central: bool,
  needsReview: bool,
  tag: num,
  minDur: num,
  maxDur: num,
});

export function parseFilters(sp: URLSearchParams): VideoFilters {
  const raw: Record<string, string> = {};
  sp.forEach((v, k) => v !== "" && (raw[k] = v));
  const p = filtersSchema.safeParse(raw);
  return p.success ? p.data : {};
}

export function toQuery(f: VideoFilters): string {
  const sp = new URLSearchParams();
  for (const [k, v] of Object.entries(f)) {
    if (v === undefined || v === false || v === "") continue;
    sp.set(k, v === true ? "1" : String(v));
  }
  return sp.toString();
}

export const positionSchema = z.object({
  positionSec: z.number().finite().min(0).max(60 * 60 * 24),
  deltaSec: z.number().finite().min(0).max(600).optional(),
});

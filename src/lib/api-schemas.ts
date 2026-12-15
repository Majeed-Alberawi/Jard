import { z } from "zod";
import { isAllowedPushEndpoint } from "./push-endpoints";

export const statePatchSchema = z
  .object({
    status: z.enum(["unsorted", "assigned", "in_progress", "done", "to_repeat"]),
    importance: z.number().int().min(1).max(5).nullable(),
    coreIdea: z.string().trim().max(500).nullable(),
    trackOverride: z.number().int().positive().nullable(),
    needsReview: z.boolean(),
    nextReviewAt: z.string().datetime().nullable(),
  })
  .partial()
  .strict();

export const noteSchema = z.object({
  body: z.string().trim().min(1).max(5000),
  timestampSec: z.number().min(0).max(86400).nullable().optional(),
});

export const settingsSchema = z
  .object({
    dailyGoalMin: z.number().int().min(1).max(600),
    activeDayMin: z.number().int().min(1).max(120),
    timeZone: z.string().refine((z) => { try { new Intl.DateTimeFormat("en", { timeZone: z }); return true; } catch { return false; } }, "bad time zone"),
    reminderEmail: z.string().email().max(200).nullable(),
  })
  .partial()
  .strict();

const hhmm = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/);
export const reminderSchema = z.object({
  kind: z.enum(["study", "review", "streak"]),
  timeLocal: hhmm,
  daysMask: z.number().int().min(1).max(127),
  channel: z.enum(["push", "email"]),
  enabled: z.boolean(),
});
export const reminderPatchSchema = reminderSchema.partial().strict();

export const subscribeSchema = z.object({
  endpoint: z.string().url().max(1000).refine(isAllowedPushEndpoint, "unsupported push service"),
  keys: z.object({ p256dh: z.string().min(10).max(300), auth: z.string().min(10).max(100) }),
});

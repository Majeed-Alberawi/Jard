import { z } from "zod";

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
  .object({ dailyGoalMin: z.number().int().min(1).max(600), activeDayMin: z.number().int().min(1).max(120) })
  .partial()
  .strict();

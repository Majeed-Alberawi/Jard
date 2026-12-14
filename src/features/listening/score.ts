import type { VideoRow } from "@/lib/types";

/** Importance on a common 1-5 scale: the user's rating wins; else the inventory suggestion (1 = very important). */
export const importanceScore = (v: Pick<VideoRow, "userImportance" | "importanceRank">) =>
  v.userImportance ?? (v.importanceRank ? Math.max(1, 6 - v.importanceRank) : 3);

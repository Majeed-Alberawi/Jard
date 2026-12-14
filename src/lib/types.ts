export type VideoStatus = "unsorted" | "assigned" | "in_progress" | "done" | "to_repeat";

export const STATUS_LABELS: Record<VideoStatus, string> = {
  unsorted: "غير مفروز",
  assigned: "مُسند",
  in_progress: "قيد المتابعة",
  done: "منتهٍ",
  to_repeat: "للإعادة",
};

export interface VideoRow {
  id: number;
  youtubeId: string;
  title: string;
  seriesId: number | null;
  seriesTitle: string | null;
  episodeLabel: string | null;
  trackId: number | null;
  track: string | null;
  durationMin: number | null;
  importance: string | null;
  importanceRank: number | null;
  isCentral: boolean;
  listenInGaps: boolean;
  approxYear: number | null;
  stage: number | null;
  // user state
  status: VideoStatus;
  userImportance: number | null;
  coreIdea: string | null;
  positionSec: number;
  needsReview: boolean;
  lastOpenedAt: string | null;
}

export interface VideoDetail extends VideoRow {
  watchUrl: string;
  note: string | null;
  contentType: string | null;
  tags: string[];
  prevId: number | null;
  nextId: number | null;
  nextReviewAt: string | null;
}

export interface FilterOptions {
  tracks: { id: number; name: string }[];
  series: { id: number; title: string; isCentral: boolean }[];
  years: number[];
  tags: { id: number; name: string }[];
}

export interface VideoFilters {
  q?: string;
  track?: number;
  series?: number;
  year?: number;
  stage?: number;
  status?: VideoStatus;
  importance?: number; // user 1-5
  central?: boolean;
  needsReview?: boolean;
  tag?: number;
  minDur?: number;
  maxDur?: number;
}

export interface Note {
  id: number;
  videoId: number;
  body: string;
  timestampSec: number | null;
  createdAt: string;
}

export interface TodayData {
  timeZone: string;
  goalMin: number;
  activeDayMin: number;
  todaySec: number;
  progress: { videosDone: number; videosTotal: number; minDone: number; minTotal: number };
  periods: { year: number; stage: number; done: number; total: number }[];
  streaks: { current: number; longest: number; total: number };
  heatmap: { date: string; seconds: number }[];
  reviewsDue: number;
  last: VideoRow | null;
  next: VideoRow | null;
}

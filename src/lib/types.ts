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
  /** ISO date (YYYY-MM-DD) the video was published on YouTube. */
  publishedAt: string | null;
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
  /** todo = not finished, done = finished (independent of the status dropdown). */
  scope?: "todo" | "done";
  /** Exclude the "استماع" (listening) track: the lessons page. */
  noListen?: boolean;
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

export interface SeriesCard {
  id: number;
  title: string;
  category: string | null;
  track: string | null;
  playlistUrl: string | null;
  totalVideos: number | null; // per the channel's playlist
  indexed: number; // videos present in this inventory
  done: number;
  order: number; // suggested starting order (1-based)
  note: string | null;
  books: { id: number; title: string }[];
}

export interface SeriesDetail extends SeriesCard {
  episodes: VideoRow[]; // teaching order
}

export interface BookItem {
  id: number;
  group: string | null;
  readOrder: number | null;
  title: string;
  howToRead: string | null;
  note: string | null;
  series: { id: number; title: string }[];
  pagesRead: number;
  totalPages: number | null;
  status: string;
}

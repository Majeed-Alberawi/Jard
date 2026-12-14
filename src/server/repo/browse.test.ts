import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
vi.mock("@/db/client", () => ({ sqlite: () => ({}) }));
vi.mock("./videos", () => ({ listVideos: () => [] }));

import { episodeKey, importanceScore, teachingOrder } from "./browse";
import type { VideoRow } from "@/lib/types";

const v = (p: Partial<VideoRow>) => ({ id: 1, episodeLabel: null, userImportance: null, importanceRank: null, ...p }) as VideoRow;

describe("teaching order", () => {
  it("sorts by the number in the episode label, not upload order", () => {
    const rows = [v({ id: 1, episodeLabel: "12" }), v({ id: 2, episodeLabel: "08" }), v({ id: 3, episodeLabel: "ج1" })];
    expect(teachingOrder(rows).map((r) => r.id)).toEqual([3, 2, 1]);
  });
  it("puts unlabeled episodes last", () => {
    expect(episodeKey(null)).toBeGreaterThan(episodeKey("999"));
  });
});

describe("importanceScore", () => {
  it("prefers the user's rating", () => expect(importanceScore(v({ userImportance: 2, importanceRank: 1 }))).toBe(2));
  it("maps inventory rank 1 to 5 and 4 to 2", () => {
    expect(importanceScore(v({ importanceRank: 1 }))).toBe(5);
    expect(importanceScore(v({ importanceRank: 4 }))).toBe(2);
  });
  it("defaults to 3", () => expect(importanceScore(v({}))).toBe(3));
});

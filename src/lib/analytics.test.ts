import { describe, expect, it } from "vitest";
import { adherence, cumulativeSeries, estimatePace, weekStart } from "./analytics";

describe("weekStart", () => {
  it("starts weeks on Saturday", () => {
    expect(weekStart("2026-12-12")).toBe("2026-12-12"); // Saturday
    expect(weekStart("2026-12-14")).toBe("2026-12-12"); // Monday
    expect(weekStart("2026-12-18")).toBe("2026-12-12"); // Friday
    expect(weekStart("2026-12-19")).toBe("2026-12-19");
  });
});

describe("cumulativeSeries", () => {
  it("accumulates per day and seeds with earlier completions", () => {
    const s = cumulativeSeries(
      [{ date: "2026-12-01", minutes: 10 }, { date: "2026-12-13", minutes: 20 }, { date: "2026-12-13", minutes: 5 }],
      "2026-12-12", "2026-12-14",
    );
    expect(s.map((x) => x.videos)).toEqual([1, 3, 3]);
    expect(s.map((x) => x.minutes)).toEqual([10, 35, 35]);
  });
});

describe("estimatePace", () => {
  const today = "2026-12-14";
  it("projects the finish date from the last 14 days", () => {
    const p = estimatePace([{ date: "2026-12-10", minutes: 140 }], 700, today);
    expect(p.perDay).toBe(10);
    expect(p.daysLeft).toBe(70);
    expect(p.finishDate).toBe("2027-02-22");
  });
  it("ignores completions older than the window", () => {
    expect(estimatePace([{ date: "2026-11-01", minutes: 500 }], 100, today).finishDate).toBeNull();
  });
  it("returns null with no recent progress", () => {
    expect(estimatePace([], 100, today).daysLeft).toBeNull();
  });
  it("is finished when nothing remains", () => {
    expect(estimatePace([], 0, today)).toMatchObject({ daysLeft: 0, finishDate: today });
  });
});

describe("adherence", () => {
  it("is a percentage, null when nothing was due", () => {
    expect(adherence(4, 3)).toBe(75);
    expect(adherence(0, 0)).toBeNull();
  });
});

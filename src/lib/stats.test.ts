import { describe, expect, it } from "vitest";
import { activeDaysFrom, addDays, computeStreaks, dayKey, pct } from "./stats";

describe("streaks", () => {
  it("counts consecutive days ending today", () => {
    expect(computeStreaks(["2026-12-12", "2026-12-13", "2026-12-14"], "2026-12-14")).toEqual({ current: 3, longest: 3, total: 3 });
  });
  it("keeps the streak alive when today is still empty", () => {
    expect(computeStreaks(["2026-12-12", "2026-12-13"], "2026-12-14").current).toBe(2);
  });
  it("resets after a gap of a full day", () => {
    const s = computeStreaks(["2026-12-10", "2026-12-11", "2026-12-12"], "2026-12-14");
    expect(s.current).toBe(0);
    expect(s.longest).toBe(3);
  });
  it("finds the longest run across gaps and month boundaries", () => {
    const s = computeStreaks(["2026-11-29", "2026-11-30", "2026-12-01", "2026-12-05"], "2026-12-14");
    expect(s.longest).toBe(3);
    expect(s.total).toBe(4);
  });
  it("handles empty input", () => {
    expect(computeStreaks([], "2026-12-14")).toEqual({ current: 0, longest: 0, total: 0 });
  });
});

describe("helpers", () => {
  it("addDays crosses year ends", () => {
    expect(addDays("2026-12-31", 1)).toBe("2027-01-01");
    expect(addDays("2026-03-01", -1)).toBe("2026-02-28");
  });
  it("dayKey uses the given time zone", () => {
    const d = new Date("2026-12-14T22:30:00Z"); // already 01:30 on the 15th in Istanbul (UTC+3)
    expect(dayKey(d, "Europe/Istanbul")).toBe("2026-12-15");
    expect(dayKey(d, "UTC")).toBe("2026-12-14");
  });
  it("active day needs the configured minutes", () => {
    const rows = [{ date: "a", seconds: 299 }, { date: "b", seconds: 300 }];
    expect(activeDaysFrom(rows, 5)).toEqual(["b"]);
  });
  it("pct clamps and guards zero", () => {
    expect(pct(1, 0)).toBe(0);
    expect(pct(5, 4)).toBe(100);
    expect(pct(1, 3)).toBe(33);
  });
});

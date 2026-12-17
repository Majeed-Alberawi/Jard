import { describe, expect, it } from "vitest";
import { addDays } from "./stats";
import { adherence, cumulativeSeries, estimatePace, planFinish, weekStart } from "./analytics";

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

describe("planFinish", () => {
  // 2026-12-14 is a Monday (1).
  it("daily 30 min, 300 min left -> 10 days, finishes on day 10", () => {
    expect(planFinish(300, 30, [0, 1, 2, 3, 4, 5, 6], "2026-12-14")).toEqual({ studyDays: 10, calendarDays: 10, finishDate: "2026-12-23", lastDayMin: 30 });
  });
  it("only Sat+Sun: skips the other days", () => {
    // Mon start; first study day Sat 19th (30), Sun 20th (60 total) ... 90 min => Sat, Sun, Sat
    expect(planFinish(90, 30, [6, 0], "2026-12-14")).toEqual({ studyDays: 3, calendarDays: 13, finishDate: "2026-12-26", lastDayMin: 30 });
  });
  it("partial last day", () => {
    expect(planFinish(70, 30, [1], "2026-12-14")).toEqual({ studyDays: 3, calendarDays: 15, finishDate: "2026-12-28", lastDayMin: 10 });
  });
  it("matches brute force over many inputs", () => {
    for (const rem of [1, 29, 30, 31, 600, 12345]) for (const per of [5, 30, 45]) for (const days of [[1], [6, 0], [0, 1, 2, 3, 4, 5, 6], [2, 4, 6]]) {
      let d = "2026-12-14", left = rem, n = 0, cal = 0;
      for (let i = 0; left > 0; i++, d = addDays(d, 1)) {
        cal++;
        if (days.includes(new Date(`${d}T00:00:00Z`).getUTCDay())) { n++; left -= per; }
        if (left <= 0) break;
      }
      const p = planFinish(rem, per, days, "2026-12-14")!;
      expect([p.studyDays, p.calendarDays, p.finishDate]).toEqual([n, cal, d]);
    }
  });
  it("no days / no minutes / nothing left", () => {
    expect(planFinish(100, 30, [], "2026-12-14")).toBeNull();
    expect(planFinish(100, 0, [1], "2026-12-14")).toBeNull();
    expect(planFinish(0, 30, [1], "2026-12-14")?.studyDays).toBe(0);
  });
});

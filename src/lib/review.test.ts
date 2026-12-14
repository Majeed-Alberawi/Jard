import { describe, expect, it } from "vitest";
import { addDaysISO, nextStep } from "./review";

describe("nextStep", () => {
  it("climbs 1 -> 7 -> 30 -> 90 when remembered", () => {
    expect(nextStep(1, true).days).toBe(7);
    expect(nextStep(7, true).days).toBe(30);
    expect(nextStep(30, true).days).toBe(90);
  });
  it("finishes the cycle after 90 days", () => expect(nextStep(90, true).days).toBeNull());
  it("restarts at 1 day when forgotten, from any step", () => {
    for (const d of [1, 7, 30, 90]) expect(nextStep(d, false).days).toBe(1);
  });
  it("falls back to the first interval for unknown values", () => expect(nextStep(5, true).days).toBe(1));
});

describe("addDaysISO", () => {
  it("adds whole days", () => {
    expect(addDaysISO(new Date("2026-12-14T09:00:00Z"), 7)).toBe("2026-12-21T09:00:00.000Z");
  });
});

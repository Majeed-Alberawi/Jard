import { describe, expect, it } from "vitest";
import { buildMessage, hasDay, isDue, localParts, toggleDay } from "./reminders";

const TZ = "Europe/Istanbul"; // UTC+3
const r = { timeLocal: "21:00", daysMask: 127, enabled: true };

describe("localParts", () => {
  it("converts to the user's zone", () => {
    expect(localParts(new Date("2026-12-14T18:05:00Z"), TZ)).toEqual({ date: "2026-12-14", minutes: 21 * 60 + 5, dow: 1 });
  });
  it("rolls the date over in the zone", () => {
    expect(localParts(new Date("2026-12-14T22:30:00Z"), TZ).date).toBe("2026-12-15");
  });
});

describe("isDue", () => {
  const at = (s: string) => new Date(s);
  it("fires inside the window", () => expect(isDue(r, at("2026-12-14T18:10:00Z"), TZ, null)).toBe(true));
  it("not before the time", () => expect(isDue(r, at("2026-12-14T17:59:00Z"), TZ, null)).toBe(false));
  it("not after the grace window", () => expect(isDue(r, at("2026-12-14T18:31:00Z"), TZ, null)).toBe(false));
  it("only once per local day", () => expect(isDue(r, at("2026-12-14T18:10:00Z"), TZ, "2026-12-14")).toBe(false));
  it("respects disabled", () => expect(isDue({ ...r, enabled: false }, at("2026-12-14T18:10:00Z"), TZ, null)).toBe(false));
  it("respects the day mask", () => {
    const monOff = { ...r, daysMask: toggleDay(127, 1) }; // 2026-12-14 is Monday
    expect(isDue(monOff, at("2026-12-14T18:10:00Z"), TZ, null)).toBe(false);
    expect(isDue(monOff, at("2026-12-15T18:10:00Z"), TZ, null)).toBe(true);
  });
});

describe("days mask", () => {
  it("toggles bits", () => {
    expect(hasDay(127, 6)).toBe(true);
    expect(hasDay(toggleDay(127, 6), 6)).toBe(false);
  });
});

describe("buildMessage", () => {
  const c = { goalMin: 30, todayMin: 10, reviewsDue: 2, streak: 4, activeDayMin: 5 };
  it("study: remaining minutes, silent when goal met", () => {
    expect(buildMessage("study", c)?.body).toContain("20");
    expect(buildMessage("study", { ...c, todayMin: 30 })).toBeNull();
  });
  it("review: silent with nothing due", () => {
    expect(buildMessage("review", c)?.url).toBe("/review");
    expect(buildMessage("review", { ...c, reviewsDue: 0 })).toBeNull();
  });
  it("streak: only when at risk", () => {
    expect(buildMessage("streak", { ...c, todayMin: 1 })?.body).toContain("4");
    expect(buildMessage("streak", { ...c, todayMin: 6 })).toBeNull();
    expect(buildMessage("streak", { ...c, streak: 0, todayMin: 0 })).toBeNull();
  });
});

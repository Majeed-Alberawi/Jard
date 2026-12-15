import { describe, expect, it, vi } from "vitest";
vi.mock("server-only", () => ({}));
import { allow } from "./rate-limit";

describe("allow", () => {
  it("blocks after max within the window, then recovers", () => {
    const k = "t1";
    expect([1, 2, 3].map((i) => allow(k, 2, 1000, i))).toEqual([true, true, false]);
    expect(allow(k, 2, 1000, 2000)).toBe(true);
  });
  it("keys are independent", () => {
    allow("a", 1, 1000, 0);
    expect(allow("b", 1, 1000, 0)).toBe(true);
  });
});

import { describe, expect, it } from "vitest";
import { easeOutCubic } from "../app/utils/motion";

describe("easeOutCubic", () => {
  it("starts at 0 and ends at 1", () => {
    expect(easeOutCubic(0)).toBe(0);
    expect(easeOutCubic(1)).toBe(1);
  });

  it("moves fast first and lands softly", () => {
    expect(easeOutCubic(0.5)).toBeCloseTo(0.875);
    expect(easeOutCubic(0.9)).toBeGreaterThan(0.99);
  });

  it("stays in range for progress outside 0–1", () => {
    expect(easeOutCubic(-0.5)).toBe(0);
    expect(easeOutCubic(1.5)).toBe(1);
  });
});

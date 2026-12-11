import { describe, expect, it } from "vitest";
import { formatSusScore, isSusItems, susScore } from "@/lib/sus-score";
import type { SusItems } from "@/types/survey";

function ratings(values: readonly number[]): SusItems {
  if (!isSusItems(values)) {
    throw new Error("Test ratings must be ten scores from 1 to 5.");
  }

  return values;
}

describe("susScore", () => {
  it("scores the strongest answers at 100", () => {
    expect(susScore(ratings([5, 1, 5, 1, 5, 1, 5, 1, 5, 1]))).toBe(100);
  });

  it("scores the weakest answers at 0", () => {
    expect(susScore(ratings([1, 5, 1, 5, 1, 5, 1, 5, 1, 5]))).toBe(0);
  });

  it("scores a neutral row at 50", () => {
    expect(susScore(ratings([3, 3, 3, 3, 3, 3, 3, 3, 3, 3]))).toBe(50);
    expect(susScore(ratings([1, 1, 1, 1, 1, 1, 1, 1, 1, 1]))).toBe(50);
    expect(susScore(ratings([5, 5, 5, 5, 5, 5, 5, 5, 5, 5]))).toBe(50);
  });

  it("keeps the 2.5 step, including halves", () => {
    expect(susScore(ratings([4, 2, 4, 2, 4, 2, 4, 2, 4, 2]))).toBe(75);
    expect(susScore(ratings([5, 1, 5, 1, 5, 1, 5, 1, 5, 2]))).toBe(97.5);
  });

  it("scores a mixed row at 80", () => {
    // Odd 4,5,3,4,5 contribute 16. Even 2,1,2,3,1 contribute 16. 32 × 2.5 = 80.
    expect(susScore(ratings([4, 2, 5, 1, 3, 2, 4, 3, 5, 1]))).toBe(80);
  });
});

describe("isSusItems", () => {
  it("accepts ten ratings from 1 to 5", () => {
    expect(isSusItems([1, 2, 3, 4, 5, 1, 2, 3, 4, 5])).toBe(true);
  });

  it("rejects the wrong length, out-of-range scores, and non-arrays", () => {
    expect(isSusItems([1, 2, 3, 4, 5, 1, 2, 3, 4])).toBe(false);
    expect(isSusItems([0, 2, 3, 4, 5, 1, 2, 3, 4, 5])).toBe(false);
    expect(isSusItems([6, 2, 3, 4, 5, 1, 2, 3, 4, 5])).toBe(false);
    expect(isSusItems("1234512345")).toBe(false);
    expect(isSusItems(null)).toBe(false);
  });
});

describe("formatSusScore", () => {
  it("prints whole scores without a decimal and halves with one", () => {
    expect(formatSusScore(72)).toBe("72");
    expect(formatSusScore(72.5)).toBe("72.5");
    expect(formatSusScore(0)).toBe("0");
    expect(formatSusScore(100)).toBe("100");
  });

  it("prints nothing for a non-finite score", () => {
    expect(formatSusScore(Number.NaN)).toBe("");
    expect(formatSusScore(Number.POSITIVE_INFINITY)).toBe("");
  });
});

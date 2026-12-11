import type { SusItems, SusRating } from "@/types/survey";

/**
 * Standard System Usability Scale score, from 0 to 100.
 * Odd items (1, 3, 5, 7, 9): response minus 1.
 * Even items (2, 4, 6, 8, 10): 5 minus response.
 * The ten contributions are summed and multiplied by 2.5.
 */
export function susScore(items: SusItems): number {
  const sum = items.reduce((total, response, index) => {
    const position = index + 1;
    const contribution = position % 2 === 1 ? response - 1 : 5 - response;
    return total + contribution;
  }, 0);

  return (sum * 5) / 2;
}

export function isSusRating(value: unknown): value is SusRating {
  return value === 1 || value === 2 || value === 3 || value === 4 || value === 5;
}

export function isSusItems(value: unknown): value is SusItems {
  return Array.isArray(value) && value.length === 10 && value.every(isSusRating);
}

/** Whole numbers stay plain. Halves, such as 72.5, keep one decimal place. */
export function formatSusScore(score: number): string {
  if (!Number.isFinite(score)) {
    return "";
  }

  return Number.isInteger(score) ? String(score) : score.toFixed(1);
}

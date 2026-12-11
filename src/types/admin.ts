/** Share of the mock cohort who reached one point in the study. */
export type CompletionRate = {
  id: string;
  label: string;
  completed: number;
  total: number;
  /** Whole-number percentage from 0 to 100. */
  percentage: number;
};

/** How many SUS responses fell in one band of the 0–100 score. */
export type SusBandCount = {
  id: string;
  label: string;
  count: number;
};

/**
 * Study overview for the admin area.
 * Averages are rounded to one decimal place. Null means nobody reached that step.
 */
export type AdminOverview = {
  participantCount: number;
  milestones: readonly CompletionRate[];
  moduleCompletion: readonly CompletionRate[];
  preAverage: number | null;
  postAverage: number | null;
  preCount: number;
  postCount: number;
  averageSusScore: number | null;
  susResponseCount: number;
  susBands: readonly SusBandCount[];
};

import type { IsoDateTime } from "@/types/common";

/** One SUS item. 1 is strongly disagree and 5 is strongly agree. */
export type SusRating = 1 | 2 | 3 | 4 | 5;

/** Ten System Usability Scale items, in the standard instrument order. */
export type SusItems = readonly [
  SusRating,
  SusRating,
  SusRating,
  SusRating,
  SusRating,
  SusRating,
  SusRating,
  SusRating,
  SusRating,
  SusRating,
];

/** Written answers that sit after the ten ratings. */
export type SurveyComments = {
  useful: string;
  difficult: string;
  improve: string;
};

export type SurveyCommentKey = keyof SurveyComments;

export type SusResponse = {
  participantId: string;
  items: SusItems;
  /**
   * Standard SUS score from 0 to 100, in steps of 2.5.
   * Odd items contribute response minus 1. Even items contribute 5 minus response.
   * The ten contributions are summed and multiplied by 2.5.
   */
  score: number;
  comments: SurveyComments;
  submittedAt: IsoDateTime;
};

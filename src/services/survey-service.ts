import type { SusItems, SusResponse, SurveyComments } from "@/types/survey";

/** Ratings and written answers. The service calculates the SUS score. */
export type RecordSurveyInput = {
  items: SusItems;
  comments: SurveyComments;
};

/**
 * System Usability Scale responses.
 * The local implementation uses localStorage and the same anonymous participant id
 * as consent, progress, and assessments. The first response is kept.
 */
export interface SurveyService {
  /** This browser's saved survey, or null if it has not been submitted. */
  getCurrentResponse(): Promise<SusResponse | null>;
  /**
   * Saves the survey for the current participant and returns it with the SUS score.
   * A later submission returns the first saved response.
   */
  recordResponse(input: RecordSurveyInput): Promise<SusResponse>;
}

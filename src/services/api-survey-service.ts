import { apiUnavailable } from "@/services/api-unavailable";
import type { SurveyService } from "@/services/survey-service";

/** Swap-in point for the survey API. Methods reject until that client exists. */
export function createApiSurveyService(): SurveyService {
  return {
    getCurrentResponse: () => apiUnavailable("surveyService.getCurrentResponse"),
    recordResponse: () => apiUnavailable("surveyService.recordResponse"),
  };
}

import { apiUnavailable } from "@/services/api-unavailable";
import type { ContentService } from "@/services/content-service";

/** Swap-in point for the course API. Methods reject until that client exists. */
export function createApiContentService(): ContentService {
  return {
    getModuleSummaries: () => apiUnavailable("contentService.getModuleSummaries"),
    getModules: () => apiUnavailable("contentService.getModules"),
    getModule: () => apiUnavailable("contentService.getModule"),
    getLesson: () => apiUnavailable("contentService.getLesson"),
    getScenarios: () => apiUnavailable("contentService.getScenarios"),
    getScenario: () => apiUnavailable("contentService.getScenario"),
    getPracticeQuestions: () => apiUnavailable("contentService.getPracticeQuestions"),
    getAssessmentQuestions: () =>
      apiUnavailable("contentService.getAssessmentQuestions"),
  };
}

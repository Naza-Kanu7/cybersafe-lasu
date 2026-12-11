import { apiUnavailable } from "@/services/api-unavailable";
import type { AssessmentService } from "@/services/assessment-service";

/** Swap-in point for the assessment API. Methods reject until that client exists. */
export function createApiAssessmentService(): AssessmentService {
  return {
    getCurrentParticipation: () => apiUnavailable("assessmentService.getCurrentParticipation"),
    recordParticipation: () => apiUnavailable("assessmentService.recordParticipation"),
    getResult: () => apiUnavailable("assessmentService.getResult"),
    recordResult: () => apiUnavailable("assessmentService.recordResult"),
  };
}

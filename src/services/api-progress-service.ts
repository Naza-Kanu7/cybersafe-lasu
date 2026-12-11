import { apiUnavailable } from "@/services/api-unavailable";
import {
  mergeGuestProgressNotReady,
  type ProgressService,
} from "@/services/progress-service";

/** Swap-in point for the progress API. Methods reject until that client exists. */
export function createApiProgressService(): ProgressService {
  return {
    getProgress: () => apiUnavailable("progressService.getProgress"),
    getQuizAttempts: () => apiUnavailable("progressService.getQuizAttempts"),
    markLessonComplete: () => apiUnavailable("progressService.markLessonComplete"),
    recordQuizAttempt: () => apiUnavailable("progressService.recordQuizAttempt"),
    markScenarioComplete: () => apiUnavailable("progressService.markScenarioComplete"),
    getOverallProgress: () => apiUnavailable("progressService.getOverallProgress"),
    mergeGuestProgress: () => mergeGuestProgressNotReady(),
  };
}

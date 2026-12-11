import type { QuizAttempt } from "@/types/assessment";
import type { OverallProgress, Progress } from "@/types/progress";

export const MERGE_GUEST_PROGRESS_NOT_READY =
  "mergeGuestProgress is not implemented yet.";

/** The API client rejects this until the NestJS merge endpoint exists. */
export function mergeGuestProgressNotReady(): Promise<never> {
  return Promise.reject(new Error(MERGE_GUEST_PROGRESS_NOT_READY));
}

/**
 * Guest and account learning records.
 * Lesson completion, practice and assessment attempts, and scenario completion
 * are stored here. The local implementation uses localStorage and awards badges
 * from lessons, practice quizzes, finished modules, and the learning streak.
 */
export interface ProgressService {
  getProgress(participantId: string): Promise<Progress>;
  getQuizAttempts(participantId: string): Promise<readonly QuizAttempt[]>;
  markLessonComplete(
    participantId: string,
    moduleId: string,
    lessonId: string,
  ): Promise<Progress>;
  recordQuizAttempt(attempt: QuizAttempt): Promise<Progress>;
  markScenarioComplete(participantId: string, moduleId: string): Promise<Progress>;
  getOverallProgress(participantId: string): Promise<OverallProgress>;
  mergeGuestProgress(
    guestParticipantId: string,
    accountParticipantId: string,
  ): Promise<Progress>;
}

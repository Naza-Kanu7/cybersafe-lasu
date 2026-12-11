import type { IsoDateTime } from "@/types/common";

export type ModuleProgress = {
  moduleId: string;
  completedLessonIds: readonly string[];
  /**
   * When each completed lesson was saved.
   * Lessons stored before this field existed have an id and no time.
   */
  lessonCompletedAt?: Readonly<Record<string, IsoDateTime>>;
  /** Latest practice quiz attempt for this module. */
  quizAttemptId?: string;
  scenarioCompletedAt?: IsoDateTime;
  completedAt?: IsoDateTime;
};

export type EarnedBadge = {
  badgeId: string;
  earnedAt: IsoDateTime;
};

/**
 * Learning record for one person. Guest and account copies use the same shape.
 * Consent, profile, quiz attempts, assessment results, and the SUS response
 * share participantId and are rewritten with this record when a guest joins an account.
 * mergedFromParticipantId keeps the previous guest id.
 */
export type Progress = {
  participantId: string;
  mergedFromParticipantId?: string;
  modules: readonly ModuleProgress[];
  earnedBadges: readonly EarnedBadge[];
  updatedAt: IsoDateTime;
};

/** One module's share of overall progress. */
export type ModuleProgressStatus = {
  moduleId: string;
  lessonCount: number;
  completedLessonCount: number;
  quizCompleted: boolean;
  scenarioCompleted: boolean;
  completed: boolean;
};

/**
 * Course progress for one participant.
 * Each lesson, each module quiz, and each module scenario counts as one step.
 */
export type OverallProgress = {
  participantId: string;
  modules: readonly ModuleProgressStatus[];
  lessonCount: number;
  completedLessonCount: number;
  quizCount: number;
  completedQuizCount: number;
  scenarioCount: number;
  completedScenarioCount: number;
  moduleCount: number;
  completedModuleCount: number;
  /** Whole-number percentage from 0 to 100. */
  percentage: number;
};

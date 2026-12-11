import type { IsoDateTime } from "@/types/common";
import type { QuestionType } from "@/types/question";

export type AssessmentPhase = Exclude<QuestionType, "practice">;

export type QuizAnswer = {
  questionId: string;
  selectedOptionId: string;
  correct: boolean;
};

type QuizAttemptBase = {
  id: string;
  participantId: string;
  answers: readonly QuizAnswer[];
  correctCount: number;
  questionCount: number;
  submittedAt: IsoDateTime;
};

export type QuizAttempt =
  | (QuizAttemptBase & {
      type: "practice";
      moduleId: string;
    })
  | (QuizAttemptBase & {
      type: AssessmentPhase;
    });

export type ModuleScore = {
  moduleId: string;
  correctCount: number;
  questionCount: number;
};

export type AssessmentResult = {
  id: string;
  participantId: string;
  phase: AssessmentPhase;
  attemptId: string;
  correctCount: number;
  questionCount: number;
  /** Whole-number percentage from 0 to 100. */
  percentage: number;
  byModule: readonly ModuleScore[];
  completedAt: IsoDateTime;
};

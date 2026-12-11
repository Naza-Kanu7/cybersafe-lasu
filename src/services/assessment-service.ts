import type { AssessmentPhase, AssessmentResult, ModuleScore } from "@/types/assessment";
import type { Consent, MainDevice, ParticipantProfile, StudyLevel } from "@/types/participant";

/** Answers from the consent page. The service assigns the participant id. */
export type ParticipationInput = {
  noticeVersion: string;
  faculty: string;
  level: StudyLevel;
  priorTraining: boolean;
  mainDevice: MainDevice;
};

/** Consent and profile stored for one anonymous participant. */
export type Participation = {
  participantId: string;
  consent: Consent;
  profile: ParticipantProfile;
};

/** Scores for one pre or post sitting. The service assigns the participant and the result id. */
export type RecordAssessmentResultInput = {
  phase: AssessmentPhase;
  attemptId: string;
  correctCount: number;
  questionCount: number;
  byModule: readonly ModuleScore[];
};

/**
 * Pre/post evaluation records.
 * Consent, the participant profile, and assessment results are stored here.
 * The local implementation uses localStorage and creates an anonymous participant id.
 */
export interface AssessmentService {
  /** This browser's consent and profile, or null if the learner has not agreed. */
  getCurrentParticipation(): Promise<Participation | null>;
  /**
   * Stores an accepted consent and profile.
   * The first save creates an anonymous participant id and reuses it after that.
   */
  recordParticipation(input: ParticipationInput): Promise<Participation>;
  /**
   * The saved pre or post result for the current participant.
   * Returns null when there is no consent, or no result for that phase.
   */
  getResult(phase: AssessmentPhase): Promise<AssessmentResult | null>;
  /**
   * Saves a pre or post result for the current participant.
   * The first pre result is kept. A later pre submission returns that result.
   * A post result replaces the previous post result.
   */
  recordResult(input: RecordAssessmentResultInput): Promise<AssessmentResult>;
}

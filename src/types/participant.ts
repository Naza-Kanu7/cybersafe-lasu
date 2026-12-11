import type { IsoDateTime } from "@/types/common";

/** Year of study at LASU, including postgraduate students. */
export type StudyLevel =
  | "100"
  | "200"
  | "300"
  | "400"
  | "500"
  | "postgraduate";

/** Device the student uses most for schoolwork. */
export type MainDevice = "phone" | "tablet" | "laptop" | "desktop";

export type ParticipantProfile = {
  participantId: string;
  /** Faculty or school name. */
  faculty: string;
  level: StudyLevel;
  /** Whether the student has taken cybersecurity training before. */
  priorTraining: boolean;
  mainDevice: MainDevice;
  updatedAt: IsoDateTime;
};

export type Consent = {
  participantId: string;
  /** Identifier of the privacy notice text the learner was shown. */
  noticeVersion: string;
  accepted: boolean;
  recordedAt: IsoDateTime;
};

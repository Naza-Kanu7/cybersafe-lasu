export type UserRole = "student" | "admin";

export type User = {
  id: string;
  name: string;
  email: string;
  /** Digits only. Used to stop the same student registering twice. */
  matricNumber: string;
  role: UserRole;
  /**
   * Study id shared with progress, consent, assessments, and the survey.
   * Guest records are merged by moving them onto this id.
   */
  participantId: string;
};

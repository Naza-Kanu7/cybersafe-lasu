import type { User } from "@/types/user";

/** Fields collected on the register form. The service normalises email and matric number. */
export type RegisterInput = {
  name: string;
  email: string;
  matricNumber: string;
  password: string;
};

export type LoginInput = {
  email: string;
  password: string;
};

/** Name and matric number for the signed-in student. Email is unchanged. */
export type UpdateProfileInput = {
  name: string;
  matricNumber: string;
};

export type ChangePasswordInput = {
  currentPassword: string;
  newPassword: string;
};

export type ForgotPasswordInput = {
  email: string;
};

/**
 * Account session for a student.
 * The local implementation stores users in this browser.
 * A NestJS client can replace these methods.
 * requestPasswordReset does not send email or change a password in the mock.
 */
export interface AuthService {
  register(input: RegisterInput): Promise<User>;
  login(input: LoginInput): Promise<User>;
  logout(): Promise<void>;
  /** The signed-in student, or null when this browser has no session. */
  getCurrentUser(): Promise<User | null>;
  /** Updates the signed-in student's name and matric number. */
  updateProfile(input: UpdateProfileInput): Promise<User>;
  /** Replaces the signed-in student's password. The session stays open. */
  changePassword(input: ChangePasswordInput): Promise<void>;
  /**
   * Mock password reset. Validates the LASU email and resolves.
   * It does not reveal whether an account exists, send email, or change a password.
   */
  requestPasswordReset(input: ForgotPasswordInput): Promise<void>;
}

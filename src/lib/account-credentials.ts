import { authFieldErrors } from "@/data/auth";
import {
  checkPasswordRequirements,
  measurePasswordStrength,
  type RequirementCheck,
} from "@/lib/password-strength";
import type { PasswordRequirement } from "@/types/scenario";

const EMAIL =
  /^[a-z0-9](?:[a-z0-9._%+-]{0,62}[a-z0-9])?@(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,}$/i;

const MATRIC_NUMBER = /^\d{8,12}$/;

const FULL_NAME = /^[\p{L}][\p{L}'’.-]*(?:\s+[\p{L}][\p{L}'’.-]*)+$/u;

const PASSWORD_MAX = 128;

/** Shown on the register form and enforced again by the auth service. */
export const ACCOUNT_PASSWORD_RULES: readonly PasswordRequirement[] = [
  { type: "min-length", length: 12, label: "At least 12 characters" },
  { type: "uppercase", label: "An uppercase letter" },
  { type: "lowercase", label: "A lowercase letter" },
  { type: "digit", label: "A number" },
  {
    type: "excludes",
    fragments: ["password", "lasu", "qwerty", "123456"],
    label: "Leaves out password, lasu, qwerty, and 123456",
  },
];

export const MATRIC_IN_PASSWORD_LABEL = "Leaves out your matric number";
export const PASSWORD_STRENGTH_LABEL = "Rated Good or Strong";

export function normalizeFullName(value: string): string {
  return value.trim().replace(/\s+/g, " ");
}

export function isFullName(value: string): boolean {
  const name = normalizeFullName(value);
  return name.length >= 3 && name.length <= 80 && FULL_NAME.test(name);
}

export function normalizeEmail(value: string): string {
  return value.trim().toLowerCase();
}

export function isEmailAddress(value: string): boolean {
  const email = normalizeEmail(value);
  return email.length <= 254 && EMAIL.test(email);
}

export function normalizeMatric(value: string): string {
  return value.trim().replace(/\s+/g, "");
}

export function isMatricNumber(value: string): boolean {
  return MATRIC_NUMBER.test(normalizeMatric(value));
}

export function accountPasswordChecks(
  password: string,
  matricNumber: string,
): readonly RequirementCheck[] {
  const checks: RequirementCheck[] = [
    ...checkPasswordRequirements(password, ACCOUNT_PASSWORD_RULES),
  ];
  const matric = normalizeMatric(matricNumber);
  if (matric.length >= 4) {
    checks.push({
      label: MATRIC_IN_PASSWORD_LABEL,
      met: password.length > 0 && !password.toLowerCase().includes(matric.toLowerCase()),
    });
  }
  checks.push({
    label: PASSWORD_STRENGTH_LABEL,
    met: measurePasswordStrength(password).score >= 3,
  });
  return checks;
}

/** First password rule that fails, or null when the password can be stored. */
export function accountPasswordProblem(password: string, matricNumber: string): string | null {
  if (/[\u0000-\u001F\u007F]/.test(password)) {
    return authFieldErrors.passwordControls;
  }
  if (password.length > PASSWORD_MAX) {
    return authFieldErrors.passwordLong;
  }
  if (password !== password.trim() && password.trim().length > 0) {
    return authFieldErrors.passwordEdge;
  }

  const unmet = accountPasswordChecks(password, matricNumber).find((check) => !check.met);
  if (!unmet) {
    return null;
  }

  const label = `${unmet.label.charAt(0).toLowerCase()}${unmet.label.slice(1)}`;
  return `Password needs: ${label}.`;
}

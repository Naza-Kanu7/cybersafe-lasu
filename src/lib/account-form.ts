import { z } from "zod";
import { authFieldErrors } from "@/data/auth";
import {
  accountPasswordProblem,
  isFullName,
  isEmailAddress,
  isMatricNumber,
  normalizeFullName,
  normalizeEmail,
  normalizeMatric,
} from "@/lib/account-credentials";
import type {
  ChangePasswordInput,
  ForgotPasswordInput,
  UpdateProfileInput,
} from "@/services/auth-service";

export const profileFormSchema = z
  .object({
    name: z.string(),
    matricNumber: z.string(),
  })
  .superRefine((value, ctx) => {
    if (!isFullName(value.name)) {
      ctx.addIssue({ code: "custom", message: authFieldErrors.name, path: ["name"] });
    }
    if (!isMatricNumber(value.matricNumber)) {
      ctx.addIssue({ code: "custom", message: authFieldErrors.matric, path: ["matricNumber"] });
    }
  });

export type ProfileFormValues = z.infer<typeof profileFormSchema>;

export const forgotPasswordFormSchema = z
  .object({
    email: z.string(),
  })
  .superRefine((value, ctx) => {
    if (!isEmailAddress(value.email)) {
      ctx.addIssue({ code: "custom", message: authFieldErrors.email, path: ["email"] });
    }
  });

export type ForgotPasswordFormValues = z.infer<typeof forgotPasswordFormSchema>;

export type ChangePasswordFormValues = {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
};

/** Password rules use the matric number already saved on the account. */
export function changePasswordFormSchema(matricNumber: string) {
  return z
    .object({
      currentPassword: z.string(),
      newPassword: z.string(),
      confirmPassword: z.string(),
    })
    .superRefine((value, ctx) => {
      if (value.currentPassword.length === 0) {
        ctx.addIssue({
          code: "custom",
          message: authFieldErrors.currentPasswordRequired,
          path: ["currentPassword"],
        });
      }

      const passwordProblem = accountPasswordProblem(value.newPassword, matricNumber);
      if (passwordProblem) {
        ctx.addIssue({ code: "custom", message: passwordProblem, path: ["newPassword"] });
      } else if (value.newPassword === value.currentPassword) {
        ctx.addIssue({
          code: "custom",
          message: authFieldErrors.passwordUnchanged,
          path: ["newPassword"],
        });
      }

      if (value.confirmPassword.length === 0 || value.newPassword !== value.confirmPassword) {
        ctx.addIssue({
          code: "custom",
          message: authFieldErrors.confirmPassword,
          path: ["confirmPassword"],
        });
      }
    });
}

export function toUpdateProfileInput(values: ProfileFormValues): UpdateProfileInput {
  if (!isFullName(values.name) || !isMatricNumber(values.matricNumber)) {
    throw new Error("Profile form values failed validation.");
  }

  return {
    name: normalizeFullName(values.name),
    matricNumber: normalizeMatric(values.matricNumber),
  };
}

export function toChangePasswordInput(
  values: ChangePasswordFormValues,
  matricNumber: string,
): ChangePasswordInput {
  const passwordProblem = accountPasswordProblem(values.newPassword, matricNumber);
  if (
    values.currentPassword.length === 0 ||
    passwordProblem ||
    values.newPassword === values.currentPassword ||
    values.confirmPassword.length === 0 ||
    values.newPassword !== values.confirmPassword
  ) {
    throw new Error("Password form values failed validation.");
  }

  return {
    currentPassword: values.currentPassword,
    newPassword: values.newPassword,
  };
}

export function toForgotPasswordInput(values: ForgotPasswordFormValues): ForgotPasswordInput {
  if (!isEmailAddress(values.email)) {
    throw new Error("Forgot-password form values failed validation.");
  }

  return { email: normalizeEmail(values.email) };
}

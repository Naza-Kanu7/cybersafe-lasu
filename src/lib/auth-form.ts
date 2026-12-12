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
import type { LoginInput, RegisterInput } from "@/services/auth-service";

export const registerFormSchema = z
  .object({
    name: z.string(),
    email: z.string(),
    matricNumber: z.string(),
    password: z.string(),
    confirmPassword: z.string(),
  })
  .superRefine((value, ctx) => {
    if (!isFullName(value.name)) {
      ctx.addIssue({ code: "custom", message: authFieldErrors.name, path: ["name"] });
    }
    if (!isEmailAddress(value.email)) {
      ctx.addIssue({ code: "custom", message: authFieldErrors.email, path: ["email"] });
    }
    if (!isMatricNumber(value.matricNumber)) {
      ctx.addIssue({ code: "custom", message: authFieldErrors.matric, path: ["matricNumber"] });
    }

    const passwordProblem = accountPasswordProblem(value.password, value.matricNumber);
    if (passwordProblem) {
      ctx.addIssue({ code: "custom", message: passwordProblem, path: ["password"] });
    }
    if (value.confirmPassword.length === 0 || value.password !== value.confirmPassword) {
      ctx.addIssue({
        code: "custom",
        message: authFieldErrors.confirmPassword,
        path: ["confirmPassword"],
      });
    }
  });

export type RegisterFormValues = z.infer<typeof registerFormSchema>;

export const loginFormSchema = z
  .object({
    email: z.string(),
    password: z.string(),
  })
  .superRefine((value, ctx) => {
    if (!isEmailAddress(value.email)) {
      ctx.addIssue({ code: "custom", message: authFieldErrors.email, path: ["email"] });
    }
    if (value.password.length === 0) {
      ctx.addIssue({
        code: "custom",
        message: authFieldErrors.passwordRequired,
        path: ["password"],
      });
    }
  });

export type LoginFormValues = z.infer<typeof loginFormSchema>;

export function toRegisterInput(values: RegisterFormValues): RegisterInput {
  if (
    !isFullName(values.name) ||
    !isEmailAddress(values.email) ||
    !isMatricNumber(values.matricNumber) ||
    accountPasswordProblem(values.password, values.matricNumber) ||
    values.confirmPassword.length === 0 ||
    values.password !== values.confirmPassword
  ) {
    throw new Error("Registration form values failed validation.");
  }

  return {
    name: normalizeFullName(values.name),
    email: normalizeEmail(values.email),
    matricNumber: normalizeMatric(values.matricNumber),
    password: values.password,
  };
}

export function toLoginInput(values: LoginFormValues): LoginInput {
  if (!isEmailAddress(values.email) || values.password.length === 0) {
    throw new Error("Login form values failed validation.");
  }

  return {
    email: normalizeEmail(values.email),
    password: values.password,
  };
}

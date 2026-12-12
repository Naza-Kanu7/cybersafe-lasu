"use client";

import { useId, useState, type ReactNode } from "react";
import type { UseFormRegisterReturn } from "react-hook-form";
import { Eye, EyeOff } from "lucide-react";
import { authCopy } from "@/data/auth";
import { cn } from "@/lib/utils";

export const controlClass =
  "h-11 w-full rounded-md border border-input bg-card px-3 text-base text-foreground outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring aria-invalid:border-destructive";

const authFieldClass =
  "h-11 w-full rounded-xl border border-input bg-card px-3.5 text-base text-foreground shadow-xs outline-none transition-[border-color,box-shadow] placeholder:text-neutral-600 focus-visible:border-primary focus-visible:ring-4 focus-visible:ring-primary/20 aria-invalid:border-destructive aria-invalid:ring-4 aria-invalid:ring-destructive/15";

type FieldVariant = "default" | "auth";

export function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) {
    return null;
  }

  return (
    <p id={id} className="mt-1 text-sm text-destructive">
      {message}
    </p>
  );
}

type TextFieldProps = {
  label: string;
  hint?: string;
  placeholder?: string;
  type?: "text" | "email";
  inputMode?: "text" | "email" | "numeric";
  autoComplete: string;
  error?: string;
  registration: UseFormRegisterReturn;
  variant?: FieldVariant;
};

export function TextField({
  label,
  hint,
  placeholder,
  type = "text",
  inputMode,
  autoComplete,
  error,
  registration,
  variant = "default",
}: TextFieldProps) {
  const id = useId();
  const hintId = useId();
  const errorId = useId();
  const describedBy = [hint ? hintId : null, error ? errorId : null].filter(Boolean).join(" ");

  return (
    <div>
      <label htmlFor={id} className={variant === "auth" ? "text-sm font-medium" : "text-base font-medium"}>
        {label}
      </label>
      {hint ? (
        <p id={hintId} className="mt-1 text-sm leading-6 text-muted-foreground">
          {hint}
        </p>
      ) : null}
      <input
        {...registration}
        id={id}
        type={type}
        inputMode={inputMode}
        placeholder={placeholder}
        autoComplete={autoComplete}
        spellCheck={false}
        autoCapitalize="off"
        aria-required="true"
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy || undefined}
        className={cn("mt-2", variant === "auth" ? authFieldClass : controlClass)}
      />
      <FieldError id={errorId} message={error} />
    </div>
  );
}

type PasswordFieldProps = {
  label: string;
  autoComplete: string;
  error?: string;
  registration: UseFormRegisterReturn;
  describedBy?: string;
  variant?: FieldVariant;
  headerAction?: ReactNode;
};

export function PasswordField({
  label,
  autoComplete,
  error,
  registration,
  describedBy,
  variant = "default",
  headerAction,
}: PasswordFieldProps) {
  const [visible, setVisible] = useState(false);
  const id = useId();
  const errorId = useId();
  const described = [describedBy, error ? errorId : null].filter(Boolean).join(" ");

  return (
    <div>
      <div className={headerAction ? "flex items-center justify-between gap-3" : undefined}>
        <label htmlFor={id} className={variant === "auth" ? "text-sm font-medium" : "text-base font-medium"}>
          {label}
        </label>
        {headerAction}
      </div>
      <div className="relative mt-2">
        <input
          {...registration}
          id={id}
          type={visible ? "text" : "password"}
          autoComplete={autoComplete}
          spellCheck={false}
          autoCapitalize="off"
          aria-required="true"
          aria-invalid={error ? true : undefined}
          aria-describedby={described || undefined}
          className={cn(
            variant === "auth" ? authFieldClass : controlClass,
            variant === "auth" ? "pr-24" : "pr-20",
          )}
        />
        <button
          type="button"
          className={
            variant === "auth"
              ? "absolute inset-y-0 right-0 inline-flex h-11 items-center gap-1.5 rounded-xl px-2.5 text-sm font-medium whitespace-nowrap text-primary outline-none hover:bg-lasu-blue-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring active:bg-lasu-blue-100"
              : "absolute top-0 right-0 inline-flex h-11 min-w-11 items-center justify-center rounded-xl px-3 text-sm font-medium text-primary outline-none hover:bg-lasu-blue-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring active:bg-lasu-blue-100"
          }
          aria-pressed={visible}
          aria-label={`${visible ? authCopy.hidePassword : authCopy.showPassword} ${label}`}
          onClick={() => setVisible((current) => !current)}
        >
          {variant === "auth" ? (
            visible ? (
              <EyeOff className="size-4" aria-hidden="true" />
            ) : (
              <Eye className="size-4" aria-hidden="true" />
            )
          ) : null}
          {visible ? authCopy.hidePassword : authCopy.showPassword}
        </button>
      </div>
      <FieldError id={errorId} message={error} />
    </div>
  );
}

"use client";

import { useId, useState } from "react";
import type { UseFormRegisterReturn } from "react-hook-form";
import { authCopy } from "@/data/auth";

export const controlClass =
  "h-11 w-full rounded-md border border-input bg-card px-3 text-base text-foreground outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring aria-invalid:border-destructive";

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
  type?: "text" | "email";
  inputMode?: "text" | "email" | "numeric";
  autoComplete: string;
  error?: string;
  registration: UseFormRegisterReturn;
};

export function TextField({
  label,
  hint,
  type = "text",
  inputMode,
  autoComplete,
  error,
  registration,
}: TextFieldProps) {
  const id = useId();
  const hintId = useId();
  const errorId = useId();
  const describedBy = [hint ? hintId : null, error ? errorId : null].filter(Boolean).join(" ");

  return (
    <div>
      <label htmlFor={id} className="text-base font-medium">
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
        autoComplete={autoComplete}
        spellCheck={false}
        autoCapitalize="off"
        aria-required="true"
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy || undefined}
        className={`mt-2 ${controlClass}`}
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
};

export function PasswordField({
  label,
  autoComplete,
  error,
  registration,
  describedBy,
}: PasswordFieldProps) {
  const [visible, setVisible] = useState(false);
  const id = useId();
  const errorId = useId();
  const described = [describedBy, error ? errorId : null].filter(Boolean).join(" ");

  return (
    <div>
      <label htmlFor={id} className="text-base font-medium">
        {label}
      </label>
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
          className={`${controlClass} pr-20`}
        />
        <button
          type="button"
          className="absolute top-0 right-0 inline-flex h-11 min-w-11 items-center justify-center px-3 text-sm font-medium text-primary outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          aria-pressed={visible}
          aria-label={`${visible ? authCopy.hidePassword : authCopy.showPassword} ${label}`}
          onClick={() => setVisible((current) => !current)}
        >
          {visible ? authCopy.hidePassword : authCopy.showPassword}
        </button>
      </div>
      <FieldError id={errorId} message={error} />
    </div>
  );
}

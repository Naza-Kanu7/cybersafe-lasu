"use client";

import { useId, type ReactNode } from "react";
import type { UseFormRegisterReturn } from "react-hook-form";
import { FieldError, controlClass } from "@/components/auth/auth-fields";

export const adminAreaClass =
  "mt-2 w-full rounded-md border border-input bg-card px-3 py-2 text-base leading-6 text-foreground outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring aria-invalid:border-destructive";

export function AdminSelect({
  label,
  hint,
  error,
  registration,
  children,
}: {
  label: string;
  hint?: string;
  error?: string;
  registration: UseFormRegisterReturn;
  children: ReactNode;
}) {
  const id = useId();
  const hintId = useId();
  const errorId = useId();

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
      <select
        {...registration}
        id={id}
        aria-invalid={error ? true : undefined}
        aria-describedby={[hint ? hintId : "", error ? errorId : ""].filter(Boolean).join(" ") || undefined}
        className={`mt-2 ${controlClass}`}
      >
        {children}
      </select>
      <FieldError id={errorId} message={error} />
    </div>
  );
}

export function AdminTextInput({
  label,
  hint,
  maxLength,
  error,
  registration,
  readOnly = false,
  inputMode,
}: {
  label: string;
  hint?: string;
  maxLength: number;
  error?: string;
  registration: UseFormRegisterReturn;
  readOnly?: boolean;
  inputMode?: "text" | "numeric";
}) {
  const id = useId();
  const hintId = useId();
  const errorId = useId();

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
        type="text"
        inputMode={inputMode}
        maxLength={maxLength}
        readOnly={readOnly}
        autoComplete="off"
        aria-required="true"
        aria-invalid={error ? true : undefined}
        aria-describedby={[hint ? hintId : "", error ? errorId : ""].filter(Boolean).join(" ") || undefined}
        className={`mt-2 ${controlClass}${readOnly ? " bg-muted" : ""}`}
      />
      <FieldError id={errorId} message={error} />
    </div>
  );
}

export function AdminTextArea({
  label,
  hint,
  maxLength,
  rows,
  error,
  registration,
  onValueChange,
}: {
  label: string;
  hint?: string;
  maxLength: number;
  rows: number;
  error?: string;
  registration: UseFormRegisterReturn;
  onValueChange?: (value: string) => void;
}) {
  const id = useId();
  const hintId = useId();
  const errorId = useId();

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
      <textarea
        {...registration}
        id={id}
        rows={rows}
        maxLength={maxLength}
        aria-required="true"
        aria-invalid={error ? true : undefined}
        aria-describedby={[hint ? hintId : "", error ? errorId : ""].filter(Boolean).join(" ") || undefined}
        className={adminAreaClass}
        onChange={(event) => {
          void registration.onChange(event);
          onValueChange?.(event.target.value);
        }}
      />
      <FieldError id={errorId} message={error} />
    </div>
  );
}

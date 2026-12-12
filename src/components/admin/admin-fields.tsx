"use client";

import { useId, type ReactNode } from "react";
import type { UseFormRegisterReturn } from "react-hook-form";
import { FieldError } from "@/components/auth/auth-fields";
import { cn } from "@/lib/utils";

export const adminControlClass =
  "h-11 w-full rounded-xl border border-input bg-card px-3.5 text-base text-foreground shadow-xs outline-none transition-[border-color,box-shadow] focus-visible:border-primary focus-visible:ring-4 focus-visible:ring-primary/20 aria-invalid:border-destructive aria-invalid:ring-4 aria-invalid:ring-destructive/15";

export const adminAreaClass =
  "w-full rounded-xl border border-input bg-card px-3.5 py-3 text-base leading-6 text-foreground shadow-xs outline-none transition-[border-color,box-shadow] focus-visible:border-primary focus-visible:ring-4 focus-visible:ring-primary/20 aria-invalid:border-destructive aria-invalid:ring-4 aria-invalid:ring-destructive/15";

export const adminFormClass =
  "flex scroll-mt-36 flex-col gap-6 rounded-2xl border border-border bg-card p-5 shadow-sm sm:p-6";

const labelClass = "text-sm font-medium";

export function AdminEditorHeading({ children }: { children: ReactNode }) {
  return (
    <div>
      <h2 className="font-heading text-xl font-semibold tracking-tight">{children}</h2>
      <div className="mt-3 h-1 w-10 rounded-full bg-lasu-gold" aria-hidden="true" />
    </div>
  );
}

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
      <label htmlFor={id} className={labelClass}>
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
        className={cn("mt-2", adminControlClass)}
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
      <label htmlFor={id} className={labelClass}>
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
        className={cn("mt-2", adminControlClass, readOnly && "bg-neutral-100 text-muted-foreground")}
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
      <label htmlFor={id} className={labelClass}>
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
        className={cn("mt-2", adminAreaClass)}
        onChange={(event) => {
          void registration.onChange(event);
          onValueChange?.(event.target.value);
        }}
      />
      <FieldError id={errorId} message={error} />
    </div>
  );
}

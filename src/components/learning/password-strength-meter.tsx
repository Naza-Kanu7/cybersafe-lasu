"use client";

import { useId } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { Check, Circle } from "lucide-react";
import { EASY_GUESSES, measurePasswordStrength, type PasswordStrength } from "@/lib/password-strength";
import { cn } from "@/lib/utils";

type PasswordStrengthMeterProps = {
  password: string;
};

type StrengthCheck = {
  id: string;
  label: string;
  met: boolean;
};

const barFill: Record<PasswordStrength["score"], string> = {
  0: "bg-muted",
  1: "bg-destructive",
  2: "bg-lasu-gold",
  3: "bg-primary/80",
  4: "bg-primary",
};

const labelTone: Record<PasswordStrength["score"], string> = {
  0: "text-muted-foreground",
  1: "text-destructive",
  2: "text-secondary-foreground",
  3: "text-primary",
  4: "text-primary",
};

export function PasswordStrengthMeter({ password }: PasswordStrengthMeterProps) {
  const strength = measurePasswordStrength(password);
  const checks = strengthChecklist(password);
  const labelId = useId();
  const reduce = useReducedMotion() === true;
  const width = `${(strength.score / 4) * 100}%`;

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-baseline justify-between gap-3">
        <p id={labelId} className="text-sm font-semibold">
          Strength
        </p>
        <p className={cn("text-sm font-semibold motion-safe:transition-colors", labelTone[strength.score])}>
          {strength.label}
        </p>
      </div>
      <div
        role="meter"
        aria-labelledby={labelId}
        aria-valuemin={0}
        aria-valuemax={4}
        aria-valuenow={strength.score}
        aria-valuetext={strength.label}
        className="relative h-3 overflow-hidden rounded-full bg-muted shadow-inner"
      >
        <motion.div
          aria-hidden="true"
          className={cn("h-full rounded-full", barFill[strength.score])}
          initial={false}
          animate={{ width }}
          transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 140, damping: 20 }}
        />
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 flex">
          {[0, 1, 2].map((tick) => (
            <span key={tick} className="h-full flex-1 border-r-2 border-background" />
          ))}
          <span className="h-full flex-1" />
        </div>
      </div>
      <p aria-live="polite" className="text-sm leading-6 text-muted-foreground">
        {strength.detail}
      </p>
      <ul aria-label="Strength checklist" aria-live="polite" className="flex flex-col gap-1.5">
        {checks.map((check) => (
          <li key={check.id} className="flex items-center gap-2 text-sm leading-6">
            <span
              aria-hidden="true"
              className={cn(
                "flex size-5 shrink-0 items-center justify-center rounded-full motion-safe:transition-colors",
                check.met ? "bg-success-100 text-success-800" : "bg-muted text-muted-foreground",
              )}
            >
              {check.met ? <Check className="size-3.5" /> : <Circle className="size-3" />}
            </span>
            <span className="sr-only">{check.met ? "Met. " : "Not yet. "}</span>
            <span className={cn(check.met ? "text-foreground" : "text-muted-foreground")}>{check.label}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function strengthChecklist(password: string): readonly StrengthCheck[] {
  const value = password.trim();
  const length = Array.from(value).length;
  const words =
    value === "" ? 0 : value.split(/\s+/).filter((word) => /\p{L}{2,}/u.test(word)).length;
  const easyGuess = EASY_GUESSES.some((fragment) => value.toLowerCase().includes(fragment));

  return [
    { id: "length", label: "At least 12 characters", met: length >= 12 },
    { id: "words", label: "At least 4 words", met: words >= 4 },
    { id: "guess", label: "Leaves out easy guesses", met: value !== "" && !easyGuess },
  ];
}

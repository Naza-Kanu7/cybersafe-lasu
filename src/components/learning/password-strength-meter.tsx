"use client";

import { useId } from "react";
import { measurePasswordStrength, type PasswordStrength } from "@/lib/password-strength";
import { cn } from "@/lib/utils";

type PasswordStrengthMeterProps = {
  password: string;
};

const segmentFill: Record<PasswordStrength["score"], string> = {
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
  const labelId = useId();

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-baseline justify-between gap-3">
        <p id={labelId} className="text-sm font-semibold">
          Strength
        </p>
        <p className={cn("text-sm font-semibold", labelTone[strength.score])}>{strength.label}</p>
      </div>
      <div
        role="meter"
        aria-labelledby={labelId}
        aria-valuemin={0}
        aria-valuemax={4}
        aria-valuenow={strength.score}
        aria-valuetext={strength.label}
        className="flex gap-1.5"
      >
        {[1, 2, 3, 4].map((segment) => (
          <span
            key={segment}
            aria-hidden="true"
            className={cn(
              "h-2 flex-1 rounded-full",
              segment <= strength.score ? segmentFill[strength.score] : "bg-muted",
            )}
          />
        ))}
      </div>
      <p aria-live="polite" className="text-sm leading-6 text-muted-foreground">
        {strength.detail}
      </p>
    </div>
  );
}

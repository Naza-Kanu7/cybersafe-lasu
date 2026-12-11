"use client";

import { accountPasswordChecks } from "@/lib/account-credentials";
import { PasswordStrengthMeter } from "@/components/learning/password-strength-meter";
import { cn } from "@/lib/utils";

type PasswordRequirementsProps = {
  id: string;
  password: string;
  matricNumber: string;
};

export function PasswordRequirements({ id, password, matricNumber }: PasswordRequirementsProps) {
  const checks = accountPasswordChecks(password, matricNumber);

  return (
    <div id={id} className="flex flex-col gap-3">
      <ul aria-label="Password requirements" className="flex flex-col gap-1">
        {checks.map((check) => (
          <li key={check.label} className="text-sm leading-6">
            <span className={cn("font-medium", check.met ? "text-primary" : "text-muted-foreground")}>
              {check.met ? "Met" : "Not yet"}
            </span>
            <span className="text-foreground"> {check.label}</span>
          </li>
        ))}
      </ul>
      <PasswordStrengthMeter password={password} />
    </div>
  );
}

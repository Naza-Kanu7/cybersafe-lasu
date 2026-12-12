import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

const tones = {
  danger: "border-danger-200 bg-danger-50 text-danger",
  success: "border-success-200 bg-success-50 text-success-800",
} as const;

type NoticeProps = {
  tone: keyof typeof tones;
  role?: "alert" | "status";
  id?: string;
  children: ReactNode;
  className?: string;
};

/** Boxed status or error text, using the same radius and status colours on every page. */
export function Notice({ tone, role = "status", id, children, className }: NoticeProps) {
  return (
    <p
      id={id}
      role={role}
      className={cn("rounded-xl border px-4 py-3 text-sm leading-6", tones[tone], className)}
    >
      {children}
    </p>
  );
}

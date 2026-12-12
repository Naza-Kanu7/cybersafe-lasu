"use client";

import type { ReactNode } from "react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

type StatCardProps = {
  label: string;
  value: ReactNode;
  hint?: string;
  icon?: ReactNode;
  tone?: "default" | "gold";
  className?: string;
  children?: ReactNode;
};

export function StatCard({
  label,
  value,
  hint,
  icon,
  tone = "default",
  className,
  children,
}: StatCardProps) {
  return (
    <motion.article
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      className={cn(
        "flex flex-col gap-3 rounded-2xl border bg-card p-5 shadow-sm transition-shadow hover:shadow-md",
        tone === "gold" ? "border-lasu-gold" : "border-border",
        className,
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <p className="text-sm font-medium text-muted-foreground">{label}</p>
        {icon ? (
          <span
            className={cn(
              "flex size-9 shrink-0 items-center justify-center rounded-xl",
              tone === "gold"
                ? "bg-lasu-gold-100 text-lasu-gold-800"
                : "bg-lasu-blue-50 text-primary",
            )}
          >
            {icon}
          </span>
        ) : null}
      </div>
      <p className="font-heading text-3xl font-semibold tracking-tight text-foreground tabular-nums">
        {value}
      </p>
      {hint ? <p className="text-sm leading-6 text-muted-foreground">{hint}</p> : null}
      {children}
    </motion.article>
  );
}

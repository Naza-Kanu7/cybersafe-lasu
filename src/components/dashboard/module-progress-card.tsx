"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ModuleIconBadge } from "@/components/module-icon";
import { RingProgress } from "@/components/learning/ring-progress";
import { StatusChip } from "@/components/learning/status-chip";
import type { DashboardModuleCard } from "@/lib/dashboard";
import { moduleAccents } from "@/lib/module-accent";
import { lessonMeta } from "@/lib/module-meta";
import { cn } from "@/lib/utils";

const MotionLink = motion.create(Link);

export function ModuleProgressCard({ courseModule }: { courseModule: DashboardModuleCard }) {
  const accent = moduleAccents[courseModule.icon];

  return (
    <MotionLink
      href={courseModule.href}
      whileHover={{ y: -3 }}
      whileTap={{ scale: 0.99 }}
      transition={{ duration: 0.2 }}
      className={cn(
        "group relative flex h-full flex-col gap-4 overflow-hidden rounded-2xl border bg-card p-5 pl-6 shadow-sm outline-none transition-shadow hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring active:shadow-xs",
        courseModule.kind === "mini" ? "border-lasu-gold" : "border-border",
      )}
    >
      <span className={cn("absolute inset-y-0 left-0 w-1.5", accent.bar)} aria-hidden="true" />
      <span
        className={cn(
          "pointer-events-none absolute inset-x-0 top-0 h-16 bg-gradient-to-b to-transparent",
          accent.wash,
        )}
        aria-hidden="true"
      />
      <span className="relative flex flex-wrap items-center gap-2">
        <StatusChip status={courseModule.status} label={courseModule.statusLabel} />
        <span className="text-sm font-semibold text-primary">{courseModule.label}</span>
      </span>
      <span className="relative flex items-start justify-between gap-3">
        <span className="min-w-0">
          <ModuleIconBadge icon={courseModule.icon} className={cn("size-11 rounded-xl", accent.icon)} />
          <h3 className="mt-3 text-lg font-semibold tracking-tight">{courseModule.title}</h3>
        </span>
        <RingProgress
          value={courseModule.percentage}
          label="Progress"
          valueText={`${courseModule.completedSteps} of ${courseModule.totalSteps} steps`}
          toneClassName={accent.ring}
        />
      </span>
      <p className="relative text-sm text-muted-foreground">
        {lessonMeta(courseModule.lessonCount, courseModule.estimatedMinutes)}
      </p>
      <p className="relative line-clamp-3 text-sm leading-6 text-muted-foreground">
        {courseModule.description}
      </p>
    </MotionLink>
  );
}

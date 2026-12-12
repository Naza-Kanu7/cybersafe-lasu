"use client";

import Link from "next/link";
import { BookOpen, Clock } from "lucide-react";
import { motion } from "framer-motion";
import { ModuleIconBadge } from "@/components/module-icon";
import { EmptyState } from "@/components/layout/empty-state";
import { Notice } from "@/components/layout/notice";
import { Skeleton } from "@/components/layout/skeleton";
import { RingProgress } from "@/components/learning/ring-progress";
import { StatusChip, type LearningStatus } from "@/components/learning/status-chip";
import { useLearningProgress } from "@/hooks/use-learning-progress";
import { modulePath } from "@/lib/learning-paths";
import { moduleAccents } from "@/lib/module-accent";
import { moduleStatus, moduleStepProgress } from "@/lib/module-progress";
import type { ModuleCardData } from "@/lib/module-view";
import { cn } from "@/lib/utils";

type ModuleCatalogueProps = {
  modules: readonly ModuleCardData[];
};

const MotionLink = motion.create(Link);

export function ModuleCatalogue({ modules }: ModuleCatalogueProps) {
  const { ready, loadError, overall } = useLearningProgress();
  const waiting = !ready && loadError === null;

  if (modules.length === 0) {
    return (
      <EmptyState
        icon={<BookOpen className="size-5" aria-hidden="true" />}
        title="No modules are available yet"
        description="The course has no modules to open. Check back when the catalogue is published."
      />
    );
  }

  return (
    <div>
      {loadError ? (
        <Notice tone="danger" role="alert" className="mb-4">
          {loadError}
        </Notice>
      ) : null}
      <ul className="grid list-none gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {modules.map((module) => {
          const status = ready ? moduleStatus(overall, module.id) : undefined;
          const steps = moduleStepProgress(status, module.lessonCount);
          const cardStatus: LearningStatus | null = !ready
            ? null
            : status?.completed
              ? "complete"
              : steps.completed > 0
                ? "in-progress"
                : "not-started";

          return (
            <li key={module.id} className="h-full">
              <CatalogueCard
                module={module}
                waiting={waiting}
                percentage={ready ? steps.percentage : 0}
                valueText={
                  ready ? `${steps.completed} of ${steps.total} steps` : "Loading"
                }
                status={cardStatus}
              />
            </li>
          );
        })}
      </ul>
    </div>
  );
}

function CatalogueCard({
  module,
  waiting,
  percentage,
  valueText,
  status,
}: {
  module: ModuleCardData;
  waiting: boolean;
  percentage: number;
  valueText: string;
  status: LearningStatus | null;
}) {
  const accent = moduleAccents[module.icon];
  const statusLabel =
    status === "complete" ? "Complete" : status === "in-progress" ? "In progress" : "Not started";

  return (
    <MotionLink
      href={modulePath(module.id)}
      whileHover={{ y: -3 }}
      whileTap={{ scale: 0.99 }}
      transition={{ duration: 0.2 }}
      className={cn(
        "relative flex h-full flex-col gap-4 overflow-hidden rounded-2xl border bg-card p-5 pl-6 shadow-sm outline-none transition-shadow hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring active:shadow-xs",
        module.kind === "mini" ? "border-lasu-gold" : "border-border",
      )}
    >
      <span className={cn("absolute inset-y-0 left-0 w-1.5", accent.bar)} aria-hidden="true" />
      <span
        className={cn(
          "pointer-events-none absolute inset-x-0 top-0 h-24 bg-gradient-to-b to-transparent",
          accent.wash,
        )}
        aria-hidden="true"
      />
      <span className="relative flex items-start justify-between gap-3">
        <ModuleIconBadge icon={module.icon} className={cn("size-11 rounded-xl", accent.icon)} />
        {waiting ? (
          <Skeleton className="size-[4.5rem] rounded-full" />
        ) : (
          <RingProgress
            value={percentage}
            label="Progress"
            valueText={valueText}
            toneClassName={accent.ring}
          />
        )}
      </span>
      <span className="relative flex flex-wrap items-center gap-2">
        <span
          className={cn(
            "rounded-full px-2.5 py-1 text-xs font-semibold",
            module.kind === "mini"
              ? "bg-lasu-gold-100 text-lasu-gold-800"
              : "bg-muted text-muted-foreground",
          )}
        >
          {module.label}
        </span>
        {status ? <StatusChip status={status} label={statusLabel} /> : null}
      </span>
      <h2 className="relative text-lg font-semibold tracking-tight">{module.title}</h2>
      <p className="relative line-clamp-3 text-sm leading-6 text-muted-foreground">{module.description}</p>
      <p className="relative mt-auto flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted-foreground">
        <span className="inline-flex items-center gap-1.5">
          <BookOpen className="size-4 shrink-0" aria-hidden="true" />
          {module.lessonCount === 1 ? "1 lesson" : `${module.lessonCount} lessons`}
        </span>
        <span className="inline-flex items-center gap-1.5">
          <Clock className="size-4 shrink-0" aria-hidden="true" />
          about {module.estimatedMinutes} min
        </span>
      </p>
    </MotionLink>
  );
}

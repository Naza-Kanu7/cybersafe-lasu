"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, BookOpen, Check, ChevronRight, ClipboardCheck, MessagesSquare } from "lucide-react";
import { ModuleIconBadge } from "@/components/module-icon";
import { RingProgress } from "@/components/learning/ring-progress";
import { StatusChip, type LearningStatus } from "@/components/learning/status-chip";
import { buttonVariants } from "@/components/ui/button";
import { EmptyState } from "@/components/layout/empty-state";
import { Notice } from "@/components/layout/notice";
import { SectionHeading } from "@/components/layout/section-heading";
import { useLearningProgress } from "@/hooks/use-learning-progress";
import { lessonPath, quizPath, scenarioPath } from "@/lib/learning-paths";
import { moduleAccents } from "@/lib/module-accent";
import { lessonMeta } from "@/lib/module-meta";
import { isLessonComplete, moduleStatus, moduleStepProgress } from "@/lib/module-progress";
import type { ModuleOverviewData } from "@/lib/module-view";
import { cn } from "@/lib/utils";
import type { Progress } from "@/types/progress";

type ModuleOverviewProps = {
  module: ModuleOverviewData;
};

const MotionLink = motion.create(Link);

const stepLinkClass =
  "group relative flex items-center gap-4 rounded-2xl border border-border bg-card p-4 shadow-sm outline-none transition-shadow hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring active:bg-lasu-blue-50 active:shadow-xs";

export function ModuleOverview({ module }: ModuleOverviewProps) {
  const { ready, loadError, overall, progress } = useLearningProgress();
  const status = ready ? moduleStatus(overall, module.id) : undefined;
  const steps = moduleStepProgress(status, module.lessonCount);
  const completedLessons = module.lessons.filter((lesson) =>
    isLessonComplete(progress, module.id, lesson.id),
  ).length;
  const accent = moduleAccents[module.icon];
  const learningStatus: LearningStatus | null = !ready
    ? null
    : status?.completed
      ? "complete"
      : steps.completed > 0
        ? "in-progress"
        : "not-started";
  const next = nextActivity(module, ready, progress, Boolean(status?.quizCompleted), Boolean(status?.scenarioCompleted));

  return (
    <div className="flex flex-col gap-10">
      <section className="overflow-hidden rounded-2xl border border-border bg-card shadow-md">
        <div
          className="h-1.5 bg-gradient-to-r from-primary via-lasu-blue-500 to-lasu-gold"
          aria-hidden="true"
        />
        <div className="grid gap-6 p-5 sm:p-8 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-center">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              {learningStatus ? (
                <StatusChip
                  status={learningStatus}
                  label={
                    learningStatus === "complete"
                      ? "Complete"
                      : learningStatus === "in-progress"
                        ? "In progress"
                        : "Not started"
                  }
                />
              ) : (
                <p role="status" className="text-sm text-muted-foreground">
                  Checking progress
                </p>
              )}
              <p className="text-sm font-semibold text-primary">{module.label}</p>
            </div>
            <div className="mt-4 flex items-start gap-4">
              <ModuleIconBadge icon={module.icon} className={cn("size-12 rounded-xl", accent.icon)} />
              <div className="min-w-0">
                <h1 className="font-heading text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
                  {module.title}
                </h1>
                <p className="mt-2 text-sm text-muted-foreground">
                  {lessonMeta(module.lessons.length, module.estimatedMinutes)}
                </p>
              </div>
            </div>
            <p className="mt-4 max-w-2xl text-base leading-7 text-muted-foreground">{module.description}</p>
          </div>
          <RingProgress
            value={ready ? steps.percentage : 0}
            size={104}
            stroke={8}
            label="Module progress"
            valueText={ready ? `${steps.completed} of ${steps.total} steps` : "Loading"}
            toneClassName={accent.ring}
            className="justify-self-start lg:justify-self-end"
          />
        </div>
        {next ? (
          <div className="flex flex-col gap-3 border-t border-border px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-8">
            <div className="min-w-0">
              <p className="text-sm font-semibold text-primary">{next.eyebrow}</p>
              <p className="font-semibold">{next.title}</p>
              <p className="mt-1 text-sm text-muted-foreground">
                {ready ? `${steps.completed} of ${steps.total} steps` : "Loading progress"}
              </p>
            </div>
            <Link
              href={next.href}
              className={cn(buttonVariants({ size: "lg" }), "h-11 w-full shrink-0 px-5 sm:w-auto")}
            >
              {next.action}
              <ArrowRight aria-hidden="true" />
            </Link>
          </div>
        ) : null}
      </section>

      {loadError ? (
        <Notice tone="danger" role="alert">
          {loadError}
        </Notice>
      ) : null}

      <section aria-labelledby="lessons-heading">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <SectionHeading
            id="lessons-heading"
            title="Lessons"
            description="Read them in order. Each one saves when you mark it complete."
          />
          <p className="text-sm text-muted-foreground">
            {ready ? `${completedLessons} of ${module.lessons.length} complete` : "Loading"}
          </p>
        </div>
        {module.lessons.length === 0 ? (
          <EmptyState
            className="mt-4"
            icon={<BookOpen className="size-5" aria-hidden="true" />}
            title="No lessons yet"
            description="This module has no lessons to read."
          />
        ) : (
          <ol className="relative mt-5 flex list-none flex-col gap-3 before:absolute before:top-6 before:bottom-6 before:left-9 before:w-px before:bg-border">
            {module.lessons.map((lesson) => {
              const complete = ready && isLessonComplete(progress, module.id, lesson.id);

              return (
                <li key={lesson.id}>
                  <MotionLink
                    href={lessonPath(module.id, lesson.id)}
                    whileHover={{ y: -2 }}
                    transition={{ duration: 0.2 }}
                    className={stepLinkClass}
                  >
                    <CompletionMark complete={complete} order={lesson.order} />
                    <span className="min-w-0 flex-1">
                      <span className="sr-only">{complete ? "Completed. " : "Not completed. "}</span>
                      <span className="block font-semibold">{lesson.title}</span>
                      <span className="mt-1 block text-sm text-muted-foreground">
                        {lesson.estimatedMinutes} min
                      </span>
                    </span>
                    <ChevronRight
                      aria-hidden="true"
                      className="size-5 shrink-0 text-muted-foreground transition-colors group-hover:text-primary"
                    />
                  </MotionLink>
                </li>
              );
            })}
          </ol>
        )}
      </section>

      <section aria-labelledby="practice-heading">
        <SectionHeading
          id="practice-heading"
          title="Quiz and scenario"
          description="Check the lesson, then practise the same decision in a short situation."
        />
        <ul className="mt-5 grid list-none gap-3 sm:grid-cols-2">
          <li>
            <MotionLink
              href={quizPath(module.id)}
              whileHover={{ y: -2 }}
              transition={{ duration: 0.2 }}
              className={cn(stepLinkClass, "h-full items-start")}
            >
              <ActivityIcon complete={ready && Boolean(status?.quizCompleted)}>
                <ClipboardCheck className="size-5" aria-hidden="true" />
              </ActivityIcon>
              <span className="min-w-0 flex-1">
                <span className="sr-only">
                  {ready && status?.quizCompleted ? "Completed. " : "Not completed. "}
                </span>
                <span className="block font-semibold">Practice quiz</span>
                <span className="mt-1 block text-sm leading-6 text-muted-foreground">
                  Check what you remember from the lessons.
                </span>
              </span>
              <ChevronRight
                aria-hidden="true"
                className="mt-0.5 size-5 shrink-0 text-muted-foreground transition-colors group-hover:text-primary"
              />
            </MotionLink>
          </li>
          <li>
            <MotionLink
              href={scenarioPath(module.id)}
              whileHover={{ y: -2 }}
              transition={{ duration: 0.2 }}
              className={cn(stepLinkClass, "h-full items-start")}
            >
              <ActivityIcon complete={ready && Boolean(status?.scenarioCompleted)}>
                <MessagesSquare className="size-5" aria-hidden="true" />
              </ActivityIcon>
              <span className="min-w-0 flex-1">
                <span className="sr-only">
                  {ready && status?.scenarioCompleted ? "Completed. " : "Not completed. "}
                </span>
                <span className="block font-semibold">Scenario</span>
                <span className="mt-1 block text-sm leading-6 text-muted-foreground">
                  Practise the decision in a short situation.
                </span>
              </span>
              <ChevronRight
                aria-hidden="true"
                className="mt-0.5 size-5 shrink-0 text-muted-foreground transition-colors group-hover:text-primary"
              />
            </MotionLink>
          </li>
        </ul>
      </section>
    </div>
  );
}

function nextActivity(
  module: ModuleOverviewData,
  ready: boolean,
  progress: Progress | null,
  quizCompleted: boolean,
  scenarioCompleted: boolean,
): { href: string; eyebrow: string; title: string; action: string } | null {
  const lesson = module.lessons.find((item) => !ready || !isLessonComplete(progress, module.id, item.id));

  if (lesson) {
    const started =
      ready && module.lessons.some((item) => isLessonComplete(progress, module.id, item.id));
    return {
      href: lessonPath(module.id, lesson.id),
      eyebrow: started ? "Up next" : "Start here",
      title: lesson.title,
      action: started ? "Continue" : "Start module",
    };
  }

  if (!ready || !quizCompleted) {
    return {
      href: quizPath(module.id),
      eyebrow: "Up next",
      title: "Practice quiz",
      action: "Take the quiz",
    };
  }

  if (!scenarioCompleted) {
    return {
      href: scenarioPath(module.id),
      eyebrow: "Up next",
      title: "Scenario",
      action: "Open the scenario",
    };
  }

  const first = module.lessons[0];
  if (!first) {
    return null;
  }

  return {
    href: lessonPath(module.id, first.id),
    eyebrow: "Module complete",
    title: first.title,
    action: "Review lessons",
  };
}

function CompletionMark({ complete, order }: { complete: boolean; order: number }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "relative z-10 flex size-10 shrink-0 items-center justify-center rounded-full text-sm font-semibold",
        complete ? "bg-success-700 text-success-foreground" : "border border-border bg-card text-muted-foreground",
      )}
    >
      {complete ? <Check className="size-5" /> : order}
    </span>
  );
}

function ActivityIcon({
  complete,
  children,
}: {
  complete: boolean;
  children: ReactNode;
}) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "flex size-11 shrink-0 items-center justify-center rounded-xl",
        complete ? "bg-success-700 text-success-foreground" : "bg-lasu-blue-50 text-primary",
      )}
    >
      {complete ? <Check className="size-5" /> : children}
    </span>
  );
}

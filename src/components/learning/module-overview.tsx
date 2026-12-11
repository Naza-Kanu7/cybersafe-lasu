"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { Check, ClipboardCheck, MessagesSquare } from "lucide-react";
import { ProgressBar } from "@/components/learning/progress-bar";
import { useLearningProgress } from "@/hooks/use-learning-progress";
import { lessonPath, quizPath, scenarioPath } from "@/lib/learning-paths";
import { isLessonComplete, moduleStatus, moduleStepProgress } from "@/lib/module-progress";
import type { ModuleOverviewData } from "@/lib/module-view";
import { cn } from "@/lib/utils";

type ModuleOverviewProps = {
  module: ModuleOverviewData;
};

const activityLinkClass =
  "flex items-start gap-3 rounded-xl border border-border bg-card p-4 outline-none transition-colors hover:border-primary/40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";

export function ModuleOverview({ module }: ModuleOverviewProps) {
  const { ready, loadError, overall, progress } = useLearningProgress();
  const status = ready ? moduleStatus(overall, module.id) : undefined;
  const steps = moduleStepProgress(status, module.lessonCount);
  const completedLessons = module.lessons.filter((lesson) =>
    isLessonComplete(progress, module.id, lesson.id),
  ).length;
  const readingMinutes = module.lessons.reduce(
    (sum, lesson) => sum + lesson.estimatedMinutes,
    0,
  );

  return (
    <div className="flex flex-col gap-8">
      <header className="max-w-2xl">
        <p className="text-sm font-semibold text-primary">{module.label}</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">
          {module.title}
        </h1>
        <p className="mt-3 text-base leading-7 text-muted-foreground">{module.description}</p>
        <p className="mt-3 text-sm text-muted-foreground">
          {module.lessons.length} lessons · about {readingMinutes} min
        </p>
      </header>

      {loadError ? (
        <p role="alert" className="text-sm text-destructive">
          {loadError}
        </p>
      ) : null}

      <ProgressBar
        className="max-w-md"
        value={ready ? steps.percentage : 0}
        label="Module progress"
        valueText={ready ? `${steps.completed} of ${steps.total} steps` : "Loading"}
      />

      <section aria-labelledby="lessons-heading" className="max-w-2xl">
        <div className="flex items-baseline justify-between gap-3">
          <h2 id="lessons-heading" className="text-xl font-semibold tracking-tight">
            Lessons
          </h2>
          <p className="text-sm text-muted-foreground">
            {ready ? `${completedLessons} of ${module.lessons.length} complete` : "Loading"}
          </p>
        </div>
        <ol className="mt-4 flex list-none flex-col gap-3">
          {module.lessons.map((lesson) => {
            const complete = ready && isLessonComplete(progress, module.id, lesson.id);

            return (
              <li key={lesson.id}>
                <Link
                  href={lessonPath(module.id, lesson.id)}
                  className={activityLinkClass}
                >
                  <CompletionMark complete={complete} order={lesson.order} />
                  <span className="min-w-0">
                    <span className="sr-only">{complete ? "Completed. " : "Not completed. "}</span>
                    <span className="block font-medium">{lesson.title}</span>
                    <span className="mt-1 block text-sm text-muted-foreground">
                      {lesson.estimatedMinutes} min
                    </span>
                  </span>
                </Link>
              </li>
            );
          })}
        </ol>
      </section>

      <section aria-labelledby="practice-heading" className="max-w-2xl">
        <h2 id="practice-heading" className="text-xl font-semibold tracking-tight">
          Quiz and scenario
        </h2>
        <ul className="mt-4 flex list-none flex-col gap-3">
          <li>
            <Link href={quizPath(module.id)} className={activityLinkClass}>
              <ActivityIcon complete={ready && Boolean(status?.quizCompleted)}>
                <ClipboardCheck className="size-5" aria-hidden="true" />
              </ActivityIcon>
              <span>
                <span className="sr-only">
                  {ready && status?.quizCompleted ? "Completed. " : "Not completed. "}
                </span>
                <span className="block font-medium">Practice quiz</span>
                <span className="mt-1 block text-sm text-muted-foreground">
                  Check what you remember from the lessons.
                </span>
              </span>
            </Link>
          </li>
          <li>
            <Link href={scenarioPath(module.id)} className={activityLinkClass}>
              <ActivityIcon complete={ready && Boolean(status?.scenarioCompleted)}>
                <MessagesSquare className="size-5" aria-hidden="true" />
              </ActivityIcon>
              <span>
                <span className="sr-only">
                  {ready && status?.scenarioCompleted ? "Completed. " : "Not completed. "}
                </span>
                <span className="block font-medium">Scenario</span>
                <span className="mt-1 block text-sm text-muted-foreground">
                  Practise the decision in a short situation.
                </span>
              </span>
            </Link>
          </li>
        </ul>
      </section>
    </div>
  );
}

function CompletionMark({ complete, order }: { complete: boolean; order: number }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-full text-sm font-semibold",
        complete
          ? "bg-primary text-primary-foreground"
          : "border border-border text-muted-foreground",
      )}
    >
      {complete ? <Check className="size-4" /> : order}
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
        "flex size-10 shrink-0 items-center justify-center rounded-lg",
        complete ? "bg-primary text-primary-foreground" : "bg-primary/10 text-primary",
      )}
    >
      {complete ? <Check className="size-5" /> : children}
    </span>
  );
}

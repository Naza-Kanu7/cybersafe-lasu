"use client";

import { useState } from "react";
import Link from "next/link";
import { Check, ChevronLeft, ChevronRight } from "lucide-react";
import { Notice } from "@/components/layout/notice";
import { Button } from "@/components/ui/button";
import { LessonBody } from "@/components/learning/lesson-body";
import { ProgressBar } from "@/components/learning/progress-bar";
import { useLearningProgress } from "@/hooks/use-learning-progress";
import { useSiteChromeHeight } from "@/hooks/use-site-chrome-height";
import { lessonPath } from "@/lib/learning-paths";
import { isLessonComplete } from "@/lib/module-progress";
import type { LessonNavTarget, LessonReaderData } from "@/lib/module-view";
import { cn } from "@/lib/utils";

type LessonReaderProps = {
  lesson: LessonReaderData;
};

export function LessonReader({ lesson }: LessonReaderProps) {
  const { ready, loadError, progress, markLessonComplete } = useLearningProgress();
  const chromeHeight = useSiteChromeHeight();
  const complete = ready && isLessonComplete(progress, lesson.moduleId, lesson.lessonId);
  const [pending, setPending] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const lessonProgress =
    lesson.lessonCount === 0 ? 0 : Math.round((lesson.position / lesson.lessonCount) * 100);

  async function onMarkComplete() {
    setSaveError(null);
    setPending(true);
    try {
      await markLessonComplete(lesson.moduleId, lesson.lessonId);
    } catch {
      setSaveError("This lesson could not be saved on this device.");
    } finally {
      setPending(false);
    }
  }

  return (
    <article className="mx-auto flex w-full max-w-[40rem] flex-col gap-8">
      <div
        className="sticky z-30 border-b border-border bg-background py-3"
        style={{ top: chromeHeight }}
      >
        <ProgressBar
          label="Lesson progress"
          value={lessonProgress}
          valueText={`Lesson ${lesson.position} of ${lesson.lessonCount}`}
        />
      </div>

      <header>
        <p className="text-sm font-semibold text-primary">{lesson.moduleTitle}</p>
        <h1 className="mt-2 font-heading text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
          {lesson.title}
        </h1>
        <p className="mt-3 text-sm text-muted-foreground">
          Lesson {lesson.position} of {lesson.lessonCount}
          <span aria-hidden="true"> · </span>
          <span className="sr-only">, </span>
          {lesson.estimatedMinutes} min read
        </p>
      </header>

      {loadError ? (
        <Notice tone="danger" role="alert">
          {loadError}
        </Notice>
      ) : null}

      <div className="rounded-2xl border border-border bg-card px-5 py-6 shadow-sm sm:px-8 sm:py-8">
        <LessonBody content={lesson.content} />
      </div>

      <div className="rounded-2xl border border-border bg-card p-5 shadow-sm">
        {complete ? (
          <p className="flex items-center gap-3 font-medium text-success-800" role="status">
            <span
              aria-hidden="true"
              className="flex size-10 shrink-0 items-center justify-center rounded-full bg-success-100"
            >
              <Check className="size-5" />
            </span>
            Lesson complete
          </p>
        ) : (
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="font-semibold">Finished this lesson?</p>
              <p className="mt-1 text-sm leading-6 text-muted-foreground">
                Mark it complete to save your place on this device.
              </p>
            </div>
            <Button
              type="button"
              size="lg"
              className="h-11 px-5"
              disabled={!ready || pending}
              onClick={() => {
                void onMarkComplete();
              }}
            >
              {pending ? "Saving..." : "Mark complete"}
            </Button>
          </div>
        )}
        {saveError ? (
          <Notice tone="danger" role="alert" className="mt-3">
            {saveError}
          </Notice>
        ) : null}
      </div>

      <nav
        aria-label="Lesson"
        className="grid grid-cols-1 gap-3 border-t border-border pt-6 sm:grid-cols-2"
      >
        <LessonNav direction="previous" moduleId={lesson.moduleId} target={lesson.previous} />
        <LessonNav direction="next" moduleId={lesson.moduleId} target={lesson.next} />
      </nav>
    </article>
  );
}

function LessonNav({
  direction,
  moduleId,
  target,
}: {
  direction: "previous" | "next";
  moduleId: string;
  target: LessonNavTarget | null;
}) {
  const label = direction === "previous" ? "Previous" : "Next";
  const Icon = direction === "previous" ? ChevronLeft : ChevronRight;
  const reversed = direction === "next";
  const idleTitle = direction === "previous" ? "This is the first lesson" : "This is the last lesson";

  const className = cn(
    "flex min-h-16 w-full items-center gap-3 rounded-2xl border-2 p-3 text-left outline-none",
    reversed && "flex-row-reverse text-right",
    target
      ? "border-border bg-card shadow-sm transition-[border-color,box-shadow,background-color] hover:border-primary hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring active:border-primary active:bg-lasu-blue-50"
      : "cursor-not-allowed border-dashed border-border bg-muted/50 text-muted-foreground",
  );

  const glyph = (
    <span
      aria-hidden="true"
      className={cn(
        "flex size-10 shrink-0 items-center justify-center rounded-xl",
        target ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground",
      )}
    >
      <Icon className="size-5" />
    </span>
  );

  const copy = (
    <span className="flex min-w-0 flex-col">
      <span className="text-xs font-semibold text-muted-foreground">
        {label}
      </span>
      <span className={cn("line-clamp-2 text-sm font-semibold leading-5", target && "text-foreground")}>
        {target ? target.title : idleTitle}
      </span>
    </span>
  );

  if (!target) {
    return (
      <button type="button" className={className} disabled>
        {glyph}
        {copy}
      </button>
    );
  }

  return (
    <Link href={lessonPath(moduleId, target.id)} className={className}>
      {glyph}
      {copy}
    </Link>
  );
}

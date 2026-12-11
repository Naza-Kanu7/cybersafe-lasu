"use client";

import { useState } from "react";
import Link from "next/link";
import { Check, ChevronLeft, ChevronRight } from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import { LessonBody } from "@/components/learning/lesson-body";
import { useLearningProgress } from "@/hooks/use-learning-progress";
import { lessonPath } from "@/lib/learning-paths";
import { isLessonComplete } from "@/lib/module-progress";
import type { LessonNavTarget, LessonReaderData } from "@/lib/module-view";
import { cn } from "@/lib/utils";

type LessonReaderProps = {
  lesson: LessonReaderData;
};

const navClass = cn(
  buttonVariants({ variant: "outline", size: "lg" }),
  "h-auto min-h-11 w-full justify-start px-4 py-3 text-left whitespace-normal sm:w-auto sm:min-w-48",
);

export function LessonReader({ lesson }: LessonReaderProps) {
  const { ready, loadError, progress, markLessonComplete } = useLearningProgress();
  const complete = ready && isLessonComplete(progress, lesson.moduleId, lesson.lessonId);
  const [pending, setPending] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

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
    <article className="flex flex-col gap-8">
      <header className="max-w-2xl">
        <p className="text-sm font-semibold text-primary">{lesson.moduleTitle}</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
          {lesson.title}
        </h1>
        <p className="mt-3 text-sm text-muted-foreground">{lesson.estimatedMinutes} min read</p>
      </header>

      {loadError ? (
        <p role="alert" className="text-sm text-destructive">
          {loadError}
        </p>
      ) : null}

      <LessonBody content={lesson.content} />

      <div className="max-w-2xl border-t border-border pt-6">
        {complete ? (
          <p className="inline-flex items-center gap-2 font-medium text-primary" role="status">
            <Check className="size-4" aria-hidden="true" />
            Lesson complete
          </p>
        ) : (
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
        )}
        {saveError ? (
          <p role="alert" className="mt-3 text-sm text-destructive">
            {saveError}
          </p>
        ) : null}
      </div>

      <nav aria-label="Lesson" className="grid gap-3 sm:grid-cols-2">
        <LessonNav
          direction="previous"
          moduleId={lesson.moduleId}
          target={lesson.previous}
        />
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
  const align = direction === "next" ? "sm:justify-self-end" : "";

  if (!target) {
    return (
      <div className={align}>
        <button type="button" className={navClass} disabled>
          {direction === "previous" ? <Icon aria-hidden="true" /> : null}
          {label}
          {direction === "next" ? <Icon aria-hidden="true" /> : null}
        </button>
      </div>
    );
  }

  return (
    <div className={align}>
      <Link href={lessonPath(moduleId, target.id)} className={navClass}>
        {direction === "previous" ? <Icon aria-hidden="true" /> : null}
        <span className="flex min-w-0 flex-col">
          <span className="text-xs font-medium text-muted-foreground">{label}</span>
          <span className="font-medium">{target.title}</span>
        </span>
        {direction === "next" ? <Icon aria-hidden="true" /> : null}
      </Link>
    </div>
  );
}

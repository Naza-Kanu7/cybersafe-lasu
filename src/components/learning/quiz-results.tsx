"use client";

import { useEffect, useId, useRef, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import type { QuizRunResult } from "@/lib/quiz-score";

export type QuizSaveState = "saving" | "saved" | "error";

type QuizResultsProps = {
  result: QuizRunResult;
  saveState: QuizSaveState;
  onRetry: () => void;
  onSaveAgain: () => void;
  /** Shown with the score. Practice quizzes keep the retry button. */
  allowRetry?: boolean;
  retryLabel?: string;
  details?: ReactNode;
  footer?: ReactNode;
};

export function QuizResults({
  result,
  saveState,
  onRetry,
  onSaveAgain,
  allowRetry = true,
  retryLabel = "Retry quiz",
  details,
  footer,
}: QuizResultsProps) {
  const headingRef = useRef<HTMLHeadingElement>(null);
  const missedHeadingId = useId();

  useEffect(() => {
    headingRef.current?.focus();
  }, []);

  return (
    <section className="flex flex-col gap-6" aria-labelledby="quiz-result-heading">
      <h2
        id="quiz-result-heading"
        ref={headingRef}
        tabIndex={-1}
        className="outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
      >
        <span className="block text-3xl font-semibold tracking-tight">
          {result.correctCount} of {result.questionCount} correct
        </span>
        <span className="mt-1 block text-lg font-medium text-muted-foreground">
          {result.percentage}%
        </span>
      </h2>

      {result.missed.length === 0 ? (
        <p className="text-base leading-7">You answered every question correctly.</p>
      ) : (
        <div className="flex flex-col gap-3">
          <h3 id={missedHeadingId} className="text-xl font-semibold tracking-tight">
            Questions to review
          </h3>
          <ol role="list" aria-labelledby={missedHeadingId} className="flex list-none flex-col gap-3">
            {result.missed.map((item) => (
              <li key={item.questionId} className="rounded-xl border border-border bg-card p-4">
                <p className="font-medium leading-6">{item.prompt}</p>
                <p className="mt-3 text-sm leading-6">
                  <span className="font-semibold text-destructive">Your answer: </span>
                  {item.selectedText}
                </p>
                <p className="mt-1 text-sm leading-6">
                  <span className="font-semibold text-primary">Correct answer: </span>
                  {item.correctText}
                </p>
                <p className="mt-3 text-sm leading-6">{item.explanation}</p>
              </li>
            ))}
          </ol>
        </div>
      )}

      {saveState === "error" ? (
        <div role="alert" className="flex flex-col items-start gap-3">
          <p className="text-sm text-destructive">
            This quiz result could not be saved on this device.
          </p>
          <Button
            type="button"
            variant="outline"
            size="lg"
            className="h-11 px-5"
            onClick={onSaveAgain}
          >
            Try saving again
          </Button>
        </div>
      ) : (
        <p role="status" className="text-sm text-muted-foreground">
          {saveState === "saving" ? "Saving..." : "Result saved on this device."}
        </p>
      )}

      {details}

      {allowRetry || footer ? (
        <div className="flex flex-col gap-3 sm:flex-row">
          {allowRetry ? (
            <Button type="button" size="lg" className="h-11 w-full px-5 sm:w-auto" onClick={onRetry}>
              {retryLabel}
            </Button>
          ) : null}
          {footer}
        </div>
      ) : null}
    </section>
  );
}

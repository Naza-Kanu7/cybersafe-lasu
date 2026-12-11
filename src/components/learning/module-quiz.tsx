"use client";

import { useRef } from "react";
import Link from "next/link";
import { QuizRunner } from "@/components/learning/quiz-runner";
import { buttonVariants } from "@/components/ui/button";
import { useLearningProgress } from "@/hooks/use-learning-progress";
import { modulePath } from "@/lib/learning-paths";
import type { QuizRunResult, QuizRunnerQuestion } from "@/lib/quiz-score";
import { cn } from "@/lib/utils";
import type { QuizAttempt } from "@/types/assessment";

type ModuleQuizProps = {
  moduleId: string;
  moduleTitle: string;
  questions: readonly QuizRunnerQuestion[];
};

export function ModuleQuiz({ moduleId, moduleTitle, questions }: ModuleQuizProps) {
  const { loadError, participantId, recordQuizAttempt } = useLearningProgress();
  const attempts = useRef(new WeakMap<QuizRunResult, QuizAttempt>());

  async function onComplete(result: QuizRunResult) {
    if (!participantId) {
      throw new Error("Progress is not ready.");
    }

    let attempt = attempts.current.get(result);
    if (!attempt) {
      attempt = {
        id: createAttemptId(),
        participantId,
        type: "practice",
        moduleId,
        answers: result.answers,
        correctCount: result.correctCount,
        questionCount: result.questionCount,
        submittedAt: new Date().toISOString(),
      };
      attempts.current.set(result, attempt);
    }

    await recordQuizAttempt(attempt);
  }

  return (
    <div className="flex max-w-2xl flex-col gap-8">
      <header>
        <p className="text-sm font-semibold text-primary">{moduleTitle}</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">Practice quiz</h1>
        <p className="mt-3 text-base leading-7 text-muted-foreground">
          One question at a time. Check your answer, read the explanation, then continue.
        </p>
      </header>

      {loadError ? (
        <p role="alert" className="text-sm text-destructive">
          {loadError}
        </p>
      ) : null}

      <QuizRunner
        questions={questions}
        onComplete={onComplete}
        resultsFooter={<BackToModule href={modulePath(moduleId)} />}
      />
    </div>
  );
}

function BackToModule({ href }: { href: string }) {
  return (
    <Link
      href={href}
      className={cn(
        buttonVariants({ variant: "outline", size: "lg" }),
        "h-11 w-full px-5 sm:w-auto",
      )}
    >
      Back to module
    </Link>
  );
}

function createAttemptId(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }

  return `quiz-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

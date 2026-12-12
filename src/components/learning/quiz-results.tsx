"use client";

import { createContext, useContext, useEffect, useId, useRef, type ReactNode } from "react";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowRight, RotateCcw, Sparkles } from "lucide-react";
import { Notice } from "@/components/layout/notice";
import { RingProgress } from "@/components/learning/ring-progress";
import { Button, buttonVariants } from "@/components/ui/button";
import { QUIZ_PASS_PERCENTAGE, type QuizRunResult } from "@/lib/quiz-score";
import { cn } from "@/lib/utils";

export type QuizSaveState = "saving" | "saved" | "error";

type QuizResultsProps = {
  result: QuizRunResult;
  saveState: QuizSaveState;
  onRetry: () => void;
  onSaveAgain: () => void;
  /** Shown with the score. Practice quizzes keep the retry button. */
  allowRetry?: boolean;
  retryLabel?: string;
  /**
   * Percentage that counts as a pass. Null hides pass and fail wording.
   * Practice quizzes use the shared pass mark.
   */
  passPercentage?: number | null;
  details?: ReactNode;
  footer?: ReactNode;
};

const QuizOutcomeContext = createContext(false);

/** Module link that becomes the primary action after a pass. */
export function QuizNextLink({ href, children }: { href: string; children: ReactNode }) {
  const passed = useContext(QuizOutcomeContext);

  return (
    <Link
      href={href}
      className={cn(
        buttonVariants({ variant: passed ? "default" : "outline", size: "lg" }),
        "h-11 w-full px-5 sm:w-auto",
      )}
    >
      {children}
      <ArrowRight aria-hidden="true" />
    </Link>
  );
}

const burstPieces = [
  { left: "8%", delay: 0.02, drift: -24, tone: "bg-lasu-gold" },
  { left: "16%", delay: 0.1, drift: 16, tone: "bg-primary" },
  { left: "24%", delay: 0.04, drift: -10, tone: "bg-lasu-gold-400" },
  { left: "33%", delay: 0.16, drift: 22, tone: "bg-lasu-gold" },
  { left: "41%", delay: 0.08, drift: -18, tone: "bg-primary" },
  { left: "49%", delay: 0.02, drift: 8, tone: "bg-lasu-gold-300" },
  { left: "57%", delay: 0.14, drift: -14, tone: "bg-lasu-gold" },
  { left: "66%", delay: 0.06, drift: 20, tone: "bg-primary" },
  { left: "74%", delay: 0.18, drift: -8, tone: "bg-lasu-gold-400" },
  { left: "82%", delay: 0.1, drift: 14, tone: "bg-lasu-gold" },
  { left: "90%", delay: 0.04, drift: -20, tone: "bg-primary" },
] as const;

export function QuizResults({
  result,
  saveState,
  onRetry,
  onSaveAgain,
  allowRetry = true,
  retryLabel = "Retry quiz",
  passPercentage = QUIZ_PASS_PERCENTAGE,
  details,
  footer,
}: QuizResultsProps) {
  const headingRef = useRef<HTMLHeadingElement>(null);
  const missedHeadingId = useId();
  const passed = passPercentage != null && result.percentage >= passPercentage;
  const perfect = result.missed.length === 0;

  useEffect(() => {
    headingRef.current?.focus();
  }, []);

  const eyebrow =
    passPercentage == null ? "Your result" : passed ? "Passed" : "Keep practising";

  return (
    <QuizOutcomeContext.Provider value={passed}>
      <section className="flex flex-col gap-8" aria-labelledby="quiz-result-heading">
        <div className="relative overflow-hidden rounded-2xl border border-border bg-card px-5 py-8 text-center shadow-md sm:px-8">
          {passed ? <ScoreBurst /> : null}
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.28, ease: "easeOut" }}
            className="relative"
          >
            <p
              className={cn(
                "inline-flex items-center gap-2 text-sm font-semibold",
                passed ? "text-lasu-gold-800" : "text-muted-foreground",
              )}
            >
              {passed ? <Sparkles className="size-4" aria-hidden="true" /> : null}
              {eyebrow}
            </p>
            <div className="mt-5 flex justify-center">
              <RingProgress
                value={result.percentage}
                size={156}
                stroke={12}
                label="Quiz score"
                valueText={`${result.correctCount} of ${result.questionCount} correct, ${result.percentage} percent`}
                toneClassName={passed ? "text-lasu-gold-800" : "text-primary"}
              />
            </div>
            <h2
              id="quiz-result-heading"
              ref={headingRef}
              tabIndex={-1}
              className="mt-5 font-heading text-3xl font-semibold tracking-tight outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            >
              <span className="sr-only">{eyebrow}. </span>
              {result.correctCount} of {result.questionCount} correct
            </h2>
            <p className="mt-2 text-base leading-7 text-muted-foreground">
              {perfect
                ? "You answered every question correctly."
                : passPercentage == null
                  ? "Review the questions below before you continue."
                  : `${passPercentage}% or higher is a pass.`}
            </p>
          </motion.div>
        </div>

        {result.missed.length > 0 ? (
          <div className="flex flex-col gap-3">
            <h3 id={missedHeadingId} className="font-heading text-xl font-semibold tracking-tight">
              Questions to review
            </h3>
            <ol role="list" aria-labelledby={missedHeadingId} className="flex list-none flex-col gap-3">
              {result.missed.map((item) => (
                <li key={item.questionId} className="rounded-2xl border border-border bg-card p-5 shadow-sm">
                  <p className="font-semibold leading-6">{item.prompt}</p>
                  <p className="mt-3 text-sm leading-6">
                    <span className="font-semibold text-danger-800">Your answer: </span>
                    {item.selectedText}
                  </p>
                  <p className="mt-1 text-sm leading-6">
                    <span className="font-semibold text-success-800">Correct answer: </span>
                    {item.correctText}
                  </p>
                  <p className="mt-3 text-sm leading-6 text-muted-foreground">{item.explanation}</p>
                </li>
              ))}
            </ol>
          </div>
        ) : null}

        {saveState === "error" ? (
          <div role="alert" className="flex flex-col items-start gap-3">
            <Notice tone="danger" role="alert">
              This quiz result could not be saved on this device.
            </Notice>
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
        ) : saveState === "saving" ? (
          <p role="status" className="text-sm text-muted-foreground">
            Saving...
          </p>
        ) : (
          <Notice tone="success">Result saved on this device.</Notice>
        )}

        {details}

        {allowRetry || footer ? (
          <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
            {allowRetry ? (
              <Button
                type="button"
                variant={passed ? "outline" : "default"}
                size="lg"
                className="h-11 w-full px-5 sm:w-auto"
                onClick={onRetry}
              >
                <RotateCcw aria-hidden="true" />
                {retryLabel}
              </Button>
            ) : null}
            {footer}
          </div>
        ) : null}
      </section>
    </QuizOutcomeContext.Provider>
  );
}

function ScoreBurst() {
  const reduce = useReducedMotion();
  if (reduce !== false) {
    return null;
  }

  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-36 overflow-hidden">
      {burstPieces.map((piece) => (
        <motion.span
          key={piece.left}
          className={cn("absolute top-2 size-2.5 rounded-sm", piece.tone)}
          style={{ left: piece.left }}
          initial={{ y: -12, opacity: 0, rotate: 0 }}
          animate={{ y: 120, opacity: [0, 1, 1, 0], rotate: piece.drift }}
          transition={{ duration: 1.2, delay: piece.delay, ease: "easeOut" }}
        />
      ))}
    </div>
  );
}

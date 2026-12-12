"use client";

import { useEffect, useId, useRef } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Check, X } from "lucide-react";
import type { QuizRunnerQuestion } from "@/lib/quiz-score";
import { cn } from "@/lib/utils";

type QuizQuestionProps = {
  question: QuizRunnerQuestion;
  number: number;
  total: number;
  selectedOptionId?: string;
  revealed: boolean;
  /** Focus the prompt when this question mounts after a move, not on the first load. */
  autoFocus: boolean;
  onSelect: (optionId: string) => void;
};

export function QuizQuestion({
  question,
  number,
  total,
  selectedOptionId,
  revealed,
  autoFocus,
  onSelect,
}: QuizQuestionProps) {
  const promptId = useId();
  const headingRef = useRef<HTMLHeadingElement>(null);
  const feedbackRef = useRef<HTMLDivElement>(null);
  const correctOption = question.options.find((option) => option.id === question.correctOptionId);
  const selectedIsCorrect = revealed && selectedOptionId === question.correctOptionId;

  useEffect(() => {
    if (!autoFocus) {
      return;
    }

    headingRef.current?.focus();
  }, [autoFocus]);

  useEffect(() => {
    if (!revealed) {
      return;
    }

    const reduce =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    feedbackRef.current?.scrollIntoView({ block: "nearest", behavior: reduce ? "auto" : "smooth" });
  }, [revealed]);

  return (
    <div className="flex flex-col gap-5">
      <h2
        id={promptId}
        ref={headingRef}
        tabIndex={-1}
        className="scroll-mt-36 font-heading text-2xl font-semibold leading-8 tracking-tight text-balance outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
      >
        <span className="sr-only">
          Question {number} of {total}.{" "}
        </span>
        {question.prompt}
      </h2>

      <fieldset
        disabled={revealed}
        aria-labelledby={promptId}
        className="m-0 min-w-0 border-0 p-0 disabled:opacity-100"
      >
        <legend className="sr-only">Choose one answer</legend>
        <div className="flex flex-col gap-3">
          {question.options.map((option, optionIndex) => {
            const selected = option.id === selectedOptionId;
            const correct = option.id === question.correctOptionId;
            const status = optionStatus(revealed, selected, correct);

            return (
              <motion.label
                key={option.id}
                whileTap={revealed ? undefined : { scale: 0.99 }}
                transition={{ duration: 0.15 }}
                className={cn(
                  "flex min-h-16 cursor-pointer items-center gap-4 rounded-2xl border-2 bg-card p-4 text-base leading-6 shadow-sm transition-colors",
                  "has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-ring",
                  optionTone(revealed, selected, correct),
                  revealed && "cursor-default",
                )}
              >
                <input
                  type="radio"
                  name={question.id}
                  value={option.id}
                  checked={selected}
                  onChange={() => {
                    onSelect(option.id);
                  }}
                  className="sr-only"
                />
                <OptionBadge
                  letter={optionLetter(optionIndex)}
                  revealed={revealed}
                  selected={selected}
                  correct={correct}
                />
                <span className="min-w-0 flex-1">
                  <span className="block font-medium">{option.text}</span>
                  {status ? (
                    <span
                      className={cn(
                        "mt-1 block text-sm font-semibold",
                        correct ? "text-success-800" : "text-danger-800",
                      )}
                    >
                      {status}
                    </span>
                  ) : null}
                </span>
              </motion.label>
            );
          })}
        </div>
      </fieldset>

      <AnimatePresence>
        {revealed ? (
          <motion.div
            key="feedback"
            ref={feedbackRef}
            role="status"
            aria-atomic="true"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            transition={{ duration: 0.22, ease: "easeOut" }}
            className={cn(
              "rounded-2xl border-2 p-5 shadow-sm",
              selectedIsCorrect
                ? "border-success-600 bg-success-50"
                : "border-danger-600 bg-danger-50",
            )}
          >
            <div className="flex items-start gap-3">
              <span
                aria-hidden="true"
                className={cn(
                  "flex size-10 shrink-0 items-center justify-center rounded-full",
                  selectedIsCorrect
                    ? "bg-success-700 text-success-foreground"
                    : "bg-danger-700 text-danger-foreground",
                )}
              >
                {selectedIsCorrect ? <Check className="size-5" /> : <X className="size-5" />}
              </span>
              <div className="min-w-0">
                <p
                  className={cn(
                    "font-heading text-lg font-semibold",
                    selectedIsCorrect ? "text-success-800" : "text-danger-800",
                  )}
                >
                  {selectedIsCorrect ? "Correct" : "Incorrect"}
                </p>
                {!selectedIsCorrect && correctOption ? (
                  <p className="mt-2 text-base leading-7">
                    <span className="font-semibold">Correct answer: </span>
                    {correctOption.text}
                  </p>
                ) : null}
                <p className="mt-2 text-base leading-7">{question.explanation}</p>
              </div>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}

function OptionBadge({
  letter,
  revealed,
  selected,
  correct,
}: {
  letter: string;
  revealed: boolean;
  selected: boolean;
  correct: boolean;
}) {
  const showMark = revealed && (correct || selected);

  return (
    <span
      aria-hidden="true"
      className={cn(
        "flex size-11 shrink-0 items-center justify-center rounded-xl text-sm font-semibold",
        revealed && correct && "bg-success-700 text-success-foreground",
        revealed && selected && !correct && "bg-danger-700 text-danger-foreground",
        !revealed && selected && "bg-primary text-primary-foreground",
        !showMark && !selected && "bg-muted text-foreground",
      )}
    >
      {revealed && correct ? <Check className="size-5" /> : null}
      {revealed && selected && !correct ? <X className="size-5" /> : null}
      {showMark ? null : letter}
    </span>
  );
}

function optionLetter(index: number): string {
  if (index >= 0 && index < 26) {
    return String.fromCharCode(65 + index);
  }

  return String(index + 1);
}

function optionStatus(revealed: boolean, selected: boolean, correct: boolean): string | null {
  if (!revealed) {
    return null;
  }
  if (correct && selected) {
    return "Correct";
  }
  if (correct) {
    return "Correct answer";
  }
  if (selected) {
    return "Your answer";
  }

  return null;
}

function optionTone(revealed: boolean, selected: boolean, correct: boolean): string {
  if (revealed && correct) {
    return "border-success-700 bg-success-50";
  }
  if (revealed && selected) {
    return "border-danger-700 bg-danger-50";
  }
  if (revealed) {
    return "border-border";
  }
  if (selected) {
    return "border-primary bg-lasu-blue-50";
  }

  return "border-border hover:border-primary/50 hover:bg-lasu-blue-50/50";
}

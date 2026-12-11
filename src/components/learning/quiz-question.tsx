"use client";

import { useEffect, useId, useRef } from "react";
import { motion } from "framer-motion";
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
  const correctOption = question.options.find((option) => option.id === question.correctOptionId);
  const selectedIsCorrect = revealed && selectedOptionId === question.correctOptionId;

  useEffect(() => {
    if (!autoFocus) {
      return;
    }

    headingRef.current?.focus();
  }, [autoFocus]);

  return (
    <div className="flex flex-col gap-4">
      <h2
        id={promptId}
        ref={headingRef}
        tabIndex={-1}
        className="text-xl font-semibold leading-7 tracking-tight outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
      >
        <span className="sr-only">
          Question {number} of {total}.{" "}
        </span>
        {question.prompt}
      </h2>

      <fieldset disabled={revealed} aria-labelledby={promptId} className="m-0 min-w-0 border-0 p-0">
        <legend className="sr-only">Choose one answer</legend>
        <div className="flex flex-col gap-3">
          {question.options.map((option) => {
            const selected = option.id === selectedOptionId;
            const correct = option.id === question.correctOptionId;
            const status = optionStatus(revealed, selected, correct);

            return (
              <label
                key={option.id}
                className={cn(
                  "flex min-h-11 cursor-pointer items-start gap-3 rounded-xl border bg-card p-4 text-base leading-6 transition-colors",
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
                <span
                  aria-hidden="true"
                  className={cn(
                    "mt-1 flex size-4 shrink-0 items-center justify-center rounded-full border-2",
                    selected ? "border-primary" : "border-muted-foreground",
                  )}
                >
                  {selected ? <span className="size-2 rounded-full bg-primary" /> : null}
                </span>
                <span className="min-w-0">
                  <span className="block">{option.text}</span>
                  {status ? (
                    <span
                      className={cn(
                        "mt-1 block text-sm font-semibold",
                        correct ? "text-primary" : "text-destructive",
                      )}
                    >
                      {status}
                    </span>
                  ) : null}
                </span>
              </label>
            );
          })}
        </div>
      </fieldset>

      {revealed ? (
        <motion.div
          role="status"
          aria-atomic="true"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.18 }}
          className={cn(
            "rounded-xl border p-4",
            selectedIsCorrect
              ? "border-primary/30 bg-primary/5"
              : "border-destructive/30 bg-destructive/5",
          )}
        >
          <p className={cn("font-semibold", selectedIsCorrect ? "text-primary" : "text-destructive")}>
            {selectedIsCorrect ? "Correct" : "Incorrect"}
          </p>
          {!selectedIsCorrect && correctOption ? (
            <p className="mt-2 text-sm leading-6">
              <span className="font-semibold">Correct answer: </span>
              {correctOption.text}
            </p>
          ) : null}
          <p className="mt-2 text-sm leading-6">{question.explanation}</p>
        </motion.div>
      ) : null}
    </div>
  );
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
    return "border-primary bg-primary/5";
  }
  if (revealed && selected) {
    return "border-destructive bg-destructive/5";
  }
  if (revealed) {
    return "border-border";
  }
  if (selected) {
    return "border-primary bg-primary/5";
  }

  return "border-border hover:border-primary/40";
}

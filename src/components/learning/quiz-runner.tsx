"use client";

import { useRef, useState, type FormEvent, type ReactNode } from "react";
import { AnimatePresence, MotionConfig, motion } from "framer-motion";
import { ProgressBar } from "@/components/learning/progress-bar";
import { QuizQuestion } from "@/components/learning/quiz-question";
import { QuizResults, type QuizSaveState } from "@/components/learning/quiz-results";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/layout/empty-state";
import { useSiteChromeHeight } from "@/hooks/use-site-chrome-height";
import { gradeQuiz, type QuizRunResult, type QuizRunnerQuestion } from "@/lib/quiz-score";

type Phase = "answer" | "feedback" | "results";

function submitLabel(phase: Phase, index: number, total: number): string {
  if (phase === "answer") {
    return "Check answer";
  }
  if (index < total - 1) {
    return "Next question";
  }

  return "See results";
}

const stepMotion = {
  initial: { opacity: 0, y: 8 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -8 },
  transition: { duration: 0.2, ease: "easeOut" as const },
};

type QuizRunnerProps = {
  questions: readonly QuizRunnerQuestion[];
  /**
   * Called when the learner finishes, and again if saving is retried.
   * The same result object is reused so the caller can keep one attempt id.
   */
  onComplete: (result: QuizRunResult) => Promise<void>;
  /** Practice quizzes can be retried. A one-sitting assessment hides this. */
  allowRetry?: boolean;
  retryLabel?: string;
  /** Called when the learner starts the quiz again, before answers are cleared. */
  onRetry?: () => void;
  /** Extra result content, such as a pre/post comparison. */
  resultsDetails?: ReactNode;
  resultsFooter?: ReactNode;
  /**
   * Percentage that counts as a pass. Null hides pass and fail wording.
   * Practice quizzes use the shared pass mark.
   */
  passPercentage?: number | null;
};

export function QuizRunner({
  questions,
  onComplete,
  allowRetry = true,
  retryLabel,
  onRetry,
  resultsDetails,
  resultsFooter,
  passPercentage,
}: QuizRunnerProps) {
  const chromeHeight = useSiteChromeHeight();
  const [phase, setPhase] = useState<Phase>("answer");
  const [index, setIndex] = useState(0);
  const [attempt, setAttempt] = useState(0);
  const [selectedById, setSelectedById] = useState<Record<string, string>>({});
  const [result, setResult] = useState<QuizRunResult | null>(null);
  const [saveState, setSaveState] = useState<QuizSaveState | "idle">("idle");
  const activeRun = useRef(0);
  const finishing = useRef(false);

  if (questions.length === 0) {
    return (
      <EmptyState
        title="No questions yet"
        description="This quiz has no questions yet."
      />
    );
  }

  const question = questions[index];
  const selectedId = question ? selectedById[question.id] : undefined;
  const answeredCount = Math.min(index + 1, questions.length);

  function select(optionId: string) {
    if (!question || phase !== "answer") {
      return;
    }

    setSelectedById((current) => ({ ...current, [question.id]: optionId }));
  }

  async function save(scored: QuizRunResult, run: number) {
    try {
      await onComplete(scored);
      if (activeRun.current !== run) {
        return;
      }
      setSaveState("saved");
    } catch {
      if (activeRun.current !== run) {
        return;
      }
      setSaveState("error");
    }
  }

  function finish() {
    if (finishing.current) {
      return;
    }

    const scored = gradeQuiz(questions, selectedById);
    const run = activeRun.current;
    finishing.current = true;
    setResult(scored);
    setPhase("results");
    setSaveState("saving");
    void save(scored, run);
  }

  function saveAgain() {
    if (!result || saveState === "saving") {
      return;
    }

    setSaveState("saving");
    void save(result, activeRun.current);
  }

  function retry() {
    activeRun.current += 1;
    finishing.current = false;
    onRetry?.();
    setAttempt((current) => current + 1);
    setPhase("answer");
    setIndex(0);
    setSelectedById({});
    setResult(null);
    setSaveState("idle");
  }

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!question) {
      return;
    }
    if (phase === "answer") {
      if (!selectedId) {
        return;
      }
      setPhase("feedback");
      return;
    }
    if (index < questions.length - 1) {
      setIndex((current) => current + 1);
      setPhase("answer");
      return;
    }

    finish();
  }

  return (
    <MotionConfig reducedMotion="user">
      <div className="flex flex-col gap-6">
        {phase !== "results" ? (
          <div
            className="sticky z-30 border-b border-border bg-background py-3"
            style={{ top: chromeHeight }}
          >
            <ProgressBar
              prominent
              label="Quiz progress"
              value={(answeredCount / questions.length) * 100}
              valueText={`Question ${index + 1} of ${questions.length}`}
            />
          </div>
        ) : null}

        <AnimatePresence mode="wait" initial={false}>
          {phase === "results" && result ? (
            <motion.div key="results" {...stepMotion}>
              <QuizResults
                result={result}
                saveState={saveState === "idle" ? "saving" : saveState}
                onRetry={retry}
                onSaveAgain={saveAgain}
                allowRetry={allowRetry}
                retryLabel={retryLabel}
                details={resultsDetails}
                footer={resultsFooter}
                passPercentage={passPercentage}
              />
            </motion.div>
          ) : question ? (
            <motion.form
              key={`${attempt}-${question.id}`}
              {...stepMotion}
              onSubmit={onSubmit}
              className="flex flex-col gap-6"
            >
              <QuizQuestion
                question={question}
                number={index + 1}
                total={questions.length}
                selectedOptionId={selectedId}
                revealed={phase === "feedback"}
                autoFocus={attempt > 0 || index > 0}
                onSelect={select}
              />
              <Button
                type="submit"
                size="lg"
                className="h-11 w-full px-5 sm:w-auto"
                disabled={phase === "answer" && !selectedId}
              >
                {submitLabel(phase, index, questions.length)}
              </Button>
            </motion.form>
          ) : null}
        </AnimatePresence>
      </div>
    </MotionConfig>
  );
}

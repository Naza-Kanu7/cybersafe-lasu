"use client";

import { useEffect, useId, useRef, useState } from "react";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { Bot, Check, X } from "lucide-react";
import { DecisionCardStack } from "@/components/learning/decision-card-stack";
import { ProgressBar } from "@/components/learning/progress-bar";
import { Button, buttonVariants } from "@/components/ui/button";
import { scenarioPath } from "@/lib/learning-paths";
import { cn } from "@/lib/utils";
import type { PasteCase, PasteDecisionScenario } from "@/types/scenario";

type PasteChoice = "safe" | "not-safe";

type PasteAnswer = {
  id: string;
  label: string;
  choice: PasteChoice;
  pastingIsSafe: boolean;
  correct: boolean;
  feedback: string;
};

type PasteDecisionProps = {
  scenario: PasteDecisionScenario;
  moduleTitle: string;
};

const focusableHeading =
  "outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";

export function PasteDecision({ scenario, moduleTitle }: PasteDecisionProps) {
  const [step, setStep] = useState(0);
  const [choice, setChoice] = useState<PasteChoice | null>(null);
  const [answers, setAnswers] = useState<readonly PasteAnswer[]>([]);
  const [visit, setVisit] = useState(0);
  const answering = useRef(false);
  const current = scenario.cases[step];

  function choose(next: PasteChoice) {
    if (!current || choice || answering.current) {
      return;
    }

    answering.current = true;

    const correct = (next === "safe") === current.pastingIsSafe;
    setChoice(next);
    setAnswers((existing) => [
      ...existing,
      {
        id: current.id,
        label: current.label,
        choice: next,
        pastingIsSafe: current.pastingIsSafe,
        correct,
        feedback: current.feedback,
      },
    ]);
  }

  function goNext() {
    answering.current = false;
    setChoice(null);
    setStep((value) => value + 1);
    setVisit((value) => value + 1);
  }

  function tryAgain() {
    answering.current = false;
    setChoice(null);
    setAnswers([]);
    setStep(0);
    setVisit((value) => value + 1);
  }

  return (
    <article className="flex max-w-2xl flex-col gap-6">
      <header>
        <p className="text-sm font-semibold text-primary">{moduleTitle}</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
          {scenario.title}
        </h1>
        <p className="mt-3 text-base leading-7 text-muted-foreground">{scenario.prompt}</p>
      </header>

      {current ? (
        <PasteStep
          key={current.id}
          card={current}
          index={step}
          total={scenario.cases.length}
          choice={choice}
          focusHeading={visit > 0}
          onChoose={choose}
          onNext={goNext}
        />
      ) : (
        <PasteSummary
          answers={answers}
          total={scenario.cases.length}
          scenariosHref={scenarioPath(scenario.moduleId)}
          onTryAgain={tryAgain}
        />
      )}
    </article>
  );
}

function PasteStep({
  card,
  index,
  total,
  choice,
  focusHeading,
  onChoose,
  onNext,
}: {
  card: PasteCase;
  index: number;
  total: number;
  choice: PasteChoice | null;
  focusHeading: boolean;
  onChoose: (choice: PasteChoice) => void;
  onNext: () => void;
}) {
  const headingRef = useRef<HTMLHeadingElement>(null);
  const headingId = useId();
  const correct = choice !== null && (choice === "safe") === card.pastingIsSafe;

  useEffect(() => {
    if (focusHeading) {
      headingRef.current?.focus();
    }
  }, [focusHeading]);

  return (
    <div className="flex flex-col gap-6">
      <ProgressBar
        label="Snippets"
        value={((index + 1) / total) * 100}
        valueText={`${index + 1} of ${total}`}
      />

      <DecisionCardStack
        eyebrow="Clipboard"
        headingId={headingId}
        headingRef={headingRef}
        title={card.label}
        index={index}
        total={total}
        legend="Is it safe to paste this into an AI tool?"
        choice={choice}
        left={{ value: "not-safe", label: "Not safe" }}
        right={{ value: "safe", label: "Safe" }}
        onChoose={onChoose}
      >
        <p className="text-sm leading-6 text-muted-foreground">{card.context}</p>
        <div className="mt-3 rounded-xl border border-border bg-neutral-50 p-3">
          <p className="flex items-center gap-2 text-xs font-semibold text-muted-foreground">
            <Bot className="size-4 text-primary" aria-hidden="true" />
            Pasting into an AI tool
          </p>
          <p className="mt-2 font-mono text-sm leading-6 break-words whitespace-pre-wrap">
            {card.clipboardText}
          </p>
        </div>
      </DecisionCardStack>

      {choice ? (
        <ChoiceFeedback
          correct={correct}
          pastingIsSafe={card.pastingIsSafe}
          choice={choice}
          feedback={card.feedback}
          isLast={index === total - 1}
          onNext={onNext}
        />
      ) : null}
    </div>
  );
}

function ChoiceFeedback({
  correct,
  pastingIsSafe,
  choice,
  feedback,
  isLast,
  onNext,
}: {
  correct: boolean;
  pastingIsSafe: boolean;
  choice: PasteChoice;
  feedback: string;
  isLast: boolean;
  onNext: () => void;
}) {
  const headingRef = useRef<HTMLHeadingElement>(null);
  const reduce = useReducedMotion() === true;

  useEffect(() => {
    headingRef.current?.focus();
  }, []);

  return (
    <motion.section
      aria-labelledby="paste-result-heading"
      initial={reduce ? false : { opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: reduce ? 0 : 0.28, ease: "easeOut" }}
      className="flex flex-col gap-4"
    >
      <div
        className={cn(
          "rounded-2xl border-2 p-5 shadow-sm",
          correct ? "border-success-600 bg-success-50" : "border-danger-600 bg-danger-50",
        )}
      >
        <div className="flex items-start gap-3">
          <motion.span
            aria-hidden="true"
            initial={reduce ? false : { opacity: 0, scale: 0.6 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 420, damping: 18 }}
            className={cn(
              "flex size-10 shrink-0 items-center justify-center rounded-full",
              correct
                ? "bg-success-700 text-success-foreground"
                : "bg-danger-700 text-danger-foreground",
            )}
          >
            {correct ? <Check className="size-5" /> : <X className="size-5" />}
          </motion.span>
          <div className="min-w-0">
            <h3
              id="paste-result-heading"
              ref={headingRef}
              tabIndex={-1}
              className={cn(
                "text-2xl font-semibold tracking-tight",
                focusableHeading,
                correct ? "text-success-800" : "text-danger-800",
              )}
            >
              {correct ? "Correct" : "Incorrect"}
            </h3>
            <p className="mt-2 text-base leading-7">{verdictSentence(pastingIsSafe, choice)}</p>
            <p className="mt-2 text-base leading-7">{feedback}</p>
          </div>
        </div>
      </div>
      <Button type="button" variant="outline" className="min-h-11 px-4 sm:w-fit" onClick={onNext}>
        {isLast ? "See your result" : "Next snippet"}
      </Button>
    </motion.section>
  );
}

function PasteSummary({
  answers,
  total,
  scenariosHref,
  onTryAgain,
}: {
  answers: readonly PasteAnswer[];
  total: number;
  scenariosHref: string;
  onTryAgain: () => void;
}) {
  const headingRef = useRef<HTMLHeadingElement>(null);
  const missedHeadingId = useId();
  const correctCount = answers.filter((answer) => answer.correct).length;
  const missed = answers.filter((answer) => !answer.correct);

  useEffect(() => {
    headingRef.current?.focus();
  }, []);

  return (
    <section className="flex flex-col gap-6" aria-labelledby="paste-summary-heading">
      <h2
        id="paste-summary-heading"
        ref={headingRef}
        tabIndex={-1}
        className={cn("text-3xl font-semibold tracking-tight", focusableHeading)}
      >
        {correctCount} of {total} correct
      </h2>
      {missed.length === 0 ? (
        <p className="text-base leading-7">You judged every snippet correctly.</p>
      ) : (
        <div className="flex flex-col gap-3">
          <h3 id={missedHeadingId} className="text-xl font-semibold tracking-tight">
            Snippets to review
          </h3>
          <ul aria-labelledby={missedHeadingId} className="flex list-none flex-col gap-3">
            {missed.map((answer) => (
              <li key={answer.id} className="rounded-xl border border-border bg-card p-4">
                <p className="font-medium leading-6">{answer.label}</p>
                <p className="mt-3 text-sm leading-6">
                  <span className="font-semibold text-destructive">Your choice: </span>
                  {choiceLabel(answer.choice)}
                </p>
                <p className="mt-1 text-sm leading-6">
                  <span className="font-semibold text-primary">Correct choice: </span>
                  {answer.pastingIsSafe ? "Safe" : "Not safe"}
                </p>
                <p className="mt-3 text-sm leading-6">{answer.feedback}</p>
              </li>
            ))}
          </ul>
        </div>
      )}
      <div className="flex flex-col gap-3 sm:flex-row">
        <Button type="button" variant="outline" className="min-h-11 px-4" onClick={onTryAgain}>
          Try again
        </Button>
        <Link
          href={scenariosHref}
          className={cn(buttonVariants({ variant: "outline" }), "min-h-11 px-4")}
        >
          Back to scenarios
        </Link>
      </div>
    </section>
  );
}

function choiceLabel(choice: PasteChoice): string {
  return choice === "safe" ? "Safe" : "Not safe";
}

function verdictSentence(pastingIsSafe: boolean, choice: PasteChoice): string {
  const chosen = choiceLabel(choice);
  const outcome = pastingIsSafe
    ? "This snippet is safe to paste."
    : "This snippet should stay out of the chat.";

  return `You chose ${chosen}. ${outcome}`;
}

"use client";

import { useEffect, useId, useRef, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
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

      <section aria-labelledby={headingId} className="flex flex-col gap-3">
        <h2
          id={headingId}
          ref={headingRef}
          tabIndex={-1}
          className={cn("text-xl font-semibold tracking-tight", focusableHeading)}
        >
          {card.label}
        </h2>
        <p className="text-sm leading-6 text-muted-foreground">{card.context}</p>
        <p className="rounded-xl border border-border bg-card p-4 text-base leading-7 break-words whitespace-pre-wrap">
          {card.clipboardText}
        </p>
      </section>

      {choice ? (
        <ChoiceFeedback
          correct={correct}
          pastingIsSafe={card.pastingIsSafe}
          choice={choice}
          feedback={card.feedback}
          isLast={index === total - 1}
          onNext={onNext}
        />
      ) : (
        <fieldset className="m-0 min-w-0 border-0 p-0">
          <legend className="text-base font-semibold">
            Is it safe to paste this into an AI tool?
          </legend>
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            <Button
              type="button"
              variant="outline"
              className="min-h-11 px-4"
              onClick={() => {
                onChoose("not-safe");
              }}
            >
              Not safe
            </Button>
            <Button
              type="button"
              variant="outline"
              className="min-h-11 px-4"
              onClick={() => {
                onChoose("safe");
              }}
            >
              Safe
            </Button>
          </div>
        </fieldset>
      )}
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

  useEffect(() => {
    headingRef.current?.focus();
  }, []);

  return (
    <motion.section
      aria-labelledby="paste-result-heading"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.18 }}
      className="flex flex-col gap-4"
    >
      <div
        className={cn(
          "rounded-xl border p-4",
          correct ? "border-primary/30 bg-primary/5" : "border-destructive/30 bg-destructive/5",
        )}
      >
        <h3
          id="paste-result-heading"
          ref={headingRef}
          tabIndex={-1}
          className={cn(
            "text-2xl font-semibold tracking-tight",
            focusableHeading,
            correct ? "text-primary" : "text-destructive",
          )}
        >
          {correct ? "Correct" : "Incorrect"}
        </h3>
        <p className="mt-2 text-base leading-7">{verdictSentence(pastingIsSafe, choice)}</p>
        <p className="mt-2 text-base leading-7">{feedback}</p>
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

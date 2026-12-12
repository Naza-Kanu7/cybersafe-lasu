"use client";

import { useEffect, useId, useRef, useState } from "react";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { Check, Mic, UserRound, X } from "lucide-react";
import { DecisionCardStack } from "@/components/learning/decision-card-stack";
import { ProgressBar } from "@/components/learning/progress-bar";
import { Button, buttonVariants } from "@/components/ui/button";
import { scenarioPath } from "@/lib/learning-paths";
import { cn } from "@/lib/utils";
import type { ScamCard, ScamCardsScenario, ScamVerdict } from "@/types/scenario";

type ScamChoice = "real" | "scam";

type ScamAnswer = {
  id: string;
  title: string;
  choice: ScamChoice;
  verdict: ScamVerdict;
  correct: boolean;
  feedback: string;
};

type ScamCardsProps = {
  scenario: ScamCardsScenario;
  moduleTitle: string;
};

const focusableHeading =
  "scroll-mt-20 outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";

const voiceBars = [35, 55, 40, 80, 60, 90, 45, 70, 50, 85, 40, 65, 30, 75, 55, 45];

export function ScamCards({ scenario, moduleTitle }: ScamCardsProps) {
  const [step, setStep] = useState(0);
  const [choice, setChoice] = useState<ScamChoice | null>(null);
  const [answers, setAnswers] = useState<readonly ScamAnswer[]>([]);
  const [visit, setVisit] = useState(0);
  const answering = useRef(false);
  const current = scenario.cards[step];

  function choose(next: ScamChoice) {
    if (!current || choice || answering.current) {
      return;
    }

    answering.current = true;
    const correct = choiceMatches(next, current.verdict);
    setChoice(next);
    setAnswers((existing) => [
      ...existing,
      {
        id: current.id,
        title: current.title,
        choice: next,
        verdict: current.verdict,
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
        <ScamStep
          key={current.id}
          card={current}
          index={step}
          total={scenario.cards.length}
          choice={choice}
          focusHeading={visit > 0}
          onChoose={choose}
          onNext={goNext}
        />
      ) : (
        <ScamSummary
          answers={answers}
          total={scenario.cards.length}
          scenariosHref={scenarioPath(scenario.moduleId)}
          onTryAgain={tryAgain}
        />
      )}
    </article>
  );
}

function ScamStep({
  card,
  index,
  total,
  choice,
  focusHeading,
  onChoose,
  onNext,
}: {
  card: ScamCard;
  index: number;
  total: number;
  choice: ScamChoice | null;
  focusHeading: boolean;
  onChoose: (choice: ScamChoice) => void;
  onNext: () => void;
}) {
  const headingRef = useRef<HTMLHeadingElement>(null);
  const headingId = useId();
  const correct = choice !== null && choiceMatches(choice, card.verdict);

  useEffect(() => {
    if (focusHeading) {
      headingRef.current?.focus();
    }
  }, [focusHeading]);

  return (
    <div className="flex flex-col gap-6">
      <ProgressBar
        label="Cards"
        value={((index + 1) / total) * 100}
        valueText={`${index + 1} of ${total}`}
      />

      <DecisionCardStack
        eyebrow={cardEyebrow(card.kind)}
        headingId={headingId}
        headingRef={headingRef}
        title={card.title}
        index={index}
        total={total}
        legend="Is this real or a scam?"
        choice={choice}
        left={{ value: "scam", label: "Scam" }}
        right={{ value: "real", label: "Real" }}
        onChoose={onChoose}
      >
        <ScamArtifact card={card} />
      </DecisionCardStack>

      {choice ? (
        <ChoiceFeedback
          correct={correct}
          verdict={card.verdict}
          choice={choice}
          feedback={card.feedback}
          isLast={index === total - 1}
          onNext={onNext}
        />
      ) : null}
    </div>
  );
}

function ScamArtifact({ card }: { card: ScamCard }) {
  if (card.kind === "profile") {
    return <ProfileCard body={card.body} />;
  }

  if (card.kind === "voice-note") {
    return <VoiceNote body={card.body} />;
  }

  return <MessageCard body={card.body} />;
}

function MessageCard({ body }: { body: string }) {
  return (
    <div className="rounded-2xl rounded-bl-md bg-neutral-100 px-3 py-3 shadow-sm">
      <p className="text-base leading-6 break-words whitespace-pre-wrap">{body}</p>
      <p className="mt-2 text-right text-[11px] leading-4 text-muted-foreground tabular-nums">Now</p>
    </div>
  );
}

function ProfileCard({ body }: { body: string }) {
  const rows = profileRows(body);

  return (
    <div className="rounded-xl bg-neutral-50 p-4">
      <div className="flex items-center gap-3">
        <span
          aria-hidden="true"
          className="flex size-14 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground ring-2 ring-lasu-gold ring-offset-2 ring-offset-neutral-50"
        >
          <UserRound className="size-7" />
        </span>
        <div>
          <p className="text-sm font-semibold">Profile</p>
          <p className="text-xs text-muted-foreground">Public details</p>
        </div>
      </div>
      <dl className="mt-4 flex flex-col gap-3">
        {rows.map((row, index) => (
          <div key={`${row.term}-${index}`}>
            {row.term ? (
              <dt className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                {row.term}
              </dt>
            ) : null}
            <dd className={cn("text-base leading-6 break-words", row.term ? "mt-1" : undefined)}>
              {row.detail}
            </dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

function VoiceNote({ body }: { body: string }) {
  const { lead, rest } = splitLead(body);
  const reduce = useReducedMotion() === true;

  return (
    <div className="rounded-2xl rounded-bl-md bg-neutral-100 px-3 py-3 shadow-sm">
      <div className="flex items-center gap-3">
        <span
          aria-hidden="true"
          className="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground"
        >
          <Mic className="size-5" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold">Voice note</p>
          {lead ? <p className="text-sm leading-6 break-words text-muted-foreground">{lead}</p> : null}
          <div aria-hidden="true" className="mt-2 flex h-8 items-end gap-0.5">
            {voiceBars.map((height, index) => (
              <motion.span
                key={index}
                className="w-1 origin-bottom rounded-full bg-primary/80"
                style={{ height: `${height}%` }}
                animate={reduce ? undefined : { scaleY: [1, 0.45, 1] }}
                transition={
                  reduce
                    ? undefined
                    : { duration: 1.1, repeat: Infinity, delay: (index % 5) * 0.08, ease: "easeInOut" }
                }
              />
            ))}
          </div>
        </div>
      </div>
      <p className="mt-4 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
        Transcript
      </p>
      <p className="mt-1 text-base leading-7 break-words">{rest || body}</p>
    </div>
  );
}

function ChoiceFeedback({
  correct,
  verdict,
  choice,
  feedback,
  isLast,
  onNext,
}: {
  correct: boolean;
  verdict: ScamVerdict;
  choice: ScamChoice;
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
      aria-labelledby="scam-result-heading"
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
              id="scam-result-heading"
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
            <p className="mt-2 text-base leading-7">{verdictSentence(verdict, choice)}</p>
            <h4 className="mt-4 text-base font-semibold">The tells</h4>
            <p className="mt-2 text-base leading-7">{feedback}</p>
          </div>
        </div>
      </div>
      <Button type="button" variant="outline" className="min-h-11 px-4 sm:w-fit" onClick={onNext}>
        {isLast ? "See your result" : "Next card"}
      </Button>
    </motion.section>
  );
}

function ScamSummary({
  answers,
  total,
  scenariosHref,
  onTryAgain,
}: {
  answers: readonly ScamAnswer[];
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
    <section className="flex flex-col gap-6" aria-labelledby="scam-summary-heading">
      <h2
        id="scam-summary-heading"
        ref={headingRef}
        tabIndex={-1}
        className={cn("text-3xl font-semibold tracking-tight", focusableHeading)}
      >
        {correctCount} of {total} correct
      </h2>
      {missed.length === 0 ? (
        <p className="text-base leading-7">You judged every card correctly.</p>
      ) : (
        <div className="flex flex-col gap-3">
          <h3 id={missedHeadingId} className="text-xl font-semibold tracking-tight">
            Cards to review
          </h3>
          <ul aria-labelledby={missedHeadingId} className="flex list-none flex-col gap-3">
            {missed.map((answer) => (
              <li key={answer.id} className="rounded-xl border border-border bg-card p-4">
                <p className="font-medium leading-6">{answer.title}</p>
                <p className="mt-3 text-sm leading-6">
                  <span className="font-semibold text-destructive">Your choice: </span>
                  {choiceLabel(answer.choice)}
                </p>
                <p className="mt-1 text-sm leading-6">
                  <span className="font-semibold text-primary">Correct choice: </span>
                  {verdictLabel(answer.verdict)}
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

function cardEyebrow(kind: ScamCard["kind"]): string {
  if (kind === "profile") {
    return "Profile";
  }
  if (kind === "voice-note") {
    return "Voice note";
  }
  return "Message";
}

function profileRows(body: string): { term: string; detail: string }[] {
  return body
    .split("\n")
    .map((line) => line.trim())
    .filter((line) => line.length > 0)
    .map((line) => {
      const splitAt = line.indexOf(": ");
      if (splitAt <= 0) {
        return { term: "", detail: line };
      }

      return { term: line.slice(0, splitAt), detail: line.slice(splitAt + 2) };
    });
}

function splitLead(body: string): { lead: string; rest: string } {
  const gap = body.indexOf("\n\n");
  if (gap === -1) {
    return { lead: "", rest: body.trim() };
  }

  return {
    lead: body.slice(0, gap).trim(),
    rest: body.slice(gap + 2).trim(),
  };
}

function choiceMatches(choice: ScamChoice, verdict: ScamVerdict): boolean {
  return choice === "scam" ? verdict === "scam" : verdict === "genuine";
}

function choiceLabel(choice: ScamChoice): string {
  return choice === "scam" ? "Scam" : "Real";
}

function verdictLabel(verdict: ScamVerdict): string {
  return verdict === "scam" ? "Scam" : "Real";
}

function verdictSentence(verdict: ScamVerdict, choice: ScamChoice): string {
  const outcome = verdict === "scam" ? "This is a scam." : "This is real.";
  return `You chose ${choiceLabel(choice)}. ${outcome}`;
}

"use client";

import { useEffect, useId, useRef, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { Mic, UserRound } from "lucide-react";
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

      <section aria-labelledby={headingId} className="flex flex-col gap-3">
        <h2
          id={headingId}
          ref={headingRef}
          tabIndex={-1}
          className={cn("text-xl font-semibold tracking-tight", focusableHeading)}
        >
          {card.title}
        </h2>
        <ScamArtifact card={card} />
      </section>

      {choice ? (
        <ChoiceFeedback
          correct={correct}
          verdict={card.verdict}
          choice={choice}
          feedback={card.feedback}
          isLast={index === total - 1}
          onNext={onNext}
        />
      ) : (
        <fieldset className="m-0 min-w-0 border-0 p-0">
          <legend className="text-base font-semibold">Is this real or a scam?</legend>
          <div className="mt-3 grid grid-cols-2 gap-3">
            <Button
              type="button"
              variant="outline"
              className="min-h-11 px-4"
              onClick={() => {
                onChoose("real");
              }}
            >
              Real
            </Button>
            <Button
              type="button"
              variant="outline"
              className="min-h-11 px-4"
              onClick={() => {
                onChoose("scam");
              }}
            >
              Scam
            </Button>
          </div>
        </fieldset>
      )}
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
    <div className="rounded-xl border border-border bg-muted/50 p-3 sm:p-4">
      <p className="px-1 text-sm font-semibold text-muted-foreground">Message</p>
      <div className="mt-3 rounded-2xl rounded-bl-md border border-border border-l-4 border-l-lasu-gold bg-card px-3 py-2">
        <p className="text-base leading-6 break-words whitespace-pre-wrap">{body}</p>
      </div>
    </div>
  );
}

function ProfileCard({ body }: { body: string }) {
  const rows = profileRows(body);

  return (
    <div className="rounded-xl border border-border bg-card p-4">
      <div className="flex items-center gap-3">
        <span
          aria-hidden="true"
          className="flex size-12 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary"
        >
          <UserRound className="size-6" />
        </span>
        <p className="text-sm font-semibold text-muted-foreground">Profile</p>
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

  return (
    <div className="rounded-xl border border-border bg-card p-4">
      <div className="flex items-center gap-3">
        <span
          aria-hidden="true"
          className="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary"
        >
          <Mic className="size-5" />
        </span>
        <div className="min-w-0">
          <p className="text-sm font-semibold">Voice note</p>
          {lead ? <p className="text-sm leading-6 break-words text-muted-foreground">{lead}</p> : null}
        </div>
      </div>
      <div aria-hidden="true" className="mt-4 flex h-8 items-end gap-0.5">
        {voiceBars.map((height, index) => (
          <span
            key={index}
            className="w-1 rounded-full bg-primary/70"
            style={{ height: `${height}%` }}
          />
        ))}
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

  useEffect(() => {
    headingRef.current?.focus();
  }, []);

  return (
    <motion.section
      aria-labelledby="scam-result-heading"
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
          id="scam-result-heading"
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
        <p className="mt-2 text-base leading-7">{verdictSentence(verdict, choice)}</p>
        <h4 className="mt-4 text-base font-semibold">The tells</h4>
        <p className="mt-2 text-base leading-7">{feedback}</p>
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

"use client";

import { useEffect, useId, useRef, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { Button, buttonVariants } from "@/components/ui/button";
import { scenarioPath } from "@/lib/learning-paths";
import { cn } from "@/lib/utils";
import type { ChatSimScenario, ChatSpeaker } from "@/types/scenario";

type ChatPhase = "choose" | "feedback" | "ending" | "summary";

type ChatReply = {
  stepId: string;
  choiceId: string;
  text: string;
  safe: boolean;
  feedback: string;
};

type ChatBubbleModel = {
  id: string;
  speaker: ChatSpeaker;
  text: string;
};

type ChatSimulationProps = {
  scenario: ChatSimScenario;
  moduleTitle: string;
};

const focusableHeading =
  "outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";

export function ChatSimulation({ scenario, moduleTitle }: ChatSimulationProps) {
  const opening = scenario.steps[0];
  const titleRef = useRef<HTMLHeadingElement>(null);
  const [seenStepIds, setSeenStepIds] = useState<readonly string[]>(opening ? [opening.id] : []);
  const [replies, setReplies] = useState<readonly ChatReply[]>([]);
  const [phase, setPhase] = useState<ChatPhase>(
    opening && opening.choices.length === 0 ? "ending" : "choose",
  );
  const phaseRef = useRef(phase);
  const [visit, setVisit] = useState(0);

  const current =
    scenario.steps.find((step) => step.id === seenStepIds[seenStepIds.length - 1]) ?? opening;
  const latestReply = replies[replies.length - 1];
  const latestChoice = current?.choices.find((choice) => choice.id === latestReply?.choiceId);
  const bubbles = transcriptOf(scenario, seenStepIds, replies);
  const focusLineId =
    seenStepIds.length > 1 && (phase === "choose" || phase === "ending")
      ? current?.lines[0]?.id
      : undefined;

  useEffect(() => {
    if (visit > 0) {
      titleRef.current?.focus();
    }
  }, [visit]);

  if (!opening || !current) {
    return (
      <p role="alert" className="text-base text-destructive">
        This chat has no messages.
      </p>
    );
  }

  function choose(choiceId: string) {
    if (phaseRef.current !== "choose" || !current) {
      return;
    }

    const choice = current.choices.find((item) => item.id === choiceId);
    if (!choice) {
      return;
    }

    phaseRef.current = "feedback";
    setReplies((existing) => [
      ...existing,
      {
        stepId: current.id,
        choiceId: choice.id,
        text: choice.text,
        safe: choice.safe,
        feedback: choice.feedback,
      },
    ]);
    setPhase("feedback");
  }

  function continueChat() {
    if (phaseRef.current !== "feedback" || !current || !latestReply) {
      return;
    }

    const choice = current.choices.find((item) => item.id === latestReply.choiceId);
    if (!choice?.nextStepId) {
      phaseRef.current = "summary";
      setPhase("summary");
      return;
    }

    const next = scenario.steps.find((step) => step.id === choice.nextStepId);
    if (!next) {
      phaseRef.current = "summary";
      setPhase("summary");
      return;
    }

    const nextPhase: ChatPhase = next.choices.length === 0 ? "ending" : "choose";
    phaseRef.current = nextPhase;
    setSeenStepIds((ids) => [...ids, next.id]);
    setPhase(nextPhase);
  }

  function showSummary() {
    if (phaseRef.current !== "ending") {
      return;
    }

    phaseRef.current = "summary";
    setPhase("summary");
  }

  function tryAgain() {
    const nextPhase: ChatPhase = opening.choices.length === 0 ? "ending" : "choose";
    phaseRef.current = nextPhase;
    setSeenStepIds([opening.id]);
    setReplies([]);
    setPhase(nextPhase);
    setVisit((value) => value + 1);
  }

  return (
    <article className="flex max-w-2xl flex-col gap-6">
      <header>
        <p className="text-sm font-semibold text-primary">{moduleTitle}</p>
        <h1
          ref={titleRef}
          tabIndex={-1}
          className={cn(
            "mt-2 text-3xl font-semibold tracking-tight text-balance sm:text-4xl",
            focusableHeading,
          )}
        >
          {scenario.title}
        </h1>
        <p className="mt-3 text-base leading-7 text-muted-foreground">{scenario.prompt}</p>
      </header>

      <ChatThread
        contactName={scenario.contactName}
        channel={scenario.channel}
        bubbles={bubbles}
        focusLineId={focusLineId}
      />

      {phase === "choose" ? (
        <ReplyChoices choices={current.choices} onChoose={choose} />
      ) : null}

      {phase === "feedback" && latestReply ? (
        <ReplyFeedback
          safe={latestReply.safe}
          feedback={latestReply.feedback}
          endsChat={!latestChoice?.nextStepId}
          onContinue={continueChat}
        />
      ) : null}

      {phase === "ending" ? (
        <div className="flex flex-col gap-3">
          <p className="text-sm leading-6 text-muted-foreground">The chat has ended.</p>
          <Button
            type="button"
            variant="outline"
            className="min-h-11 px-4 sm:w-fit"
            onClick={showSummary}
          >
            See your result
          </Button>
        </div>
      ) : null}

      {phase === "summary" ? (
        <ChatSummary
          replies={replies}
          scenariosHref={scenarioPath(scenario.moduleId)}
          onTryAgain={tryAgain}
        />
      ) : null}
    </article>
  );
}

function transcriptOf(
  scenario: ChatSimScenario,
  seenStepIds: readonly string[],
  replies: readonly ChatReply[],
): readonly ChatBubbleModel[] {
  const bubbles: ChatBubbleModel[] = [];

  for (const stepId of seenStepIds) {
    const step = scenario.steps.find((item) => item.id === stepId);
    if (!step) {
      continue;
    }

    for (const line of step.lines) {
      bubbles.push({ id: line.id, speaker: line.speaker, text: line.text });
    }

    const reply = replies.find((item) => item.stepId === stepId);
    if (reply) {
      bubbles.push({ id: reply.choiceId, speaker: "learner", text: reply.text });
    }
  }

  return bubbles;
}

function ChatThread({
  contactName,
  channel,
  bubbles,
  focusLineId,
}: {
  contactName: string;
  channel: string;
  bubbles: readonly ChatBubbleModel[];
  focusLineId?: string;
}) {
  const headingId = useId();

  return (
    <section aria-labelledby={headingId} className="rounded-xl border border-border bg-muted/50 p-3 sm:p-4">
      <div className="flex items-baseline justify-between gap-3 border-b border-border px-1 pb-3">
        <h2 id={headingId} className="text-base font-semibold">
          {contactName}
        </h2>
        <p className="text-sm text-muted-foreground">{channel}</p>
      </div>
      <div role="log" aria-labelledby={headingId} className="mt-3 flex flex-col gap-3">
        {bubbles.map((bubble) => (
          <ChatBubble
            key={bubble.id}
            contactName={contactName}
            bubble={bubble}
            focus={bubble.id === focusLineId}
          />
        ))}
      </div>
    </section>
  );
}

function ChatBubble({
  contactName,
  bubble,
  focus,
}: {
  contactName: string;
  bubble: ChatBubbleModel;
  focus: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const mine = bubble.speaker === "learner";
  const label = mine ? "You" : contactName;

  useEffect(() => {
    if (focus) {
      ref.current?.focus();
      ref.current?.scrollIntoView({ block: "nearest" });
    }
  }, [focus]);

  return (
    <div className={cn("flex", mine ? "justify-end" : "justify-start")}>
      <div
        ref={ref}
        tabIndex={-1}
        className={cn(
          "max-w-[85%] rounded-2xl px-3 py-2 outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
          mine
            ? "rounded-br-md bg-primary text-primary-foreground"
            : "rounded-bl-md border border-border border-l-4 border-l-lasu-gold bg-card text-card-foreground",
        )}
      >
        <p className={cn("text-xs font-semibold", mine ? "text-primary-foreground" : "text-muted-foreground")}>
          {label}
        </p>
        <p className="mt-1 text-base leading-6 break-words">{bubble.text}</p>
      </div>
    </div>
  );
}

function ReplyChoices({
  choices,
  onChoose,
}: {
  choices: ChatSimScenario["steps"][number]["choices"];
  onChoose: (choiceId: string) => void;
}) {
  return (
    <fieldset className="m-0 min-w-0 border-0 p-0">
      <legend className="text-base font-semibold">Choose a reply</legend>
      <div className="mt-3 flex flex-col gap-3">
        {choices.map((choice) => (
          <Button
            key={choice.id}
            type="button"
            variant="outline"
            className="h-auto min-h-11 w-full justify-start px-4 py-3 text-left whitespace-normal"
            onClick={() => {
              onChoose(choice.id);
            }}
          >
            {choice.text}
          </Button>
        ))}
      </div>
    </fieldset>
  );
}

function ReplyFeedback({
  safe,
  feedback,
  endsChat,
  onContinue,
}: {
  safe: boolean;
  feedback: string;
  endsChat: boolean;
  onContinue: () => void;
}) {
  const headingRef = useRef<HTMLHeadingElement>(null);
  const headingId = useId();

  useEffect(() => {
    headingRef.current?.focus();
  }, []);

  return (
    <motion.section
      aria-labelledby={headingId}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.18 }}
      className="flex flex-col gap-4"
    >
      <div
        className={cn(
          "rounded-xl border p-4",
          safe ? "border-primary/30 bg-primary/5" : "border-destructive/30 bg-destructive/5",
        )}
      >
        <h3
          id={headingId}
          ref={headingRef}
          tabIndex={-1}
          className={cn(
            "text-2xl font-semibold tracking-tight",
            focusableHeading,
            safe ? "text-primary" : "text-destructive",
          )}
        >
          {safe ? "Safer reply" : "Risky reply"}
        </h3>
        <p className="mt-2 text-base leading-7">{feedback}</p>
      </div>
      <Button type="button" variant="outline" className="min-h-11 px-4 sm:w-fit" onClick={onContinue}>
        {endsChat ? "See your result" : "Continue"}
      </Button>
    </motion.section>
  );
}

function ChatSummary({
  replies,
  scenariosHref,
  onTryAgain,
}: {
  replies: readonly ChatReply[];
  scenariosHref: string;
  onTryAgain: () => void;
}) {
  const headingRef = useRef<HTMLHeadingElement>(null);
  const headingId = useId();
  const safe = replies.filter((reply) => reply.safe);
  const risky = replies.filter((reply) => !reply.safe);

  useEffect(() => {
    headingRef.current?.focus();
  }, []);

  return (
    <section className="flex flex-col gap-6" aria-labelledby={headingId}>
      <h2
        id={headingId}
        ref={headingRef}
        tabIndex={-1}
        className={cn("text-3xl font-semibold tracking-tight", focusableHeading)}
      >
        {safe.length} of {replies.length} replies were safer
      </h2>
      {risky.length === 0 ? (
        <p className="text-base leading-7">Every reply on this path was the safer one.</p>
      ) : null}
      {safe.length === 0 ? (
        <p className="text-base leading-7">Each reply on this path was a risky one.</p>
      ) : null}
      {safe.length > 0 ? <ReplyGroup heading="What you did well" replies={safe} safe /> : null}
      {risky.length > 0 ? <ReplyGroup heading="What to change" replies={risky} safe={false} /> : null}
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

function ReplyGroup({
  heading,
  replies,
  safe,
}: {
  heading: string;
  replies: readonly ChatReply[];
  safe: boolean;
}) {
  const headingId = useId();

  return (
    <div className="flex flex-col gap-3">
      <h3 id={headingId} className="text-xl font-semibold tracking-tight">
        {heading}
      </h3>
      <ul aria-labelledby={headingId} className="flex list-none flex-col gap-3">
        {replies.map((reply) => (
          <li key={reply.choiceId} className="rounded-xl border border-border bg-card p-4">
            <p className={cn("text-sm font-semibold", safe ? "text-primary" : "text-destructive")}>
              {safe ? "Safer reply" : "Risky reply"}
            </p>
            <p className="mt-2 font-medium leading-6">{reply.text}</p>
            <p className="mt-2 text-sm leading-6">{reply.feedback}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}

"use client";

import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { Check, CheckCheck, X } from "lucide-react";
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
        typing={phase === "feedback" && Boolean(latestChoice?.nextStepId)}
        footer={
          phase === "choose" ? (
            <ReplyChoices choices={current.choices} onChoose={choose} />
          ) : null
        }
      />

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
  typing,
  footer,
}: {
  contactName: string;
  channel: string;
  bubbles: readonly ChatBubbleModel[];
  focusLineId?: string;
  typing: boolean;
  footer?: ReactNode;
}) {
  const headingId = useId();

  return (
    <section
      aria-labelledby={headingId}
      className="overflow-hidden rounded-2xl border border-border bg-card shadow-lg"
    >
      <div className="flex items-center gap-3 bg-primary px-3 py-3 text-primary-foreground">
        <span className="relative flex size-11 shrink-0 items-center justify-center rounded-full bg-card text-sm font-semibold text-primary">
          <span aria-hidden="true">{initials(contactName)}</span>
          <span
            aria-hidden="true"
            className="absolute right-0 bottom-0 size-3 rounded-full border-2 border-primary bg-success-500"
          />
        </span>
        <div className="min-w-0">
          <h2 id={headingId} className="truncate text-base font-semibold">
            {contactName}
          </h2>
          <p className="text-xs text-primary-foreground/80">
            {typing ? "typing…" : "online"}
            <span aria-hidden="true"> · </span>
            <span className="sr-only"> on </span>
            {channel}
          </p>
        </div>
      </div>
      <div
        role="log"
        aria-labelledby={headingId}
        className="flex max-h-[32rem] flex-col gap-2 overflow-y-auto bg-surface-sunken px-3 py-4 [background-image:radial-gradient(circle,color-mix(in_srgb,var(--lasu-blue)_18%,transparent)_1px,transparent_1px)] [background-size:16px_16px]"
      >
        <p className="mx-auto w-fit rounded-lg bg-card/90 px-3 py-1 text-xs font-medium text-muted-foreground shadow-xs">
          Today
        </p>
        {bubbles.map((bubble, index) => (
          <ChatBubble
            key={bubble.id}
            contactName={contactName}
            bubble={bubble}
            time={messageClock(index)}
            tail={bubbles[index - 1]?.speaker !== bubble.speaker}
            focus={bubble.id === focusLineId}
          />
        ))}
        {typing ? <TypingIndicator name={contactName} /> : null}
      </div>
      {footer ? <div className="border-t border-border bg-card px-3 py-3">{footer}</div> : null}
    </section>
  );
}

function ChatBubble({
  contactName,
  bubble,
  time,
  tail,
  focus,
}: {
  contactName: string;
  bubble: ChatBubbleModel;
  time: string;
  tail: boolean;
  focus: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion() === true;
  const mine = bubble.speaker === "learner";
  const label = mine ? "You" : contactName;

  useEffect(() => {
    if (focus) {
      ref.current?.focus();
      ref.current?.scrollIntoView({ block: "nearest" });
    }
  }, [focus]);

  return (
    <motion.div
      className={cn("flex", mine ? "justify-end" : "justify-start")}
      initial={reduce ? false : { opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: reduce ? 0 : 0.2 }}
    >
      <div
        ref={ref}
        tabIndex={-1}
        className={cn(
          "relative max-w-[85%] rounded-2xl px-3 py-2 shadow-sm outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
          mine
            ? "rounded-br-md bg-primary text-primary-foreground"
            : "rounded-bl-md bg-card text-card-foreground",
        )}
      >
        {tail ? (
          <span
            aria-hidden="true"
            className={cn(
              "absolute bottom-1.5 size-2.5 rotate-45",
              mine ? "-right-1 bg-primary" : "-left-1 bg-card",
            )}
          />
        ) : null}
        <p className={cn("text-xs font-semibold", mine ? "text-primary-foreground/80" : "text-primary")}>
          {label}
        </p>
        <p className="mt-0.5 text-base leading-6 break-words">{bubble.text}</p>
        <p
          className={cn(
            "mt-1 flex items-center justify-end gap-1 text-[11px] leading-4 tabular-nums",
            mine ? "text-primary-foreground/80" : "text-muted-foreground",
          )}
        >
          <span>{time}</span>
          {mine ? <CheckCheck aria-hidden="true" className="size-3.5 text-lasu-gold-200" /> : null}
        </p>
      </div>
    </motion.div>
  );
}

function TypingIndicator({ name }: { name: string }) {
  const reduce = useReducedMotion() === true;

  return (
    <div className="flex justify-start" role="status">
      <div className="rounded-2xl rounded-bl-md bg-card px-3 py-3 shadow-sm">
        <span className="sr-only">{name} is typing</span>
        <span aria-hidden="true" className="flex items-center gap-1">
          {[0, 1, 2].map((dot) => (
            <motion.span
              key={dot}
              className="size-1.5 rounded-full bg-muted-foreground"
              animate={reduce ? undefined : { y: [0, -3, 0] }}
              transition={
                reduce
                  ? undefined
                  : { duration: 0.8, repeat: Infinity, delay: dot * 0.15, ease: "easeInOut" }
              }
            />
          ))}
        </span>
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
      <div className="mt-3 flex flex-col gap-2">
        {choices.map((choice) => (
          <Button
            key={choice.id}
            type="button"
            variant="secondary"
            className="h-auto min-h-11 w-full justify-start rounded-2xl px-4 py-3 text-left whitespace-normal"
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
  const reduce = useReducedMotion() === true;

  useEffect(() => {
    headingRef.current?.focus();
  }, []);

  return (
    <motion.section
      aria-labelledby={headingId}
      initial={reduce ? false : { opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: reduce ? 0 : 0.28, ease: "easeOut" }}
      className="flex flex-col gap-4"
    >
      <div
        className={cn(
          "rounded-2xl border-2 p-5 shadow-sm",
          safe ? "border-success-600 bg-success-50" : "border-danger-600 bg-danger-50",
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
              safe ? "bg-success-700 text-success-foreground" : "bg-danger-700 text-danger-foreground",
            )}
          >
            {safe ? <Check className="size-5" /> : <X className="size-5" />}
          </motion.span>
          <div className="min-w-0">
            <h3
              id={headingId}
              ref={headingRef}
              tabIndex={-1}
              className={cn(
                "text-2xl font-semibold tracking-tight",
                focusableHeading,
                safe ? "text-success-800" : "text-danger-800",
              )}
            >
              {safe ? "Safer reply" : "Risky reply"}
            </h3>
            <p className="mt-2 text-base leading-7">{feedback}</p>
          </div>
        </div>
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

function messageClock(index: number): string {
  const total = 9 * 60 + 14 + index;
  const hour24 = Math.floor(total / 60) % 24;
  const minute = total % 60;
  const hour12 = hour24 % 12 || 12;
  const suffix = hour24 >= 12 ? "pm" : "am";
  return `${hour12}:${minute.toString().padStart(2, "0")} ${suffix}`;
}

function initials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0] ?? "")
    .join("")
    .toUpperCase();
}

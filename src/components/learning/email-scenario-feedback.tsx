"use client";

import { useEffect, useId, useRef } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { Button, buttonVariants } from "@/components/ui/button";
import type { EmailAttemptReview } from "@/lib/email-scenario";
import { cn } from "@/lib/utils";

type EmailScenarioFeedbackProps = {
  phishing: boolean;
  verdictExplanation: string;
  review: EmailAttemptReview;
  scenariosHref: string;
  onTryAgain: () => void;
};

export function EmailScenarioFeedback({
  phishing,
  verdictExplanation,
  review,
  scenariosHref,
  onTryAgain,
}: EmailScenarioFeedbackProps) {
  const headingRef = useRef<HTMLHeadingElement>(null);
  const flagsHeadingId = useId();
  const falseAlarmHeadingId = useId();
  const redFlags = review.flags.filter((flag) => flag.suspicious);
  const foundCount = redFlags.filter((flag) => flag.outcome === "found").length;
  const falseAlarms = review.flags.filter((flag) => flag.outcome === "false-alarm");

  useEffect(() => {
    headingRef.current?.focus();
  }, []);

  return (
    <motion.section
      aria-labelledby="email-result-heading"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.18 }}
      className="flex flex-col gap-6"
    >
      <div
        className={cn(
          "rounded-xl border p-4",
          review.correct ? "border-primary/30 bg-primary/5" : "border-destructive/30 bg-destructive/5",
        )}
      >
        <h2
          id="email-result-heading"
          ref={headingRef}
          tabIndex={-1}
          className={cn(
            "text-2xl font-semibold tracking-tight outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
            review.correct ? "text-primary" : "text-destructive",
          )}
        >
          {review.correct ? "Correct" : "Incorrect"}
        </h2>
        <p className="mt-2 text-base leading-7">{verdictSentence(phishing, review)}</p>
        <p className="mt-2 text-base leading-7">{verdictExplanation}</p>
        <p className="mt-3 text-sm font-semibold">
          You found {foundCount} of {redFlags.length} red flags.
        </p>
      </div>

      <div className="flex flex-col gap-3">
        <h3 id={flagsHeadingId} className="text-xl font-semibold tracking-tight">
          Red flags
        </h3>
        <ul aria-labelledby={flagsHeadingId} className="flex list-none flex-col gap-3">
          {redFlags.map((flag) => {
            const found = flag.outcome === "found";

            return (
              <li
                key={flag.id}
                className={cn(
                  "rounded-xl border p-4",
                  found ? "border-primary/30 bg-card" : "border-destructive/30 bg-card",
                )}
              >
                <p className={cn("text-sm font-semibold", found ? "text-primary" : "text-destructive")}>
                  {found ? "Found" : "Missed"}
                  <span className="text-foreground"> · {flag.label}</span>
                </p>
                <p className="mt-1 font-medium break-all">{flag.detail}</p>
                <p className="mt-2 text-sm leading-6">{flag.explanation}</p>
              </li>
            );
          })}
        </ul>
      </div>

      {falseAlarms.length > 0 ? (
        <div className="flex flex-col gap-3">
          <h3 id={falseAlarmHeadingId} className="text-xl font-semibold tracking-tight">
            Marked, but not a red flag
          </h3>
          <ul aria-labelledby={falseAlarmHeadingId} className="flex list-none flex-col gap-3">
            {falseAlarms.map((flag) => (
              <li key={flag.id} className="rounded-xl border border-accent bg-secondary/40 p-4">
                <p className="text-sm font-semibold">
                  Not a red flag
                  <span className="font-medium"> · {flag.label}</span>
                </p>
                <p className="mt-1 font-medium break-all">{flag.detail}</p>
                <p className="mt-2 text-sm leading-6">{flag.explanation}</p>
              </li>
            ))}
          </ul>
        </div>
      ) : null}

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
    </motion.section>
  );
}

function verdictSentence(phishing: boolean, review: EmailAttemptReview): string {
  if (phishing && review.correct) {
    return "You marked this message as phishing.";
  }
  if (phishing) {
    return "You marked this message as safe. It is phishing.";
  }
  if (review.correct) {
    return "You marked this message as safe.";
  }

  return "You marked this message as phishing. It is safe.";
}

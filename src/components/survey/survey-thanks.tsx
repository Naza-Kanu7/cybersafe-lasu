"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { surveyCopy } from "@/data/survey";
import { formatSusScore } from "@/lib/sus-score";
import { certificatePath } from "@/lib/learning-paths";
import { cn } from "@/lib/utils";
import type { SusResponse } from "@/types/survey";

const primaryLinkClass = cn(buttonVariants({ size: "lg" }), "h-11 w-full px-5 text-base sm:w-auto");

const outlineLinkClass = cn(
  buttonVariants({ variant: "outline", size: "lg" }),
  "h-11 w-full px-5 text-base sm:w-auto",
);

type SurveyThanksProps = {
  response: SusResponse;
  justSubmitted: boolean;
};

export function SurveyThanks({ response, justSubmitted }: SurveyThanksProps) {
  const headingRef = useRef<HTMLHeadingElement>(null);
  const score = formatSusScore(response.score);

  useEffect(() => {
    headingRef.current?.focus();
  }, []);

  return (
    <div className="rounded-xl border border-border bg-card p-4 sm:p-6">
      <h1
        ref={headingRef}
        tabIndex={-1}
        className="text-3xl font-semibold tracking-tight outline-none sm:text-4xl"
      >
        {justSubmitted ? surveyCopy.thanksTitle : surveyCopy.savedTitle}
      </h1>
      <p className="mt-3 text-base leading-7 text-muted-foreground">
        {justSubmitted ? surveyCopy.thanksBody : surveyCopy.savedBody}
      </p>
      {score ? (
        <p className="mt-4 text-base leading-7">
          <span className="text-muted-foreground">{surveyCopy.scoreLabel}: </span>
          <span className="font-semibold tabular-nums">{score}</span> {surveyCopy.scoreOutOf}
        </p>
      ) : null}
      <p className="mt-1 text-sm leading-6 text-muted-foreground">{surveyCopy.scoreNote}</p>
      <div className="mt-5 flex flex-col gap-3 sm:flex-row">
        <Link href="/dashboard" className={primaryLinkClass}>
          {surveyCopy.dashboard}
        </Link>
        <Link href={certificatePath} className={outlineLinkClass}>
          {surveyCopy.certificate}
        </Link>
      </div>
    </div>
  );
}

"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { CircleCheck } from "lucide-react";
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
    <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-md">
      <div className="h-1.5 bg-lasu-gold" aria-hidden="true" />
      <div className="p-5 sm:p-8">
        <span className="flex size-12 items-center justify-center rounded-2xl bg-lasu-gold-100 text-lasu-gold-800">
          <CircleCheck className="size-6" aria-hidden="true" />
        </span>
        <h1
          ref={headingRef}
          tabIndex={-1}
          className="mt-4 font-heading text-3xl font-semibold tracking-tight outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring sm:text-4xl"
        >
          {justSubmitted ? surveyCopy.thanksTitle : surveyCopy.savedTitle}
        </h1>
        <p className="mt-3 text-base leading-7 text-muted-foreground">
          {justSubmitted ? surveyCopy.thanksBody : surveyCopy.savedBody}
        </p>
        {score ? (
          <p className="mt-6 rounded-2xl border border-border bg-lasu-blue-50 px-5 py-4">
            <span className="block text-sm font-medium text-muted-foreground">{surveyCopy.scoreLabel}</span>
            <span className="mt-1 block font-heading text-5xl font-semibold tracking-tight text-primary tabular-nums">
              {score}
            </span>
            <span className="mt-1 block text-sm text-muted-foreground">{surveyCopy.scoreOutOf}</span>
          </p>
        ) : null}
        <p className="mt-3 text-sm leading-6 text-muted-foreground">{surveyCopy.scoreNote}</p>
        <div className="mt-6 flex flex-col gap-3 sm:flex-row">
          <Link href="/dashboard" className={primaryLinkClass}>
            {surveyCopy.dashboard}
          </Link>
          <Link href={certificatePath} className={outlineLinkClass}>
            {surveyCopy.certificate}
          </Link>
        </div>
      </div>
    </div>
  );
}

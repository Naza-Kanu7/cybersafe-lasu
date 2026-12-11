"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { consentNotice } from "@/data/consent";
import { ConsentForm } from "@/components/consent/consent-form";
import { ConsentNotice } from "@/components/consent/consent-notice";
import { buttonVariants } from "@/components/ui/button";
import { preAssessmentPath } from "@/lib/learning-paths";
import { cn } from "@/lib/utils";
import { assessmentService } from "@/services";

type LoadState = "loading" | "form" | "recorded";

export function ConsentFlow() {
  const [state, setState] = useState<LoadState>("loading");

  useEffect(() => {
    let active = true;

    assessmentService
      .getCurrentParticipation()
      .then((record) => {
        if (!active) {
          return;
        }
        setState(record?.consent.accepted ? "recorded" : "form");
      })
      .catch(() => {
        if (!active) {
          return;
        }
        setState("form");
      });

    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="flex max-w-2xl flex-col gap-8">
      <header>
        <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">{consentNotice.title}</h1>
        <p className="mt-3 text-base leading-7 text-muted-foreground">{consentNotice.intro}</p>
      </header>

      <ConsentNotice />

      {state === "loading" ? (
        <p role="status" className="text-base text-muted-foreground">
          {consentNotice.loadingLabel}
        </p>
      ) : null}

      {state === "recorded" ? (
        <div className="rounded-xl border border-border bg-card p-4 sm:p-6">
          <h2 className="text-xl font-semibold tracking-tight">{consentNotice.recordedTitle}</h2>
          <p className="mt-2 text-base leading-7 text-muted-foreground">{consentNotice.recordedBody}</p>
          <Link
            href={preAssessmentPath}
            className={cn(buttonVariants({ size: "lg" }), "mt-5 h-11 w-full px-5 text-base sm:w-auto")}
          >
            {consentNotice.continueLabel}
          </Link>
        </div>
      ) : null}

      {state === "form" ? <ConsentForm /> : null}
    </div>
  );
}

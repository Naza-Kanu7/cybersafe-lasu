"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { CircleCheck } from "lucide-react";
import { consentNotice } from "@/data/consent";
import { ConsentForm } from "@/components/consent/consent-form";
import { ConsentNotice } from "@/components/consent/consent-notice";
import { PageHeader } from "@/components/layout/page-header";
import { Skeleton } from "@/components/layout/skeleton";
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
    <div className="flex max-w-3xl flex-col gap-8">
      <PageHeader
        kicker="Before you begin"
        title={consentNotice.title}
        description={consentNotice.intro}
      />

      <ConsentNotice />

      {state === "loading" ? (
        <div role="status" className="flex flex-col gap-3">
          <p className="text-sm text-muted-foreground">{consentNotice.loadingLabel}</p>
          <Skeleton className="h-28 w-full" />
          <Skeleton className="h-72 w-full" />
        </div>
      ) : null}

      {state === "recorded" ? (
        <div className="rounded-2xl border border-success-200 bg-card p-5 shadow-sm sm:p-6">
          <span className="flex size-12 items-center justify-center rounded-2xl bg-success-100 text-success-800">
            <CircleCheck className="size-6" aria-hidden="true" />
          </span>
          <h2 className="mt-4 font-heading text-xl font-semibold tracking-tight">
            {consentNotice.recordedTitle}
          </h2>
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

"use client";

import { useEffect, useState } from "react";
import { SurveyForm } from "@/components/survey/survey-form";
import { SurveyThanks } from "@/components/survey/survey-thanks";
import { PageHeader } from "@/components/layout/page-header";
import { Skeleton } from "@/components/layout/skeleton";
import { surveyCopy } from "@/data/survey";
import { surveyService } from "@/services";
import type { SusResponse } from "@/types/survey";

type FlowState =
  | { kind: "loading" }
  | { kind: "error" }
  | { kind: "form" }
  | { kind: "thanks"; response: SusResponse; justSubmitted: boolean };

export function SurveyFlow() {
  const [state, setState] = useState<FlowState>({ kind: "loading" });

  useEffect(() => {
    let active = true;

    surveyService
      .getCurrentResponse()
      .then((response) => {
        if (!active) {
          return;
        }
        setState(
          response ? { kind: "thanks", response, justSubmitted: false } : { kind: "form" },
        );
      })
      .catch(() => {
        if (!active) {
          return;
        }
        setState({ kind: "error" });
      });

    return () => {
      active = false;
    };
  }, []);

  if (state.kind === "thanks") {
    return <SurveyThanks response={state.response} justSubmitted={state.justSubmitted} />;
  }

  return (
    <div className="flex flex-col gap-8">
      <PageHeader kicker="Usability survey" title={surveyCopy.title} description={surveyCopy.intro} />

      {state.kind === "loading" ? (
        <div role="status" className="flex flex-col gap-3">
          <p className="text-sm text-muted-foreground">{surveyCopy.loading}</p>
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-40 w-full" />
        </div>
      ) : null}

      {state.kind === "error" ? (
        <p
          role="alert"
          className="rounded-xl border border-destructive/30 bg-danger-50 px-4 py-3 text-sm text-destructive"
        >
          {surveyCopy.loadError}
        </p>
      ) : null}

      {state.kind === "form" ? (
        <SurveyForm
          onSaved={(response) => {
            setState({ kind: "thanks", response, justSubmitted: true });
          }}
        />
      ) : null}
    </div>
  );
}

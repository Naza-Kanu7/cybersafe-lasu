"use client";

import { useEffect, useState } from "react";
import { SurveyForm } from "@/components/survey/survey-form";
import { SurveyThanks } from "@/components/survey/survey-thanks";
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
      <header>
        <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">{surveyCopy.title}</h1>
        <p className="mt-3 text-base leading-7 text-muted-foreground">{surveyCopy.intro}</p>
      </header>

      {state.kind === "loading" ? (
        <p role="status" className="text-base text-muted-foreground">
          {surveyCopy.loading}
        </p>
      ) : null}

      {state.kind === "error" ? (
        <p role="alert" className="text-sm text-destructive">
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

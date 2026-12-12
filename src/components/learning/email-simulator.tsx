"use client";

import { useRef, useState } from "react";
import { ShieldAlert, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { EmailScenarioFeedback } from "@/components/learning/email-scenario-feedback";
import { SimulatedEmail } from "@/components/learning/simulated-email";
import { reviewEmailAttempt, type EmailAttemptReview } from "@/lib/email-scenario";
import { scenarioPath } from "@/lib/learning-paths";
import type { EmailSimulatorScenario, EmailVerdict } from "@/types/scenario";

type EmailSimulatorProps = {
  scenario: EmailSimulatorScenario;
  moduleTitle: string;
};

export function EmailSimulator({ scenario, moduleTitle }: EmailSimulatorProps) {
  const [selectedIds, setSelectedIds] = useState<readonly string[]>([]);
  const [review, setReview] = useState<EmailAttemptReview | null>(null);
  const instructionRef = useRef<HTMLParagraphElement>(null);

  function toggle(flagId: string) {
    if (review) {
      return;
    }

    setSelectedIds((current) =>
      current.includes(flagId)
        ? current.filter((id) => id !== flagId)
        : [...current, flagId],
    );
  }

  function choose(choice: EmailVerdict) {
    setReview(reviewEmailAttempt(scenario, selectedIds, choice));
  }

  function tryAgain() {
    setSelectedIds([]);
    setReview(null);
    instructionRef.current?.focus();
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

      {review ? null : (
        <p
          ref={instructionRef}
          tabIndex={-1}
          className="text-sm leading-6 text-muted-foreground outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
        >
          Gold highlights can be marked. Tap the sender, any dotted wording, a link, or an
          attachment. Tap again to clear it. Links stay on this page.
        </p>
      )}

      <SimulatedEmail
        message={scenario.message}
        selectedIds={selectedIds}
        review={review}
        onToggle={toggle}
      />

      {review ? (
        <EmailScenarioFeedback
          phishing={scenario.phishing}
          verdictExplanation={scenario.verdictExplanation}
          review={review}
          scenariosHref={scenarioPath(scenario.moduleId)}
          onTryAgain={tryAgain}
        />
      ) : (
        <fieldset className="m-0 min-w-0 border-0 p-0">
          <legend className="text-base font-semibold">Is this message safe or phishing?</legend>
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            <Button
              type="button"
              variant="destructive"
              className="min-h-12 px-4 text-base"
              onClick={() => {
                choose("phishing");
              }}
            >
              <ShieldAlert aria-hidden="true" />
              Phishing
            </Button>
            <Button
              type="button"
              className="min-h-12 px-4 text-base"
              onClick={() => {
                choose("safe");
              }}
            >
              <ShieldCheck aria-hidden="true" />
              Safe
            </Button>
          </div>
        </fieldset>
      )}
    </article>
  );
}

"use client";

import { useId, useRef, useState } from "react";
import { motion } from "framer-motion";
import { PasswordStrengthMeter } from "@/components/learning/password-strength-meter";
import { Button } from "@/components/ui/button";
import { suggestPassphrase } from "@/lib/passphrase";
import {
  PASSWORD_PRIVACY_NOTE,
  checkPasswordRequirements,
} from "@/lib/password-strength";
import { cn } from "@/lib/utils";
import type { PasswordBuilderScenario } from "@/types/scenario";

type PassphraseBuilderProps = {
  scenario: PasswordBuilderScenario;
  moduleTitle: string;
};

export function PassphraseBuilder({ scenario, moduleTitle }: PassphraseBuilderProps) {
  const [passphrase, setPassphrase] = useState("");
  const [visible, setVisible] = useState(false);
  const inputId = useId();
  const privacyId = useId();
  const hintId = useId();
  const tipsId = useId();
  const checksId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const checks = checkPasswordRequirements(passphrase, scenario.requirements);
  const allMet = checks.every((check) => check.met);

  function suggest() {
    setPassphrase(suggestPassphrase(4));
    setVisible(true);
    inputRef.current?.focus();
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

      <section aria-labelledby={tipsId} className="flex flex-col gap-3">
        <h2 id={tipsId} className="text-xl font-semibold tracking-tight">
          What to remember
        </h2>
        <ul className="flex list-none flex-col gap-3">
          {scenario.tips.map((tip) => (
            <li key={tip.id} className="rounded-xl border border-border bg-card p-4">
              <h3 className="font-semibold">{tip.title}</h3>
              <p className="mt-2 text-sm leading-6">{tip.body}</p>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="passphrase-field-heading" className="flex flex-col gap-4">
        <h2 id="passphrase-field-heading" className="text-xl font-semibold tracking-tight">
          Your passphrase
        </h2>
        <p
          id={privacyId}
          role="note"
          className="rounded-xl border border-accent bg-secondary px-4 py-3 text-sm leading-6 text-secondary-foreground"
        >
          {PASSWORD_PRIVACY_NOTE}
        </p>
        <div className="flex flex-col gap-2">
          <label htmlFor={inputId} className="text-base font-semibold">
            Passphrase
          </label>
          {/* Text, rather than a password field, so the browser is not asked to save it. */}
          <input
            ref={inputRef}
            id={inputId}
            name="practice-passphrase"
            type="text"
            value={passphrase}
            maxLength={128}
            autoComplete="off"
            autoCapitalize="off"
            autoCorrect="off"
            spellCheck={false}
            translate="no"
            aria-describedby={`${privacyId} ${hintId}`}
            onChange={(event) => {
              setPassphrase(event.target.value);
            }}
            className={cn(
              "min-h-11 w-full rounded-lg border border-input bg-card px-3 text-base outline-none",
              "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
              !visible && passphrase !== "" && "[-webkit-text-security:disc]",
            )}
          />
        </div>
        <p id={hintId} className="text-sm leading-6 text-muted-foreground">
          Show it on your own phone, and hide it on a shared screen. A suggestion is chosen on
          this page from a short word list. For a real account, let a password manager generate
          one and store it.
        </p>
        <div className="flex flex-col gap-3 sm:flex-row">
          <Button
            type="button"
            variant="outline"
            className="min-h-11 px-4"
            aria-pressed={visible}
            onClick={() => {
              setVisible((current) => !current);
            }}
          >
            {visible ? "Hide passphrase" : "Show passphrase"}
          </Button>
          <Button type="button" variant="outline" className="min-h-11 px-4" onClick={suggest}>
            Suggest four words
          </Button>
        </div>
        <PasswordStrengthMeter password={passphrase} />
      </section>

      <section aria-labelledby={checksId} className="flex flex-col gap-3">
        <h2 id={checksId} className="text-xl font-semibold tracking-tight">
          Checks
        </h2>
        <ul aria-labelledby={checksId} className="flex list-none flex-col gap-2">
          {checks.map((check) => (
            <li key={check.label} className="flex items-start gap-3 text-sm leading-6">
              <span
                className={cn(
                  "w-16 shrink-0 font-semibold",
                  check.met ? "text-primary" : "text-muted-foreground",
                )}
              >
                {check.met ? "Met" : "Not yet"}
              </span>
              <span>{check.label}</span>
            </li>
          ))}
        </ul>
      </section>

      {allMet ? (
        <motion.section
          aria-labelledby="passphrase-result-heading"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.18 }}
          className="rounded-xl border border-primary/30 bg-primary/5 p-4"
        >
          <h2
            id="passphrase-result-heading"
            className="text-2xl font-semibold tracking-tight text-primary"
          >
            Ready to use
          </h2>
          <p aria-live="polite" className="mt-2 text-base leading-7">
            {scenario.successFeedback}
          </p>
        </motion.section>
      ) : null}
    </article>
  );
}

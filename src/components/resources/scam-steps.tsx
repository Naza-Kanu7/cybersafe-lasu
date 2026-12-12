"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { SectionHeading } from "@/components/layout/section-heading";
import { resourcesSection, scamIntro, scamSteps, scamTitle } from "@/data/resources";
import { cn } from "@/lib/utils";

export function ScamSteps() {
  const section = resourcesSection.scammed;
  const [openId, setOpenId] = useState<string | null>(scamSteps[0]?.id ?? null);

  return (
    <section
      id={section.id}
      tabIndex={-1}
      aria-labelledby={`${section.id}-heading`}
      className="scroll-mt-24 outline-none focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
    >
      <SectionHeading id={`${section.id}-heading`} title={scamTitle} description={scamIntro} />
      <ol className="mt-5 flex list-none flex-col gap-3">
        {scamSteps.map((step, index) => {
          const open = openId === step.id;
          const buttonId = `scam-step-${step.id}`;
          const panelId = `scam-step-panel-${step.id}`;

          return (
            <li
              key={step.id}
              className={cn(
                "overflow-hidden rounded-2xl border bg-card shadow-sm",
                open ? "border-primary" : "border-border",
              )}
            >
              <h3>
                <button
                  type="button"
                  id={buttonId}
                  aria-expanded={open}
                  aria-controls={panelId}
                  className={cn(
                    "flex w-full min-h-16 items-center gap-3 px-4 py-3 text-left outline-none transition-colors hover:bg-lasu-blue-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring active:bg-lasu-blue-100",
                    open && "bg-lasu-blue-50",
                  )}
                  onClick={() => {
                    setOpenId(open ? null : step.id);
                  }}
                >
                  <span
                    aria-hidden="true"
                    className="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary text-base font-semibold text-primary-foreground"
                  >
                    {index + 1}
                  </span>
                  <span className="min-w-0 flex-1 font-heading text-lg font-semibold tracking-tight">
                    {step.title}
                  </span>
                  <ChevronDown
                    className={cn(
                      "size-5 shrink-0 text-muted-foreground motion-safe:transition-transform",
                      open && "rotate-180",
                    )}
                    aria-hidden="true"
                  />
                </button>
              </h3>
              <div
                id={panelId}
                role="region"
                aria-labelledby={buttonId}
                hidden={!open}
                className="border-t border-border px-4 py-4 sm:px-5"
              >
                <p className="text-base leading-7 text-muted-foreground">{step.body}</p>
              </div>
            </li>
          );
        })}
      </ol>
    </section>
  );
}

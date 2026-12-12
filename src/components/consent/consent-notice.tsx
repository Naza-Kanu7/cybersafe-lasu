import { ClipboardList, Hand, ScrollText, ShieldCheck, type LucideIcon } from "lucide-react";
import { consentNotice } from "@/data/consent";

const sectionIcons = {
  purpose: ScrollText,
  data: ClipboardList,
  voluntary: Hand,
  anonymity: ShieldCheck,
} as const satisfies Record<(typeof consentNotice.sections)[number]["id"], LucideIcon>;

export function ConsentNotice() {
  return (
    <div className="flex flex-col gap-4">
      {consentNotice.sections.map((section) => {
        const Icon = sectionIcons[section.id];

        return (
          <section
            key={section.id}
            aria-labelledby={section.id}
            className="rounded-2xl border border-border bg-card p-5 shadow-sm sm:p-6"
          >
            <div className="flex items-start gap-4">
              <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-lasu-blue-50 text-primary">
                <Icon className="size-5" aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <h2 id={section.id} className="font-heading text-xl font-semibold tracking-tight">
                  {section.title}
                </h2>
                {section.paragraphs.map((paragraph) => (
                  <p key={paragraph} className="mt-2 text-base leading-7 text-muted-foreground">
                    {paragraph}
                  </p>
                ))}
              </div>
            </div>
          </section>
        );
      })}
    </div>
  );
}

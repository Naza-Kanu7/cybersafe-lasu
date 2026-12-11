import { consentNotice } from "@/data/consent";

export function ConsentNotice() {
  return (
    <div className="flex flex-col gap-5">
      {consentNotice.sections.map((section) => (
        <section key={section.id} className="border-t border-border pt-5" aria-labelledby={section.id}>
          <h2 id={section.id} className="text-xl font-semibold tracking-tight">
            {section.title}
          </h2>
          {section.paragraphs.map((paragraph) => (
            <p key={paragraph} className="mt-2 text-base leading-7 text-muted-foreground">
              {paragraph}
            </p>
          ))}
        </section>
      ))}
    </div>
  );
}

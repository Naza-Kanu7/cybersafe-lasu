import { resourcesSection, scamIntro, scamSteps, scamTitle } from "@/data/resources";

export function ScamSteps() {
  const section = resourcesSection.scammed;

  return (
    <section
      id={section.id}
      tabIndex={-1}
      aria-labelledby={`${section.id}-heading`}
      className="scroll-mt-24 outline-none focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
    >
      <h2 id={`${section.id}-heading`} className="text-2xl font-semibold tracking-tight">
        {scamTitle}
      </h2>
      <p className="mt-3 text-base leading-7 text-muted-foreground">{scamIntro}</p>
      <ol className="mt-6 flex flex-col gap-4">
        {scamSteps.map((step, index) => (
          <li key={step.id} className="flex gap-4 rounded-xl border border-border bg-card p-4 sm:p-5">
            <span
              aria-hidden="true"
              className="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary text-base font-semibold text-primary-foreground"
            >
              {index + 1}
            </span>
            <div>
              <h3 className="text-lg font-semibold tracking-tight">{step.title}</h3>
              <p className="mt-2 text-base leading-7 text-muted-foreground">{step.body}</p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}

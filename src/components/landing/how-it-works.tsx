import { Container } from "@/components/layout/container";
import { howItWorksSection } from "@/data/landing";

export function HowItWorks() {
  return (
    <section aria-labelledby="how-heading" className="border-t border-border bg-card py-12 sm:py-16">
      <Container>
        <h2
          id="how-heading"
          className="text-2xl font-semibold tracking-tight sm:text-3xl"
        >
          {howItWorksSection.title}
        </h2>
        <p className="mt-3 max-w-2xl text-base leading-7 text-muted-foreground">
          {howItWorksSection.intro}
        </p>
        <ol className="mt-8 grid gap-4 lg:grid-cols-3">
          {howItWorksSection.steps.map((step, index) => (
            <li
              key={step.title}
              className="flex gap-4 rounded-xl border border-border bg-background p-5"
            >
              <span
                aria-hidden="true"
                className="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary text-base font-semibold text-primary-foreground"
              >
                {index + 1}
              </span>
              <div>
                <h3 className="text-lg font-semibold tracking-tight">
                  {step.title}
                </h3>
                <p className="mt-2 text-sm leading-6 text-muted-foreground">
                  {step.description}
                </p>
              </div>
            </li>
          ))}
        </ol>
      </Container>
    </section>
  );
}

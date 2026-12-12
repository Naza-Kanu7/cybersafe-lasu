import { Container } from "@/components/layout/container";
import { Reveal } from "@/components/landing/reveal";
import { howItWorksSection, landingAnchors } from "@/data/landing";

export function HowItWorks() {
  return (
    <section
      id={landingAnchors.how}
      aria-labelledby="how-heading"
      className="scroll-mt-32 border-t border-border bg-card py-12 sm:py-16"
    >
      <Container>
        <Reveal>
          <p className="text-sm font-semibold tracking-wide text-primary">
            {howItWorksSection.kicker}
          </p>
          <h2
            id="how-heading"
            className="mt-2 text-heading-lg font-semibold tracking-tight text-balance sm:text-display-sm"
          >
            {howItWorksSection.title}
          </h2>
          <p className="mt-3 max-w-2xl text-base leading-7 text-muted-foreground">
            {howItWorksSection.intro}
          </p>
        </Reveal>
        <ol className="mt-8 grid gap-4 lg:grid-cols-3">
          {howItWorksSection.steps.map((step, index) => (
            <li key={step.title}>
              <Reveal delay={index * 0.05} className="h-full">
                <article className="flex h-full flex-col rounded-2xl border border-border bg-background p-5 shadow-sm sm:p-6">
                  <span
                    aria-hidden="true"
                    className="flex size-11 items-center justify-center rounded-full bg-primary text-base font-semibold text-primary-foreground ring-2 ring-lasu-gold ring-offset-2 ring-offset-background"
                  >
                    {index + 1}
                  </span>
                  <h3 className="mt-4 text-lg font-semibold tracking-tight">{step.title}</h3>
                  <p className="mt-2 text-sm leading-6 text-muted-foreground">{step.description}</p>
                </article>
              </Reveal>
            </li>
          ))}
        </ol>
      </Container>
    </section>
  );
}

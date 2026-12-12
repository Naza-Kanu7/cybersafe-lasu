import { BookOpen } from "lucide-react";
import { Container } from "@/components/layout/container";
import { EmptyState } from "@/components/layout/empty-state";
import { ModuleCard } from "@/components/landing/module-card";
import { Reveal } from "@/components/landing/reveal";
import { landingAnchors, learningSection } from "@/data/landing";
import { moduleSummaries } from "@/data/modules";

export function ModuleGrid() {
  return (
    <section
      id={landingAnchors.learn}
      aria-labelledby="learn-heading"
      className="scroll-mt-32 py-12 sm:py-16"
    >
      <Container>
        <Reveal>
          <p className="text-sm font-semibold tracking-wide text-primary">{learningSection.kicker}</p>
          <h2
            id="learn-heading"
            className="mt-2 text-heading-lg font-semibold tracking-tight text-balance sm:text-display-sm"
          >
            {learningSection.title}
          </h2>
          <p className="mt-3 max-w-2xl text-base leading-7 text-muted-foreground">
            {learningSection.intro}
          </p>
        </Reveal>
        {moduleSummaries.length === 0 ? (
          <div className="mt-8">
            <EmptyState
              icon={<BookOpen aria-hidden="true" className="size-5" />}
              title={learningSection.emptyTitle}
              description={learningSection.emptyBody}
            />
          </div>
        ) : (
          <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {moduleSummaries.map((module, index) => (
              <li key={module.id}>
                <Reveal delay={index * 0.04} className="h-full">
                  <ModuleCard module={module} />
                </Reveal>
              </li>
            ))}
          </ul>
        )}
      </Container>
    </section>
  );
}

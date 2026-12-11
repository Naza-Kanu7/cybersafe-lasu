import { Container } from "@/components/layout/container";
import { ModuleCard } from "@/components/landing/module-card";
import { learningSection } from "@/data/landing";
import { moduleSummaries } from "@/data/modules";

export function ModuleGrid() {
  return (
    <section
      aria-labelledby="learn-heading"
      className="py-12 sm:py-16"
    >
      <Container>
        <h2
          id="learn-heading"
          className="text-2xl font-semibold tracking-tight sm:text-3xl"
        >
          {learningSection.title}
        </h2>
        <p className="mt-3 max-w-2xl text-base leading-7 text-muted-foreground">
          {learningSection.intro}
        </p>
        {moduleSummaries.length === 0 ? (
          <p className="mt-8 text-base text-muted-foreground">No modules are available yet.</p>
        ) : (
          <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {moduleSummaries.map((module) => (
              <li key={module.id}>
                <ModuleCard module={module} />
              </li>
            ))}
          </ul>
        )}
      </Container>
    </section>
  );
}

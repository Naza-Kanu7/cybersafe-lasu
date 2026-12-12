import { Container } from "@/components/layout/container";
import { Reveal } from "@/components/landing/reveal";
import { knowledgeCheckCount, trustStrip } from "@/data/landing";
import { modules } from "@/data/modules";
import { scenariosFor } from "@/data/scenarios";

const statValues: Record<(typeof trustStrip.items)[number]["id"], string> = {
  modules: String(modules.length),
  lessons: String(modules.reduce((sum, courseModule) => sum + courseModule.lessons.length, 0)),
  scenarios: String(
    modules.reduce((sum, courseModule) => sum + scenariosFor(courseModule.id).length, 0),
  ),
  checks: String(knowledgeCheckCount),
};

export function TrustStrip() {
  return (
    <section aria-label="Course at a glance" className="relative z-10 -mt-6 pb-4 sm:-mt-8">
      <Container>
        <ul className="grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-border bg-border shadow-lg lg:grid-cols-4">
          {trustStrip.items.map((item, index) => (
            <li key={item.id} className="bg-card">
              <Reveal delay={index * 0.04} className="h-full">
                <div className="flex h-full flex-col bg-card px-4 py-5 sm:px-5">
                  <p className="font-heading text-3xl font-semibold tracking-tight text-primary">
                    {statValues[item.id]}
                  </p>
                  <p className="mt-1 text-sm font-semibold">{item.label}</p>
                  <p className="mt-1 text-sm leading-6 text-muted-foreground">{item.hint}</p>
                </div>
              </Reveal>
            </li>
          ))}
        </ul>
        <p className="mx-auto mt-4 max-w-2xl text-center text-sm leading-6 text-muted-foreground">
          {trustStrip.note}
        </p>
      </Container>
    </section>
  );
}

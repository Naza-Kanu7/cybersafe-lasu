import type { Metadata } from "next";
import { Container } from "@/components/layout/container";
import { Breadcrumb } from "@/components/learning/breadcrumb";
import { ModuleCatalogue } from "@/components/learning/module-catalogue";
import { getCourseModules } from "@/lib/course-content";
import { toModuleCard } from "@/lib/module-view";

export const metadata: Metadata = {
  title: "Modules",
  description:
    "Cybersecurity modules for Lagos State University students. Progress is saved in this browser.",
};

export default async function ModulesPage() {
  const modules = await getCourseModules();
  const cards = [...modules]
    .sort((left, right) => left.order - right.order)
    .map(toModuleCard);

  return (
    <main className="py-8 sm:py-12">
      <Container className="flex flex-col gap-6">
        <Breadcrumb items={[{ label: "Modules" }]} />
        <header className="max-w-2xl">
          <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">Modules</h1>
          <p className="mt-3 text-base leading-7 text-muted-foreground">
            Work through the lessons, then the quiz and scenario for each module. Progress is
            saved in this browser.
          </p>
        </header>
        <ModuleCatalogue modules={cards} />
      </Container>
    </main>
  );
}

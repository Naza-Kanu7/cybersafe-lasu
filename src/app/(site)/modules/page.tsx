import type { Metadata } from "next";
import { Container } from "@/components/layout/container";
import { PageHeader } from "@/components/layout/page-header";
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
      <Container className="flex flex-col gap-8">
        <Breadcrumb items={[{ label: "Modules" }]} />
        <PageHeader
          kicker="Course"
          title="Modules"
          description="Work through the lessons, then the quiz and scenario for each module. Progress is saved in this browser."
        />
        <ModuleCatalogue modules={cards} />
      </Container>
    </main>
  );
}

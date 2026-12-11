import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { Container } from "@/components/layout/container";
import { Breadcrumb } from "@/components/learning/breadcrumb";
import { ScenarioList } from "@/components/learning/scenario-list";
import { getCourseModule, getCourseModules, getCourseScenarios } from "@/lib/course-content";
import { modulePath } from "@/lib/learning-paths";

export async function generateStaticParams() {
  const modules = await getCourseModules();
  const params: { slug: string }[] = [];
  for (const courseModule of modules) {
    const scenarios = await getCourseScenarios(courseModule.id);
    if (scenarios.length > 0) {
      params.push({ slug: courseModule.id });
    }
  }
  return params;
}

export async function generateMetadata(
  props: PageProps<"/modules/[slug]/scenario">,
): Promise<Metadata> {
  const { slug } = await props.params;
  const courseModule = await getCourseModule(slug);
  if (!courseModule) {
    return { title: "Scenarios not found" };
  }

  const scenarios = await getCourseScenarios(courseModule.id);
  if (scenarios.length === 0) {
    return { title: "Scenarios not found" };
  }

  return {
    title: `${courseModule.title} scenarios`,
    description: `Scenario practice for ${courseModule.title}.`,
  };
}

export default function ScenarioIndexPage(props: PageProps<"/modules/[slug]/scenario">) {
  return (
    <Suspense fallback={<ScenarioStatus label="Loading scenarios" />}>
      <ScenarioIndexContent params={props.params} />
    </Suspense>
  );
}

async function ScenarioIndexContent({
  params,
}: {
  params: PageProps<"/modules/[slug]/scenario">["params"];
}) {
  const { slug } = await params;
  const courseModule = await getCourseModule(slug);
  if (!courseModule) {
    notFound();
  }

  const scenarios = await getCourseScenarios(courseModule.id);
  if (scenarios.length === 0) {
    notFound();
  }

  return (
    <main className="py-8 sm:py-12">
      <Container className="flex flex-col gap-6">
        <Breadcrumb
          items={[
            { label: "Modules", href: "/modules" },
            { label: courseModule.title, href: modulePath(courseModule.id) },
            { label: "Scenarios" },
          ]}
        />
        <ScenarioList
          moduleId={courseModule.id}
          moduleTitle={courseModule.title}
          scenarios={scenarios}
        />
      </Container>
    </main>
  );
}

function ScenarioStatus({ label }: { label: string }) {
  return (
    <main className="py-8 sm:py-12">
      <Container>
        <p role="status" className="text-base text-muted-foreground">
          {label}
        </p>
      </Container>
    </main>
  );
}

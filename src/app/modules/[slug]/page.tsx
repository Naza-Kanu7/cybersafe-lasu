import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { Container } from "@/components/layout/container";
import { Breadcrumb } from "@/components/learning/breadcrumb";
import { ModuleOverview } from "@/components/learning/module-overview";
import { getCourseModule, getCourseModules } from "@/lib/course-content";
import { modulePath } from "@/lib/learning-paths";
import { toModuleOverview } from "@/lib/module-view";

export async function generateStaticParams() {
  const modules = await getCourseModules();
  return modules.map((module) => ({ slug: module.id }));
}

export async function generateMetadata(
  props: PageProps<"/modules/[slug]">,
): Promise<Metadata> {
  const { slug } = await props.params;
  const courseModule = await getCourseModule(slug);
  if (!courseModule) {
    return { title: "Module not found" };
  }

  return {
    title: courseModule.title,
    description: courseModule.description,
  };
}

export default function ModulePage(props: PageProps<"/modules/[slug]">) {
  return (
    <Suspense fallback={<RouteStatus label="Loading module" />}>
      <ModuleContent params={props.params} />
    </Suspense>
  );
}

async function ModuleContent({
  params,
}: {
  params: PageProps<"/modules/[slug]">["params"];
}) {
  const { slug } = await params;
  const courseModule = await getCourseModule(slug);
  if (!courseModule) {
    notFound();
  }

  const overview = toModuleOverview(courseModule);

  return (
    <main className="py-8 sm:py-12">
      <Container className="flex flex-col gap-6">
        <Breadcrumb
          items={[
            { label: "Modules", href: "/modules" },
            { label: overview.title, href: modulePath(overview.id) },
          ]}
        />
        <ModuleOverview module={overview} />
      </Container>
    </main>
  );
}

function RouteStatus({ label }: { label: string }) {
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

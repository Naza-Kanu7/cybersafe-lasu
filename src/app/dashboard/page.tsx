import type { Metadata } from "next";
import { RequireLearner } from "@/components/auth/require-learner";
import { DashboardHome } from "@/components/dashboard/dashboard-home";
import { Container } from "@/components/layout/container";
import { Breadcrumb } from "@/components/learning/breadcrumb";
import { getCourseModules } from "@/lib/course-content";
import { toModuleOverview } from "@/lib/module-view";

export const metadata: Metadata = {
  title: "Dashboard",
  description: "Your progress, assessment scores, badges, and the next step in CyberSafe LASU.",
};

export default async function DashboardPage() {
  const modules = await getCourseModules();
  const cards = [...modules]
    .sort((left, right) => left.order - right.order)
    .map(toModuleOverview);

  return (
    <RequireLearner>
    <main className="py-8 sm:py-12">
      <Container className="flex flex-col gap-8">
        <Breadcrumb items={[{ label: "Dashboard" }]} />
        <header className="max-w-2xl">
          <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">Dashboard</h1>
          <p className="mt-3 text-base leading-7 text-muted-foreground">
            Your progress, scores, badges, and what to do next. Saved in this browser.
          </p>
        </header>
        <DashboardHome modules={cards} />
      </Container>
    </main>
    </RequireLearner>
  );
}

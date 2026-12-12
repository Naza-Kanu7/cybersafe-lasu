"use client";

import { BookOpen } from "lucide-react";
import { EmptyState } from "@/components/layout/empty-state";
import { Notice } from "@/components/layout/notice";
import { SectionHeading } from "@/components/layout/section-heading";
import { ActivityTimeline } from "@/components/dashboard/activity-timeline";
import { BadgeGrid } from "@/components/dashboard/badge-grid";
import { ContinueCard } from "@/components/dashboard/continue-card";
import { DashboardGreeting } from "@/components/dashboard/dashboard-greeting";
import { DashboardSkeleton } from "@/components/dashboard/dashboard-skeleton";
import { DashboardStats } from "@/components/dashboard/dashboard-stats";
import { ModuleProgressCard } from "@/components/dashboard/module-progress-card";
import { useDashboard } from "@/hooks/use-dashboard";
import { buildDashboard, type DashboardModuleCard } from "@/lib/dashboard";
import type { ModuleOverviewData } from "@/lib/module-view";

type DashboardHomeProps = {
  modules: readonly ModuleOverviewData[];
};

export function DashboardHome({ modules }: DashboardHomeProps) {
  const dashboard = useDashboard();
  const view = dashboard.ready
    ? buildDashboard({
        modules,
        overall: dashboard.overall,
        progress: dashboard.progress,
        quizAttempts: dashboard.quizAttempts,
        hasConsent: dashboard.hasConsent,
        consentAt: dashboard.consentAt,
        scoresLoaded: dashboard.scoresLoaded,
        pre: dashboard.pre,
        post: dashboard.post,
      })
    : null;

  return (
    <div className="flex flex-col gap-8">
      <DashboardGreeting />
      {dashboard.loadError ? <Notice tone="danger" role="alert">{dashboard.loadError}</Notice> : null}
      {dashboard.assessmentError ? (
        <Notice tone="danger" role="alert">
          {dashboard.assessmentError}
        </Notice>
      ) : null}
      {view ? <DashboardContent viewModules={view.modules} view={view} /> : <DashboardSkeleton />}
    </div>
  );
}

function DashboardContent({
  view,
  viewModules,
}: {
  view: NonNullable<ReturnType<typeof buildDashboard>>;
  viewModules: readonly DashboardModuleCard[];
}) {
  return (
    <>
      <DashboardStats view={view} />
      <ContinueCard view={view} />
      <ModuleList modules={viewModules} />
      <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,1.15fr)_minmax(18rem,0.85fr)]">
        <ActivityTimeline items={view.activity} />
        <BadgeGrid badges={view.badges} />
      </div>
    </>
  );
}

function ModuleList({ modules }: { modules: readonly DashboardModuleCard[] }) {
  return (
    <section aria-labelledby="dashboard-modules-heading">
      <SectionHeading id="dashboard-modules-heading" title="Modules" />
      {modules.length === 0 ? (
        <EmptyState
          className="mt-4"
          icon={<BookOpen className="size-5" aria-hidden="true" />}
          title="No modules are available yet"
          description="The course has no modules to open."
        />
      ) : (
        <ul className="mt-5 grid list-none gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {modules.map((courseModule) => (
            <li key={courseModule.id} className="h-full">
              <ModuleProgressCard courseModule={courseModule} />
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

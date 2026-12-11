"use client";

import Link from "next/link";
import { Check, Flame } from "lucide-react";
import { LearnerBanner } from "@/components/auth/learner-banner";
import { BadgeGrid } from "@/components/dashboard/badge-grid";
import { ModuleIconBadge } from "@/components/module-icon";
import { ProgressBar } from "@/components/learning/progress-bar";
import { buttonVariants } from "@/components/ui/button";
import { useDashboard } from "@/hooks/use-dashboard";
import {
  buildDashboard,
  type DashboardModuleCard,
  type DashboardScore,
  type DashboardView,
} from "@/lib/dashboard";
import type { ModuleOverviewData } from "@/lib/module-view";
import { cn } from "@/lib/utils";

type DashboardHomeProps = {
  modules: readonly ModuleOverviewData[];
};

const cardClass =
  "flex h-full flex-col gap-4 rounded-xl border bg-card p-5 outline-none transition-colors hover:border-primary/40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";

const primaryLinkClass = cn(
  buttonVariants({ size: "lg" }),
  "mt-5 h-11 w-full px-5 sm:w-auto",
);

export function DashboardHome({ modules }: DashboardHomeProps) {
  const dashboard = useDashboard();

  if (!dashboard.ready) {
    return (
      <p role="status" className="text-base text-muted-foreground">
        Loading your dashboard
      </p>
    );
  }

  const view = buildDashboard({
    modules,
    overall: dashboard.overall,
    progress: dashboard.progress,
    quizAttempts: dashboard.quizAttempts,
    hasConsent: dashboard.hasConsent,
    consentAt: dashboard.consentAt,
    scoresLoaded: dashboard.scoresLoaded,
    pre: dashboard.pre,
    post: dashboard.post,
  });

  return (
    <div className="flex flex-col gap-8">
      <LearnerBanner />
      {dashboard.loadError ? (
        <p role="alert" className="text-sm text-destructive">
          {dashboard.loadError}
        </p>
      ) : null}
      {dashboard.assessmentError ? (
        <p role="alert" className="text-sm text-destructive">
          {dashboard.assessmentError}
        </p>
      ) : null}
      <NextStepPrompt view={view} />
      <div className="grid gap-4 lg:grid-cols-[minmax(0,2fr)_minmax(16rem,1fr)]">
        <OverallProgress view={view} />
        <LearningStreak view={view} />
      </div>
      <BadgeGrid badges={view.badges} />
      <Scores view={view} />
      <ContinueLearning view={view} />
      <ModuleList modules={view.modules} />
      <RecentActivity items={view.activity} />
    </div>
  );
}

function NextStepPrompt({ view }: { view: DashboardView }) {
  return (
    <section aria-labelledby="next-step-heading" className="rounded-xl border border-border bg-card p-5 sm:p-6">
      <div className="h-1 w-16 rounded-full bg-lasu-gold" aria-hidden="true" />
      <p className="mt-4 text-sm font-semibold text-primary">Next step</p>
      <h2 id="next-step-heading" className="mt-2 text-2xl font-semibold tracking-tight">
        {view.nextStep.title}
      </h2>
      <p className="mt-2 max-w-2xl text-base leading-7 text-muted-foreground">{view.nextStep.body}</p>
      <Link href={view.nextStep.href} className={primaryLinkClass}>
        {view.nextStep.actionLabel}
      </Link>
    </section>
  );
}

function OverallProgress({ view }: { view: DashboardView }) {
  const steps = `${view.completedSteps} of ${view.totalSteps} steps`;
  const modules = `${view.completedModuleCount} of ${view.moduleCount} modules complete`;

  return (
    <section aria-labelledby="overall-progress-heading" className="rounded-xl border border-border bg-card p-5">
      <div className="flex items-end justify-between gap-4">
        <h2 id="overall-progress-heading" className="text-xl font-semibold tracking-tight">
          Overall progress
        </h2>
        <p className="text-3xl font-semibold tabular-nums tracking-tight">{view.percentage}%</p>
      </div>
      <ProgressBar className="mt-4" value={view.percentage} label="Course progress" valueText={steps} />
      <p className="mt-3 text-sm text-muted-foreground">{modules}</p>
    </section>
  );
}

function LearningStreak({ view }: { view: DashboardView }) {
  const { days, activeToday } = view.streak;
  const label = days === 0 ? "No streak yet" : days === 1 ? "1-day streak" : `${days}-day streak`;

  return (
    <section aria-labelledby="streak-heading" className="rounded-xl border border-border bg-card p-5">
      <h2 id="streak-heading" className="text-xl font-semibold tracking-tight">
        Learning streak
      </h2>
      <p className="mt-3 flex items-center gap-2 text-3xl font-semibold tracking-tight">
        <Flame className="size-7 shrink-0 text-lasu-gold-deep" aria-hidden="true" />
        <span className="tabular-nums">{label}</span>
      </p>
      <p className="mt-3 text-sm leading-6 text-muted-foreground">
        Consecutive days with a completed lesson or quiz.
      </p>
      {days > 0 && !activeToday ? (
        <p className="mt-2 text-sm leading-6 text-muted-foreground">
          Finish a lesson or quiz today to keep it going.
        </p>
      ) : null}
    </section>
  );
}

function Scores({ view }: { view: DashboardView }) {
  return (
    <section aria-labelledby="scores-heading">
      <h2 id="scores-heading" className="text-xl font-semibold tracking-tight">
        Scores
      </h2>
      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <ScoreCard score={view.pre} />
        <ScoreCard score={view.post} />
      </div>
      {view.comparison ? <p className="mt-4 text-base leading-7">{view.comparison}</p> : null}
    </section>
  );
}

function ScoreCard({ score }: { score: DashboardScore }) {
  return (
    <Link href={score.href} className={cn(cardClass, "border-border")}>
      <span className="text-sm text-muted-foreground">{score.label}</span>
      {score.percentage === null ? (
        <span className="text-lg font-semibold tracking-tight">{score.detail}</span>
      ) : (
        <span>
          <span className="block text-3xl font-semibold tabular-nums tracking-tight">
            {score.percentage}%
          </span>
          <span className="mt-1 block text-sm text-muted-foreground">{score.detail}</span>
        </span>
      )}
      <span className="mt-auto text-sm font-medium text-primary">{score.actionLabel}</span>
    </Link>
  );
}

function ContinueLearning({ view }: { view: DashboardView }) {
  const resume = view.resume;

  return (
    <section aria-labelledby="resume-heading">
      <h2 id="resume-heading" className="text-xl font-semibold tracking-tight">
        Continue where you left off
      </h2>
      {resume ? (
        <Link href={resume.href} className={cn(cardClass, "mt-4 max-w-2xl border-border")}>
          <span className="text-sm font-semibold text-primary">{resume.moduleLabel}</span>
          <span className="text-lg font-semibold tracking-tight">{resume.moduleTitle}</span>
          <span className="text-sm text-muted-foreground">{resume.detail}</span>
          <span className="font-medium">{resume.activityTitle}</span>
          <span className="text-sm font-medium text-primary">Continue</span>
        </Link>
      ) : (
        <p className="mt-3 text-base leading-7 text-muted-foreground">{resumeEmpty(view)}</p>
      )}
    </section>
  );
}

function resumeEmpty(view: DashboardView): string {
  if (view.moduleCount > 0 && view.completedModuleCount >= view.moduleCount) {
    return "Every module is complete.";
  }

  return "You have not started a module yet.";
}

function ModuleList({ modules }: { modules: readonly DashboardModuleCard[] }) {
  return (
    <section aria-labelledby="dashboard-modules-heading">
      <h2 id="dashboard-modules-heading" className="text-xl font-semibold tracking-tight">
        Modules
      </h2>
      {modules.length === 0 ? (
        <p className="mt-3 text-base text-muted-foreground">No modules are available yet.</p>
      ) : (
        <ul className="mt-4 grid list-none gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {modules.map((courseModule) => (
            <li key={courseModule.id} className="h-full">
              <ModuleCard courseModule={courseModule} />
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

function ModuleCard({ courseModule }: { courseModule: DashboardModuleCard }) {
  return (
    <Link
      href={courseModule.href}
      className={cn(cardClass, courseModule.kind === "mini" ? "border-lasu-gold" : "border-border")}
    >
      <span className="flex items-center justify-between gap-3">
        <ModuleIconBadge icon={courseModule.icon} />
        <span
          className={cn(
            "inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold",
            courseModule.status === "complete" && "bg-primary text-primary-foreground",
            courseModule.status === "in-progress" && "bg-secondary text-secondary-foreground",
            courseModule.status === "not-started" && "bg-muted text-muted-foreground",
          )}
        >
          {courseModule.status === "complete" ? <Check className="size-3.5" aria-hidden="true" /> : null}
          {courseModule.statusLabel}
        </span>
      </span>
      <span>
        <span className="block text-sm font-semibold text-primary">{courseModule.label}</span>
        <span className="mt-1 block text-lg font-semibold tracking-tight">{courseModule.title}</span>
      </span>
      <span className="text-sm leading-6 text-muted-foreground">{courseModule.description}</span>
      <ProgressBar
        className="mt-auto"
        value={courseModule.percentage}
        label="Progress"
        valueText={`${courseModule.completedSteps} of ${courseModule.totalSteps} steps`}
      />
    </Link>
  );
}

function RecentActivity({ items }: { items: DashboardView["activity"] }) {
  return (
    <section aria-labelledby="activity-heading">
      <h2 id="activity-heading" className="text-xl font-semibold tracking-tight">
        Recent activity
      </h2>
      {items.length === 0 ? (
        <p className="mt-3 text-base leading-7 text-muted-foreground">
          Lessons, quizzes, scenarios, and assessments you finish will show up here.
        </p>
      ) : (
        <ul className="mt-4 flex list-none flex-col gap-3">
          {items.map((item) => {
            const when = item.at ? formatActivityTime(item.at) : null;
            return (
              <li key={item.id}>
                <Link
                  href={item.href}
                  className="flex min-h-11 flex-col gap-1 rounded-xl border border-border bg-card px-4 py-3 outline-none transition-colors hover:border-primary/40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring sm:flex-row sm:items-center sm:justify-between"
                >
                  <span className="font-medium">{item.title}</span>
                  {item.at && when ? (
                    <time dateTime={item.at} className="text-sm text-muted-foreground">
                      {when}
                    </time>
                  ) : (
                    <span className="text-sm text-muted-foreground">Completed</span>
                  )}
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}

function formatActivityTime(value: string): string | null {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return null;
  }

  return new Intl.DateTimeFormat(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

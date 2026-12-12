"use client";

import Link from "next/link";
import { Award, ClipboardCheck, Flame, LayoutDashboard } from "lucide-react";
import { StatCard } from "@/components/layout/stat-card";
import { ProgressBar } from "@/components/learning/progress-bar";
import type { DashboardScore, DashboardView } from "@/lib/dashboard";

const scoreLinkClass =
  "inline-flex min-h-11 items-center text-sm font-medium text-primary underline-offset-4 outline-none hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";

export function DashboardStats({ view }: { view: DashboardView }) {
  const earned = view.badges.filter((badge) => badge.earned).length;

  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
      <StatCard
        className="h-full"
        label="Overall progress"
        value={`${view.percentage}%`}
        hint={`${view.completedModuleCount} of ${view.moduleCount} modules complete`}
        icon={<LayoutDashboard className="size-4" aria-hidden="true" />}
      >
        <ProgressBar
          value={view.percentage}
          label="Course progress"
          valueText={`${view.completedSteps} of ${view.totalSteps} steps`}
        />
      </StatCard>
      <StatCard
        className="h-full"
        label="Streak"
        value={String(view.streak.days)}
        hint={streakHint(view)}
        tone={view.streak.days > 0 ? "gold" : "default"}
        icon={<Flame className="size-4" aria-hidden="true" />}
      />
      <StatCard
        className="h-full"
        label="Pre / post score"
        value={scorePair(view.pre, view.post)}
        hint={scoreHint(view)}
        icon={<ClipboardCheck className="size-4" aria-hidden="true" />}
      >
        <div className="mt-auto flex flex-wrap gap-x-4">
          <Link href={view.pre.href} className={scoreLinkClass}>
            {view.pre.actionLabel}
          </Link>
          <Link href={view.post.href} className={scoreLinkClass}>
            {view.post.actionLabel}
          </Link>
        </div>
      </StatCard>
      <StatCard
        className="h-full"
        label="Badges earned"
        value={String(earned)}
        hint={`of ${view.badges.length} badges`}
        tone={earned > 0 ? "gold" : "default"}
        icon={<Award className="size-4" aria-hidden="true" />}
      />
    </div>
  );
}

function scorePair(pre: DashboardScore, post: DashboardScore): string {
  return `${scoreMark(pre)} / ${scoreMark(post)}`;
}

function scoreMark(score: DashboardScore): string {
  return score.percentage === null ? "—" : `${score.percentage}%`;
}

function scoreHint(view: DashboardView): string {
  const details = `Pre-test: ${view.pre.detail} Post-test: ${view.post.detail}`;
  return view.comparison ? `${view.comparison} ${details}` : details;
}

function streakHint(view: DashboardView): string {
  const { days, activeToday } = view.streak;
  if (days === 0) {
    return "No streak yet. Consecutive days with a completed lesson or quiz.";
  }

  const label = days === 1 ? "1-day streak" : `${days}-day streak`;
  if (!activeToday) {
    return `${label}. Finish a lesson or quiz today to keep it going.`;
  }

  return label;
}

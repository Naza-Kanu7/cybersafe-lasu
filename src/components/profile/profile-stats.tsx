"use client";

import Link from "next/link";
import { Award, BookOpen, ClipboardCheck, ClipboardList } from "lucide-react";
import { authCopy } from "@/data/auth";
import { StatCard } from "@/components/layout/stat-card";
import type { ProfileBadgeView, ProfileScoreSection } from "@/lib/profile-view";

const scoreLinkClass =
  "inline-flex min-h-11 items-center text-sm font-medium text-primary underline-offset-4 outline-none hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";

type ProfileStatsProps = {
  scores: ProfileScoreSection;
  badges: readonly ProfileBadgeView[] | null;
  badgesUnavailable: boolean;
  quizzesReady: boolean;
};

export function ProfileStats({ scores, badges, badgesUnavailable, quizzesReady }: ProfileStatsProps) {
  const taken = scores.quizzes.filter((quiz) => quiz.percentage !== null).length;
  const earned = badges?.filter((badge) => badge.earned).length ?? null;

  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
      {scores.assessments.map((score) => (
        <StatCard
          key={score.id}
          className="h-full"
          label={score.label}
          value={score.percentage === null ? "—" : `${score.percentage}%`}
          hint={score.detail}
          icon={
            score.id === "pre" ? (
              <ClipboardList className="size-4" aria-hidden="true" />
            ) : (
              <ClipboardCheck className="size-4" aria-hidden="true" />
            )
          }
        >
          <Link href={score.href} className={scoreLinkClass}>
            {score.actionLabel}
          </Link>
        </StatCard>
      ))}
      <StatCard
        className="h-full"
        label={authCopy.quizzesTitle}
        value={quizzesReady ? String(taken) : "—"}
        hint={
          quizzesReady
            ? `of ${scores.quizzes.length} modules`
            : "Could not be loaded."
        }
        icon={<BookOpen className="size-4" aria-hidden="true" />}
      />
      <StatCard
        className="h-full"
        label={authCopy.badgesTitle}
        value={earned === null ? "—" : String(earned)}
        hint={
          badges
            ? `of ${badges.length}`
            : badgesUnavailable
              ? authCopy.badgesUnavailable
              : authCopy.loadingScores
        }
        tone={earned !== null && earned > 0 ? "gold" : "default"}
        icon={<Award className="size-4" aria-hidden="true" />}
      />
    </div>
  );
}

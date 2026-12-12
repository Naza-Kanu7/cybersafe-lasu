"use client";

import { authCopy } from "@/data/auth";
import { ChangePasswordForm } from "@/components/auth/change-password-form";
import { ProfileForm } from "@/components/auth/profile-form";
import { Skeleton } from "@/components/layout/skeleton";
import { ProfileBadges } from "@/components/profile/profile-badges";
import { ProfileHero } from "@/components/profile/profile-hero";
import { ProfileScores } from "@/components/profile/profile-scores";
import { ProfileStats } from "@/components/profile/profile-stats";
import { useDashboard } from "@/hooks/use-dashboard";
import { buildProfileBadges, buildProfileScores, type ProfileModuleRef } from "@/lib/profile-view";
import { useAuthStore } from "@/stores/auth-store";

type ProfileHomeProps = {
  modules: readonly ProfileModuleRef[];
};

export function ProfileHome({ modules }: ProfileHomeProps) {
  const user = useAuthStore((state) => state.user);
  const dashboard = useDashboard();

  if (!user) {
    return null;
  }

  const progressLoaded = dashboard.progress !== null;
  const scores = dashboard.ready
    ? buildProfileScores(
        modules,
        dashboard.quizAttempts,
        dashboard.pre,
        dashboard.post,
        dashboard.scoresLoaded,
        progressLoaded,
      )
    : null;
  const badges =
    dashboard.ready && progressLoaded
      ? buildProfileBadges(dashboard.progress)
      : null;
  const earned = badges ? badges.filter((badge) => badge.earned).length : null;

  return (
    <div className="flex flex-col gap-8">
      <ProfileHero user={user} earned={earned} total={badges ? badges.length : null} />
      {dashboard.loadError ? (
        <p role="alert" className="rounded-xl border border-danger-200 bg-danger-50 px-4 py-3 text-sm text-danger">
          {dashboard.loadError}
        </p>
      ) : null}
      {dashboard.assessmentError ? (
        <p role="alert" className="rounded-xl border border-danger-200 bg-danger-50 px-4 py-3 text-sm text-danger">
          {dashboard.assessmentError}
        </p>
      ) : null}
      {scores ? (
        <ProfileStats
          scores={scores}
          badges={badges}
          badgesUnavailable={dashboard.ready && !progressLoaded}
          quizzesReady={progressLoaded}
        />
      ) : (
        <div role="status">
          <p className="text-sm text-muted-foreground">{authCopy.loadingScores}</p>
          <div className="mt-3 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            {Array.from({ length: 4 }, (_, index) => (
              <Skeleton key={index} className="h-36 rounded-2xl" />
            ))}
          </div>
        </div>
      )}
      <div className="grid items-start gap-8 xl:grid-cols-[minmax(0,1.15fr)_minmax(18rem,0.85fr)]">
        <div className="order-2 flex flex-col gap-8 xl:order-1">
          {scores ? <ProfileScores scores={scores} hideAssessments /> : null}
          {badges ? <ProfileBadges badges={badges} unavailable={false} /> : null}
          {dashboard.ready && !progressLoaded ? <ProfileBadges badges={[]} unavailable /> : null}
        </div>
        <div className="order-1 flex flex-col gap-6 xl:order-2">
          <ProfileForm />
          <ChangePasswordForm />
        </div>
      </div>
    </div>
  );
}

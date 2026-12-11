"use client";

import { authCopy } from "@/data/auth";
import { ChangePasswordForm } from "@/components/auth/change-password-form";
import { ProfileForm } from "@/components/auth/profile-form";
import { ProfileBadges } from "@/components/profile/profile-badges";
import { ProfileScores } from "@/components/profile/profile-scores";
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

  return (
    <div className="flex flex-col gap-8">
      <ProfileForm />
      <ChangePasswordForm />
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
      {scores ? (
        <ProfileScores scores={scores} />
      ) : (
        <p role="status" className="text-base text-muted-foreground">
          {authCopy.loadingScores}
        </p>
      )}
      {badges ? <ProfileBadges badges={badges} unavailable={false} /> : null}
      {dashboard.ready && !progressLoaded ? <ProfileBadges badges={[]} unavailable /> : null}
    </div>
  );
}

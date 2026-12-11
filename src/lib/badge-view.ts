import { badges } from "@/data/badges";
import type { Progress } from "@/types/progress";

export type BadgeView = {
  id: string;
  title: string;
  description: string;
  earned: boolean;
  earnedAt: string | null;
};

/** Catalogue order, with earned time taken from the progress record. */
export function buildBadgeViews(progress: Progress | null): readonly BadgeView[] {
  const stored = new Map((progress?.earnedBadges ?? []).map((item) => [item.badgeId, item.earnedAt]));

  return badges.map((badge) => {
    const earnedAt = stored.get(badge.id) ?? null;
    return {
      id: badge.id,
      title: badge.title,
      description: badge.description,
      earned: earnedAt !== null,
      earnedAt,
    };
  });
}

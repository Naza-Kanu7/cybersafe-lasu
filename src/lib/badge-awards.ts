import { badges } from "@/data/badges";
import { streakFirstReached } from "@/lib/learning-streak";
import type { QuizAttempt } from "@/types/assessment";
import type { Badge } from "@/types/badge";
import type { IsoDateTime } from "@/types/common";
import type { EarnedBadge, ModuleProgress, Progress } from "@/types/progress";

/** Lesson ids are enough to decide module completion. */
export type AwardModule = {
  id: string;
  lessons: readonly { id: string }[];
};

const EPOCH = new Date(0).toISOString();

function isTimestamp(value: string | undefined): value is string {
  return typeof value === "string" && value !== EPOCH && !Number.isNaN(Date.parse(value));
}

function earlier(left?: string, right?: string): string | undefined {
  if (left && right) {
    return left < right ? left : right;
  }
  return left ?? right;
}

function sameBadges(left: readonly EarnedBadge[], right: readonly EarnedBadge[]): boolean {
  if (left.length !== right.length) {
    return false;
  }
  return left.every(
    (item, index) => item.badgeId === right[index]?.badgeId && item.earnedAt === right[index]?.earnedAt,
  );
}

function isModuleComplete(courseModule: AwardModule, saved: ModuleProgress | undefined): boolean {
  if (!saved || courseModule.lessons.length === 0) {
    return false;
  }

  const done = new Set(saved.completedLessonIds);
  const allLessons = courseModule.lessons.every((lesson) => done.has(lesson.id));
  return allLessons && typeof saved.quizAttemptId === "string" && typeof saved.scenarioCompletedAt === "string";
}

function moduleCompletedAt(
  courseModule: AwardModule,
  saved: ModuleProgress | undefined,
  now: IsoDateTime,
): string | null {
  if (!isModuleComplete(courseModule, saved) || !saved) {
    return null;
  }
  if (isTimestamp(saved.completedAt)) {
    return saved.completedAt;
  }

  let latest = "";
  for (const at of Object.values(saved.lessonCompletedAt ?? {})) {
    if (isTimestamp(at) && at > latest) {
      latest = at;
    }
  }
  if (isTimestamp(saved.scenarioCompletedAt) && saved.scenarioCompletedAt > latest) {
    latest = saved.scenarioCompletedAt;
  }

  return latest || now;
}

function firstLessonEarnedAt(progress: Progress, now: IsoDateTime): string | null {
  let any = false;
  let earliest: string | null = null;

  for (const item of progress.modules) {
    if (item.completedLessonIds.length === 0) {
      continue;
    }
    any = true;
    for (const lessonId of item.completedLessonIds) {
      const at = item.lessonCompletedAt?.[lessonId];
      if (isTimestamp(at) && (!earliest || at < earliest)) {
        earliest = at;
      }
    }
  }

  if (!any) {
    return null;
  }
  if (earliest) {
    return earliest;
  }
  if (isTimestamp(progress.updatedAt)) {
    return progress.updatedAt;
  }
  return now;
}

function perfectQuizEarnedAt(attempts: readonly QuizAttempt[]): string | null {
  let earliest: string | null = null;
  for (const attempt of attempts) {
    if (attempt.type !== "practice") {
      continue;
    }
    if (attempt.questionCount === 0 || attempt.correctCount !== attempt.questionCount) {
      continue;
    }
    if (!isTimestamp(attempt.submittedAt)) {
      continue;
    }
    if (!earliest || attempt.submittedAt < earliest) {
      earliest = attempt.submittedAt;
    }
  }
  return earliest;
}

function allModulesEarnedAt(
  catalogue: readonly AwardModule[],
  progress: Progress,
  now: IsoDateTime,
): string | null {
  if (catalogue.length === 0) {
    return null;
  }

  let latest = "";
  for (const courseModule of catalogue) {
    const saved = progress.modules.find((item) => item.moduleId === courseModule.id);
    const at = moduleCompletedAt(courseModule, saved, now);
    if (!at) {
      return null;
    }
    if (at > latest) {
      latest = at;
    }
  }
  return latest;
}

function earnedAtFor(
  badge: Badge,
  progress: Progress,
  quizAttempts: readonly QuizAttempt[],
  catalogue: readonly AwardModule[],
  streakReached: ReadonlyMap<number, string>,
  now: IsoDateTime,
): string | null {
  switch (badge.rule) {
    case "first-lesson":
      return firstLessonEarnedAt(progress, now);
    case "module-complete": {
      const courseModule = catalogue.find((item) => item.id === badge.moduleId);
      if (!courseModule) {
        return null;
      }
      const saved = progress.modules.find((item) => item.moduleId === badge.moduleId);
      return moduleCompletedAt(courseModule, saved, now);
    }
    case "perfect-quiz":
      return perfectQuizEarnedAt(quizAttempts);
    case "all-modules":
      return allModulesEarnedAt(catalogue, progress, now);
    case "streak":
      return streakReached.get(badge.streakDays) ?? null;
    default: {
      const unreachable: never = badge;
      return unreachable;
    }
  }
}

/**
 * Badges already stored are kept, including ones the learner no longer qualifies for.
 * A newly qualified badge uses the earliest time it was earned.
 * Returns the same progress object when nothing changed.
 */
export function awardBadges(
  progress: Progress,
  quizAttempts: readonly QuizAttempt[],
  catalogue: readonly AwardModule[],
  now: IsoDateTime,
): Progress {
  const streakReached = streakFirstReached(progress, quizAttempts);
  const computed = new Map<string, string>();
  for (const badge of badges) {
    const at = earnedAtFor(badge, progress, quizAttempts, catalogue, streakReached, now);
    if (at) {
      computed.set(badge.id, at);
    }
  }

  const stored = new Map(progress.earnedBadges.map((item) => [item.badgeId, item.earnedAt]));
  const earnedBadges: EarnedBadge[] = [];
  for (const badge of badges) {
    const earnedAt = earlier(stored.get(badge.id), computed.get(badge.id));
    if (earnedAt) {
      earnedBadges.push({ badgeId: badge.id, earnedAt });
    }
  }
  for (const item of progress.earnedBadges) {
    if (!badges.some((badge) => badge.id === item.badgeId)) {
      earnedBadges.push(item);
    }
  }

  if (sameBadges(progress.earnedBadges, earnedBadges)) {
    return progress;
  }

  return {
    ...progress,
    earnedBadges,
    updatedAt: now,
  };
}

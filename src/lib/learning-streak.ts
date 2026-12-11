import type { QuizAttempt } from "@/types/assessment";
import type { Progress } from "@/types/progress";

export type LearningStreak = {
  /** Consecutive learning days ending today, or yesterday if today is still open. */
  days: number;
  /** True when a lesson or quiz was already completed today. */
  activeToday: boolean;
};

type DatedActivity = {
  day: string;
  at: string;
};

/**
 * Calendar day in the learner's local timezone.
 * Streaks follow local dates, so a lesson just before midnight still counts for that day.
 */
export function localDateKey(value: string | Date): string | null {
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) {
    return null;
  }

  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function shiftDateKey(key: string, amount: number): string {
  const [year, month, day] = key.split("-").map(Number);
  const date = new Date(year ?? 0, (month ?? 1) - 1, day ?? 1);
  date.setDate(date.getDate() + amount);
  return localDateKey(date) ?? key;
}

function activityTimes(
  progress: Pick<Progress, "modules"> | null,
  quizAttempts: readonly Pick<QuizAttempt, "submittedAt">[],
): string[] {
  const times: string[] = [];
  for (const item of progress?.modules ?? []) {
    for (const at of Object.values(item.lessonCompletedAt ?? {})) {
      times.push(at);
    }
  }
  for (const attempt of quizAttempts) {
    times.push(attempt.submittedAt);
  }
  return times;
}

/** One entry per local day, using the earliest lesson or quiz on that day. */
function activityDays(times: readonly string[]): DatedActivity[] {
  const byDay = new Map<string, string>();
  for (const at of times) {
    const day = localDateKey(at);
    if (!day) {
      continue;
    }
    const existing = byDay.get(day);
    if (!existing || at < existing) {
      byDay.set(day, at);
    }
  }

  return [...byDay.entries()]
    .map(([day, at]) => ({ day, at }))
    .sort((left, right) => (left.day < right.day ? -1 : 1));
}

/**
 * Earliest moment the learner first reached a streak of each length.
 * A later, longer run does not replace an earlier 3-day or 7-day streak.
 */
export function streakFirstReached(
  progress: Pick<Progress, "modules"> | null,
  quizAttempts: readonly Pick<QuizAttempt, "submittedAt">[],
): ReadonlyMap<number, string> {
  const reached = new Map<number, string>();
  let run = 0;
  let previous = "";

  for (const item of activityDays(activityTimes(progress, quizAttempts))) {
    run = previous && shiftDateKey(previous, 1) === item.day ? run + 1 : 1;
    previous = item.day;
    const existing = reached.get(run);
    if (!existing || item.at < existing) {
      reached.set(run, item.at);
    }
  }

  return reached;
}

/**
 * Current streak. Yesterday still counts until the local day ends,
 * so opening the app in the morning does not reset a streak that is still alive.
 */
export function learningStreak(
  progress: Pick<Progress, "modules"> | null,
  quizAttempts: readonly Pick<QuizAttempt, "submittedAt">[],
  today: Date = new Date(),
): LearningStreak {
  const todayKey = localDateKey(today);
  if (!todayKey) {
    return { days: 0, activeToday: false };
  }

  const days = new Set(activityDays(activityTimes(progress, quizAttempts)).map((item) => item.day));
  const activeToday = days.has(todayKey);
  let cursor = activeToday ? todayKey : shiftDateKey(todayKey, -1);
  if (!days.has(cursor)) {
    return { days: 0, activeToday: false };
  }

  let count = 0;
  while (days.has(cursor)) {
    count += 1;
    cursor = shiftDateKey(cursor, -1);
  }

  return { days: count, activeToday };
}

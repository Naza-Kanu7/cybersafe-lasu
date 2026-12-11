import type { ModuleProgressStatus, OverallProgress, Progress } from "@/types/progress";

export type StepProgress = {
  completed: number;
  total: number;
  percentage: number;
};

export function moduleStatus(
  overall: OverallProgress | null,
  moduleId: string,
): ModuleProgressStatus | undefined {
  return overall?.modules.find((item) => item.moduleId === moduleId);
}

export function isLessonComplete(
  progress: Progress | null,
  moduleId: string,
  lessonId: string,
): boolean {
  const saved = progress?.modules.find((item) => item.moduleId === moduleId);
  return saved?.completedLessonIds.includes(lessonId) ?? false;
}

/**
 * Lessons, the practice quiz, and the scenario each count as one step.
 * That matches getOverallProgress.
 */
export function moduleStepProgress(
  status: ModuleProgressStatus | undefined,
  lessonCount: number,
): StepProgress {
  const totalLessons = status?.lessonCount ?? lessonCount;
  const completedLessons = status?.completedLessonCount ?? 0;
  const completed =
    completedLessons + (status?.quizCompleted ? 1 : 0) + (status?.scenarioCompleted ? 1 : 0);
  const total = totalLessons + 2;

  return {
    completed,
    total,
    percentage: total === 0 ? 0 : Math.round((completed / total) * 100),
  };
}

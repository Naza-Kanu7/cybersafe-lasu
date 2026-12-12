import { certificateCopy } from "@/data/certificate";
import { POST_ASSESSMENT_MODULE_THRESHOLD_PERCENT } from "@/data/study";
import { buildBadgeViews, type BadgeView } from "@/lib/badge-view";
import { learningStreak, type LearningStreak } from "@/lib/learning-streak";
import {
  isPostAssessmentUnlocked,
  postAssessmentModulesRequired,
} from "@/lib/assessment-access";
import {
  certificatePath,
  consentPath,
  lessonPath,
  modulePath,
  postAssessmentPath,
  preAssessmentPath,
  quizPath,
  scenarioPath,
} from "@/lib/learning-paths";
import { moduleStatus, moduleStepProgress } from "@/lib/module-progress";
import type { ModuleOverviewData } from "@/lib/module-view";
import type { AssessmentResult, QuizAttempt } from "@/types/assessment";
import type { ModuleIcon, ModuleKind } from "@/types/module";
import type { OverallProgress, Progress } from "@/types/progress";

const RECENT_ACTIVITY_LIMIT = 6;

export type DashboardModuleStatus = "not-started" | "in-progress" | "complete";

export type DashboardModuleCard = {
  id: string;
  title: string;
  description: string;
  kind: ModuleKind;
  label: string;
  icon: ModuleIcon;
  lessonCount: number;
  estimatedMinutes: number;
  status: DashboardModuleStatus;
  statusLabel: string;
  completedSteps: number;
  totalSteps: number;
  percentage: number;
  href: string;
};

export type DashboardScore = {
  label: string;
  percentage: number | null;
  detail: string;
  actionLabel: string;
  href: string;
};

export type NextStep = {
  title: string;
  body: string;
  actionLabel: string;
  href: string;
};

export type ResumePoint = {
  moduleId: string;
  moduleTitle: string;
  moduleLabel: string;
  activityTitle: string;
  detail: string;
  href: string;
};

export type ActivityItem = {
  id: string;
  title: string;
  href: string;
  /** ISO date-time. Null for a lesson saved before completion times existed. */
  at: string | null;
};

export type DashboardView = {
  percentage: number;
  completedSteps: number;
  totalSteps: number;
  completedModuleCount: number;
  moduleCount: number;
  modules: readonly DashboardModuleCard[];
  pre: DashboardScore;
  post: DashboardScore;
  comparison: string | null;
  nextStep: NextStep;
  resume: ResumePoint | null;
  activity: readonly ActivityItem[];
  streak: LearningStreak;
  badges: readonly BadgeView[];
};

export type DashboardSnapshot = {
  modules: readonly ModuleOverviewData[];
  overall: OverallProgress | null;
  progress: Progress | null;
  quizAttempts: readonly QuizAttempt[];
  hasConsent: boolean;
  consentAt: string | null;
  /** False when consent and scores could not be read. Avoids treating a failed read as "not taken". */
  scoresLoaded: boolean;
  pre: AssessmentResult | null;
  post: AssessmentResult | null;
};

type ActivityDraft = ActivityItem & {
  /** Lower sorts first among items that have no time. */
  undatedOrder: number;
};

/**
 * Study order for the prompt: consent, pre-test, the next unfinished module, then the post-test.
 * "Continue where you left off" is the next lesson, quiz, or scenario in that module.
 */
export function buildDashboard(snapshot: DashboardSnapshot, today = new Date()): DashboardView {
  const orderedModules = snapshot.modules;
  const cards = orderedModules.map((courseModule) => toCard(courseModule, snapshot.overall));
  const open = firstOpenModule(orderedModules, snapshot.overall, snapshot.progress);
  const counts = courseCounts(snapshot.overall, orderedModules);
  const postUnlocked = isPostAssessmentUnlocked(
    counts.completedModuleCount,
    counts.moduleCount,
  );
  const required = postAssessmentModulesRequired(counts.moduleCount);

  return {
    ...counts,
    modules: cards,
    pre: preScore(snapshot),
    post: postScore(snapshot, postUnlocked, required, counts.moduleCount),
    comparison:
      snapshot.scoresLoaded && snapshot.pre && snapshot.post
        ? scoreChange(snapshot.pre.percentage, snapshot.post.percentage)
        : null,
    nextStep: nextStep(snapshot, open, postUnlocked, required, counts.moduleCount),
    resume: courseHasProgress(snapshot.overall) ? open?.resume ?? null : null,
    activity: recentActivity(snapshot, orderedModules),
    streak: learningStreak(snapshot.progress, snapshot.quizAttempts, today),
    badges: buildBadgeViews(snapshot.progress),
  };
}

function courseCounts(
  overall: OverallProgress | null,
  modules: readonly ModuleOverviewData[],
): Pick<
  DashboardView,
  "percentage" | "completedSteps" | "totalSteps" | "completedModuleCount" | "moduleCount"
> {
  if (!overall) {
    const totalSteps = modules.reduce((sum, courseModule) => sum + courseModule.lessonCount + 2, 0);
    return {
      percentage: 0,
      completedSteps: 0,
      totalSteps,
      completedModuleCount: 0,
      moduleCount: modules.length,
    };
  }

  return {
    percentage: overall.percentage,
    completedSteps:
      overall.completedLessonCount + overall.completedQuizCount + overall.completedScenarioCount,
    totalSteps: overall.lessonCount + overall.quizCount + overall.scenarioCount,
    completedModuleCount: overall.completedModuleCount,
    moduleCount: overall.moduleCount,
  };
}

function courseHasProgress(overall: OverallProgress | null): boolean {
  if (!overall) {
    return false;
  }

  return (
    overall.completedLessonCount + overall.completedQuizCount + overall.completedScenarioCount > 0
  );
}

function toCard(courseModule: ModuleOverviewData, overall: OverallProgress | null): DashboardModuleCard {
  const status = moduleStatus(overall, courseModule.id);
  const steps = moduleStepProgress(status, courseModule.lessonCount);
  const cardStatus: DashboardModuleStatus = status?.completed
    ? "complete"
    : steps.completed > 0
      ? "in-progress"
      : "not-started";

  return {
    id: courseModule.id,
    title: courseModule.title,
    description: courseModule.description,
    kind: courseModule.kind,
    label: courseModule.label,
    icon: courseModule.icon,
    lessonCount: courseModule.lessonCount,
    estimatedMinutes: courseModule.estimatedMinutes,
    status: cardStatus,
    statusLabel:
      cardStatus === "complete"
        ? "Complete"
        : cardStatus === "in-progress"
          ? "In progress"
          : "Not started",
    completedSteps: steps.completed,
    totalSteps: steps.total,
    percentage: steps.percentage,
    href: modulePath(courseModule.id),
  };
}

function orderedLessons(courseModule: ModuleOverviewData) {
  return [...courseModule.lessons].sort((left, right) => left.order - right.order);
}

function resumeForModule(
  courseModule: ModuleOverviewData,
  overall: OverallProgress | null,
  progress: Progress | null,
): ResumePoint | null {
  const status = moduleStatus(overall, courseModule.id);
  if (status?.completed) {
    return null;
  }

  const lessons = orderedLessons(courseModule);
  const saved = progress?.modules.find((item) => item.moduleId === courseModule.id);
  const completed = new Set(saved?.completedLessonIds ?? []);
  const lessonIndex = lessons.findIndex((lesson) => !completed.has(lesson.id));
  const lesson = lessons[lessonIndex];
  if (lesson) {
    return {
      moduleId: courseModule.id,
      moduleTitle: courseModule.title,
      moduleLabel: courseModule.label,
      activityTitle: lesson.title,
      detail: `Lesson ${lessonIndex + 1} of ${lessons.length}`,
      href: lessonPath(courseModule.id, lesson.id),
    };
  }

  if (!status?.quizCompleted) {
    return {
      moduleId: courseModule.id,
      moduleTitle: courseModule.title,
      moduleLabel: courseModule.label,
      activityTitle: "Practice quiz",
      detail: "Quiz",
      href: quizPath(courseModule.id),
    };
  }

  if (!status?.scenarioCompleted) {
    return {
      moduleId: courseModule.id,
      moduleTitle: courseModule.title,
      moduleLabel: courseModule.label,
      activityTitle: "Scenario",
      detail: "Scenario",
      href: scenarioPath(courseModule.id),
    };
  }

  return null;
}

function firstOpenModule(
  modules: readonly ModuleOverviewData[],
  overall: OverallProgress | null,
  progress: Progress | null,
): { resume: ResumePoint } | null {
  for (const courseModule of modules) {
    const resume = resumeForModule(courseModule, overall, progress);
    if (resume) {
      return { resume };
    }
  }

  return null;
}

function moduleStarted(courseModule: ModuleOverviewData, overall: OverallProgress | null): boolean {
  return moduleStepProgress(moduleStatus(overall, courseModule.id), courseModule.lessonCount).completed > 0;
}

function nextStep(
  snapshot: DashboardSnapshot,
  open: { resume: ResumePoint } | null,
  postUnlocked: boolean,
  modulesRequired: number,
  moduleCount: number,
): NextStep {
  if (!snapshot.scoresLoaded) {
    return {
      title: "Check your progress below",
      body: "Assessment scores could not be loaded on this device. Module progress is still shown.",
      actionLabel: "View modules",
      href: "/modules",
    };
  }

  if (!snapshot.hasConsent) {
    return {
      title: "Agree to take part",
      body: "Read how your answers are used, then add a short profile. This comes before the pre-test.",
      actionLabel: "Go to consent",
      href: consentPath,
    };
  }

  if (!snapshot.pre) {
    return {
      title: "Take the pre-test",
      body: "This is the pre-assessment. It is a short quiz on what you already know, and you can take it once.",
      actionLabel: "Take the pre-test",
      href: preAssessmentPath,
    };
  }

  if (open) {
    const courseModule = snapshot.modules.find((item) => item.id === open.resume.moduleId);
    const started = courseModule ? moduleStarted(courseModule, snapshot.overall) : false;
    return {
      title: started
        ? `Continue ${open.resume.moduleTitle} module`
        : `Start the ${open.resume.moduleTitle} module`,
      body: `Next: ${open.resume.activityTitle}.`,
      actionLabel: started ? "Continue" : "Start module",
      href: open.resume.href,
    };
  }

  if (snapshot.modules.length === 0) {
    return {
      title: "No modules are available yet",
      body: "The course has no modules to open.",
      actionLabel: "Back to home",
      href: "/",
    };
  }

  if (!snapshot.post) {
    return {
      title: "Take the post-test",
      body: postUnlocked
        ? "The questions cover the same topics as the pre-test, with different wording."
        : `This opens after ${modulesRequired} of ${moduleCount} modules are complete (${POST_ASSESSMENT_MODULE_THRESHOLD_PERCENT}%).`,
      actionLabel: postUnlocked ? "Take the post-test" : "View modules",
      href: postUnlocked ? postAssessmentPath : "/modules",
    };
  }

  return {
    title: "Your certificate is ready",
    body: "Every module and the post-test are complete.",
    actionLabel: certificateCopy.viewAction,
    href: certificatePath,
  };
}

function preScore(snapshot: DashboardSnapshot): DashboardScore {
  if (!snapshot.scoresLoaded) {
    return {
      label: "Pre-assessment",
      percentage: null,
      detail: "Could not be loaded.",
      actionLabel: "Open pre-assessment",
      href: preAssessmentPath,
    };
  }

  const result = snapshot.pre;
  if (!result) {
    return {
      label: "Pre-assessment",
      percentage: null,
      detail: "Not taken yet.",
      actionLabel: "Take the pre-test",
      href: preAssessmentPath,
    };
  }

  return {
    label: "Pre-assessment",
    percentage: result.percentage,
    detail: `${result.correctCount} of ${result.questionCount} correct`,
    actionLabel: "View result",
    href: preAssessmentPath,
  };
}

function postScore(
  snapshot: DashboardSnapshot,
  unlocked: boolean,
  modulesRequired: number,
  moduleCount: number,
): DashboardScore {
  if (!snapshot.scoresLoaded) {
    return {
      label: "Post-assessment",
      percentage: null,
      detail: "Could not be loaded.",
      actionLabel: "Open post-assessment",
      href: postAssessmentPath,
    };
  }

  const result = snapshot.post;
  if (result) {
    return {
      label: "Post-assessment",
      percentage: result.percentage,
      detail: `${result.correctCount} of ${result.questionCount} correct`,
      actionLabel: "View result",
      href: postAssessmentPath,
    };
  }

  if (unlocked) {
    return {
      label: "Post-assessment",
      percentage: null,
      detail: "Open now.",
      actionLabel: "Take the post-test",
      href: postAssessmentPath,
    };
  }

  return {
    label: "Post-assessment",
    percentage: null,
    detail:
      moduleCount > 0
        ? `Opens after ${modulesRequired} of ${moduleCount} modules.`
        : "Not open yet.",
    actionLabel: "See when it opens",
    href: postAssessmentPath,
  };
}

function scoreChange(before: number, after: number): string {
  const change = after - before;
  if (change === 0) {
    return "Same score as the pre-assessment.";
  }

  const amount = Math.abs(change);
  const unit = amount === 1 ? "percentage point" : "percentage points";
  return change > 0
    ? `${amount} ${unit} higher than the pre-assessment.`
    : `${amount} ${unit} lower than the pre-assessment.`;
}

function recentActivity(
  snapshot: DashboardSnapshot,
  modules: readonly ModuleOverviewData[],
): ActivityItem[] {
  const drafts: ActivityDraft[] = [];
  const titles = new Map(modules.map((courseModule) => [courseModule.id, courseModule.title]));

  if (snapshot.scoresLoaded && snapshot.hasConsent && snapshot.consentAt) {
    drafts.push({
      id: "consent",
      title: "Agreed to take part",
      href: consentPath,
      at: snapshot.consentAt,
      undatedOrder: 0,
    });
  }

  if (snapshot.scoresLoaded && snapshot.pre) {
    drafts.push({
      id: "assessment-pre",
      title: `Pre-assessment · ${snapshot.pre.percentage}%`,
      href: preAssessmentPath,
      at: snapshot.pre.completedAt,
      undatedOrder: 0,
    });
  }

  if (snapshot.scoresLoaded && snapshot.post) {
    drafts.push({
      id: "assessment-post",
      title: `Post-assessment · ${snapshot.post.percentage}%`,
      href: postAssessmentPath,
      at: snapshot.post.completedAt,
      undatedOrder: 0,
    });
  }

  for (const attempt of snapshot.quizAttempts) {
    if (attempt.type !== "practice") {
      continue;
    }
    const title = titles.get(attempt.moduleId) ?? "Module";
    drafts.push({
      id: `quiz-${attempt.id}`,
      title: `${title} · Quiz · ${attempt.correctCount} of ${attempt.questionCount}`,
      href: quizPath(attempt.moduleId),
      at: attempt.submittedAt,
      undatedOrder: 0,
    });
  }

  const savedByModule = new Map(snapshot.progress?.modules.map((item) => [item.moduleId, item]) ?? []);
  let undatedOrder = 0;
  for (const courseModule of [...modules].reverse()) {
    const saved = savedByModule.get(courseModule.id);
    if (!saved) {
      continue;
    }

    const lessonTitles = new Map(courseModule.lessons.map((lesson) => [lesson.id, lesson.title]));
    for (const lessonId of [...saved.completedLessonIds].reverse()) {
      const lessonTitle = lessonTitles.get(lessonId);
      if (!lessonTitle) {
        continue;
      }
      const at = saved.lessonCompletedAt?.[lessonId] ?? null;
      drafts.push({
        id: `lesson-${lessonId}`,
        title: `${courseModule.title} · ${lessonTitle}`,
        href: lessonPath(courseModule.id, lessonId),
        at,
        undatedOrder: at ? 0 : undatedOrder++,
      });
    }

    if (saved.scenarioCompletedAt) {
      drafts.push({
        id: `scenario-${courseModule.id}`,
        title: `${courseModule.title} · Scenario`,
        href: scenarioPath(courseModule.id),
        at: saved.scenarioCompletedAt,
        undatedOrder: 0,
      });
    }

    if (saved.completedAt) {
      drafts.push({
        id: `module-${courseModule.id}`,
        title: `${courseModule.title} · Module complete`,
        href: modulePath(courseModule.id),
        at: saved.completedAt,
        undatedOrder: 0,
      });
    }
  }

  return drafts
    .filter((item) => item.at === null || !Number.isNaN(Date.parse(item.at)))
    .sort((left, right) => {
      if (left.at && right.at) {
        if (left.at === right.at) {
          return left.id < right.id ? -1 : 1;
        }
        return left.at < right.at ? 1 : -1;
      }
      if (left.at) {
        return -1;
      }
      if (right.at) {
        return 1;
      }
      return left.undatedOrder - right.undatedOrder;
    })
    .slice(0, RECENT_ACTIVITY_LIMIT)
    .map(({ id, title, href, at }) => ({ id, title, href, at }));
}

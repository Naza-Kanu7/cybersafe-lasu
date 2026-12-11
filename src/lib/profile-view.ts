import { buildBadgeViews, type BadgeView } from "@/lib/badge-view";
import { postAssessmentPath, preAssessmentPath, quizPath } from "@/lib/learning-paths";
import { quizPercentage } from "@/lib/quiz-score";
import type { AssessmentResult, QuizAttempt } from "@/types/assessment";
import type { Progress } from "@/types/progress";

export type ProfileModuleRef = {
  id: string;
  title: string;
  order: number;
};

export type ProfileScoreView = {
  id: string;
  label: string;
  percentage: number | null;
  detail: string;
  actionLabel: string;
  href: string;
};

export type ProfileScoreSection = {
  assessments: readonly ProfileScoreView[];
  quizzes: readonly ProfileScoreView[];
  comparison: string | null;
};

export type ProfileBadgeView = BadgeView;

const NOT_TAKEN = "Not taken yet.";
const NOT_LOADED = "Could not be loaded.";

export function buildProfileScores(
  modules: readonly ProfileModuleRef[],
  attempts: readonly QuizAttempt[],
  pre: AssessmentResult | null,
  post: AssessmentResult | null,
  scoresLoaded: boolean,
  progressLoaded: boolean,
): ProfileScoreSection {
  const assessments = [
    assessmentScore(
      "pre",
      "Pre-assessment",
      pre,
      scoresLoaded,
      preAssessmentPath,
      "Take the pre-test",
    ),
    assessmentScore(
      "post",
      "Post-assessment",
      post,
      scoresLoaded,
      postAssessmentPath,
      "Open post-assessment",
    ),
  ];

  return {
    assessments,
    quizzes: [...modules]
      .sort((left, right) => left.order - right.order)
      .map((courseModule) => quizScore(courseModule, latestPractice(attempts, courseModule.id), progressLoaded)),
    comparison: profileScoreComparison(
      assessments[0]?.percentage ?? null,
      assessments[1]?.percentage ?? null,
    ),
  };
}

/** Badges already awarded on the progress record. */
export function buildProfileBadges(progress: Progress | null): readonly ProfileBadgeView[] {
  return buildBadgeViews(progress);
}

export function formatProfileWhen(value: string): string | null {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return null;
  }

  return new Intl.DateTimeFormat(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

function assessmentScore(
  id: string,
  label: string,
  result: AssessmentResult | null,
  scoresLoaded: boolean,
  href: string,
  emptyAction: string,
): ProfileScoreView {
  if (!scoresLoaded) {
    return {
      id,
      label,
      percentage: null,
      detail: NOT_LOADED,
      actionLabel: emptyAction,
      href,
    };
  }

  if (!result) {
    return {
      id,
      label,
      percentage: null,
      detail: NOT_TAKEN,
      actionLabel: emptyAction,
      href,
    };
  }

  return {
    id,
    label,
    percentage: result.percentage,
    detail: `${result.correctCount} of ${result.questionCount} correct`,
    actionLabel: "View result",
    href,
  };
}

function quizScore(
  courseModule: ProfileModuleRef,
  attempt: QuizAttempt | null,
  progressLoaded: boolean,
): ProfileScoreView {
  const href = quizPath(courseModule.id);
  if (!progressLoaded) {
    return {
      id: courseModule.id,
      label: courseModule.title,
      percentage: null,
      detail: NOT_LOADED,
      actionLabel: "Open quiz",
      href,
    };
  }

  if (!attempt) {
    return {
      id: courseModule.id,
      label: courseModule.title,
      percentage: null,
      detail: NOT_TAKEN,
      actionLabel: "Take the quiz",
      href,
    };
  }

  return {
    id: courseModule.id,
    label: courseModule.title,
    percentage: quizPercentage(attempt.correctCount, attempt.questionCount),
    detail: `${attempt.correctCount} of ${attempt.questionCount} correct`,
    actionLabel: "Review quiz",
    href,
  };
}

function latestPractice(attempts: readonly QuizAttempt[], moduleId: string): QuizAttempt | null {
  let latest: QuizAttempt | null = null;
  for (const attempt of attempts) {
    if (attempt.type !== "practice" || attempt.moduleId !== moduleId) {
      continue;
    }
    if (!latest || attempt.submittedAt > latest.submittedAt) {
      latest = attempt;
    }
  }

  return latest;
}

function profileScoreComparison(pre: number | null, post: number | null): string | null {
  if (pre === null || post === null) {
    return null;
  }

  const change = post - pre;
  if (change === 0) {
    return "Same score as the pre-assessment.";
  }

  const amount = Math.abs(change);
  const unit = amount === 1 ? "percentage point" : "percentage points";
  return change > 0
    ? `${amount} ${unit} higher than the pre-assessment.`
    : `${amount} ${unit} lower than the pre-assessment.`;
}

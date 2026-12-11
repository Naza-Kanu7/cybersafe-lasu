import { certificateCopy } from "@/data/certificate";
import { modulePath, postAssessmentPath } from "@/lib/learning-paths";
import { quizPercentage } from "@/lib/quiz-score";
import type { AssessmentResult, QuizAttempt } from "@/types/assessment";
import type { OverallProgress, Progress } from "@/types/progress";

export type CertificateModuleRef = {
  id: string;
  title: string;
  order: number;
};

export type CertificateScore = {
  id: string;
  label: string;
  percentage: number;
  detail: string;
};

export type CertificateRequirement = {
  id: string;
  label: string;
  met: boolean;
  statusLabel: string;
  href: string;
};

export type CertificateLocked = {
  status: "locked";
  summary: string;
  requirements: readonly CertificateRequirement[];
};

export type CertificateReady = {
  status: "ready";
  studentName: string;
  guest: boolean;
  issuedOnLabel: string;
  assessments: readonly CertificateScore[];
  quizzes: readonly CertificateScore[];
};

export type CertificateView = CertificateLocked | CertificateReady;

export type CertificateSnapshot = {
  modules: readonly CertificateModuleRef[];
  overall: OverallProgress;
  progress: Progress;
  quizAttempts: readonly QuizAttempt[];
  pre: AssessmentResult | null;
  post: AssessmentResult | null;
  /** Signed-in name. Null for a guest, who has no name on the account. */
  studentName: string | null;
};

/** True when every module is complete and a post-test result is saved. */
export function isCertificateEarned(
  completedModuleCount: number,
  moduleCount: number,
  hasPostResult: boolean,
): boolean {
  return moduleCount > 0 && completedModuleCount === moduleCount && hasPostResult;
}

export function buildCertificate(snapshot: CertificateSnapshot): CertificateView {
  const modulesComplete =
    snapshot.overall.moduleCount > 0 &&
    snapshot.overall.completedModuleCount === snapshot.overall.moduleCount;

  const earned = isCertificateEarned(
    snapshot.overall.completedModuleCount,
    snapshot.overall.moduleCount,
    snapshot.post !== null,
  );
  if (!earned || !snapshot.post) {
    return lockedCertificate(snapshot, modulesComplete);
  }

  const name = displayName(snapshot.studentName);
  return {
    status: "ready",
    studentName: name.studentName,
    guest: name.guest,
    issuedOnLabel: issuedOnLabel(snapshot.progress, snapshot.overall, snapshot.post.completedAt),
    assessments: assessmentScores(snapshot.pre, snapshot.post),
    quizzes: quizScores(snapshot),
  };
}

function lockedCertificate(snapshot: CertificateSnapshot, modulesComplete: boolean): CertificateLocked {
  if (snapshot.overall.moduleCount <= 0) {
    return {
      status: "locked",
      summary: certificateCopy.noModules,
      requirements: [],
    };
  }

  const completed = new Set(
    snapshot.overall.modules.filter((item) => item.completed).map((item) => item.moduleId),
  );
  const requirements: CertificateRequirement[] = [...snapshot.modules]
    .sort((left, right) => left.order - right.order)
    .map((courseModule) => {
      const met = completed.has(courseModule.id);
      return {
        id: courseModule.id,
        label: courseModule.title,
        met,
        statusLabel: met ? certificateCopy.met : certificateCopy.unmet,
        href: modulePath(courseModule.id),
      };
    });

  const postMet = snapshot.post !== null;
  requirements.push({
    id: "post",
    label: certificateCopy.postTest,
    met: postMet,
    statusLabel: postMet ? certificateCopy.met : certificateCopy.postUnmet,
    href: postAssessmentPath,
  });

  return {
    status: "locked",
    summary: lockedSummary(modulesComplete, postMet),
    requirements,
  };
}

function lockedSummary(modulesComplete: boolean, postComplete: boolean): string {
  if (!modulesComplete && !postComplete) {
    return certificateCopy.needBoth;
  }
  if (!modulesComplete) {
    return certificateCopy.needModules;
  }
  return certificateCopy.needPost;
}

function displayName(studentName: string | null): { studentName: string; guest: boolean } {
  const trimmed = studentName?.trim() ?? "";
  if (trimmed.length === 0) {
    return { studentName: certificateCopy.guestName, guest: true };
  }

  return { studentName: trimmed, guest: false };
}

function assessmentScores(
  pre: AssessmentResult | null,
  post: AssessmentResult,
): readonly CertificateScore[] {
  const scores: CertificateScore[] = [];
  if (pre && pre.questionCount > 0) {
    scores.push(toScore("pre", certificateCopy.preLabel, pre.correctCount, pre.questionCount));
  }
  if (post.questionCount > 0) {
    scores.push(toScore("post", certificateCopy.postLabel, post.correctCount, post.questionCount));
  }
  return scores;
}

function quizScores(snapshot: CertificateSnapshot): readonly CertificateScore[] {
  const savedByModule = new Map(snapshot.progress.modules.map((item) => [item.moduleId, item]));

  return [...snapshot.modules]
    .sort((left, right) => left.order - right.order)
    .flatMap((courseModule) => {
      const attempt = practiceAttempt(
        snapshot.quizAttempts,
        courseModule.id,
        savedByModule.get(courseModule.id)?.quizAttemptId,
      );
      if (!attempt || attempt.questionCount <= 0) {
        return [];
      }

      return [
        toScore(courseModule.id, courseModule.title, attempt.correctCount, attempt.questionCount),
      ];
    });
}

function practiceAttempt(
  attempts: readonly QuizAttempt[],
  moduleId: string,
  quizAttemptId: string | undefined,
): QuizAttempt | null {
  if (quizAttemptId) {
    const linked = attempts.find(
      (attempt) =>
        attempt.id === quizAttemptId &&
        attempt.type === "practice" &&
        attempt.moduleId === moduleId,
    );
    if (linked) {
      return linked;
    }
  }

  let latest: QuizAttempt | null = null;
  for (const attempt of attempts) {
    if (attempt.type !== "practice" || attempt.moduleId !== moduleId) {
      continue;
    }
    if (!latest || Date.parse(attempt.submittedAt) >= Date.parse(latest.submittedAt)) {
      latest = attempt;
    }
  }

  return latest;
}

function toScore(
  id: string,
  label: string,
  correctCount: number,
  questionCount: number,
): CertificateScore {
  return {
    id,
    label,
    percentage: quizPercentage(correctCount, questionCount),
    detail: `${correctCount} of ${questionCount} correct`,
  };
}

/**
 * The certificate date is the later of the post-test and the last finished module.
 * en-GB keeps the printed date stable across browsers.
 */
function issuedOnLabel(progress: Progress, overall: OverallProgress, postCompletedAt: string): string {
  const completed = new Set(
    overall.modules.filter((item) => item.completed).map((item) => item.moduleId),
  );
  const times = progress.modules.flatMap((item) =>
    completed.has(item.moduleId) && item.completedAt ? [item.completedAt] : [],
  );
  times.push(postCompletedAt);

  const issuedOn = latestTime(times);
  if (!issuedOn) {
    return certificateCopy.dateUnavailable;
  }

  return (
    new Intl.DateTimeFormat("en-GB", {
      day: "numeric",
      month: "long",
      year: "numeric",
    }).format(new Date(issuedOn))
  );
}

function latestTime(values: readonly string[]): string | null {
  let latest: string | null = null;
  let latestMs = Number.NEGATIVE_INFINITY;

  for (const value of values) {
    const ms = Date.parse(value);
    if (Number.isNaN(ms) || ms < latestMs) {
      continue;
    }
    latest = value;
    latestMs = ms;
  }

  return latest;
}

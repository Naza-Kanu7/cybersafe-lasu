"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import Link from "next/link";
import { Award, BookOpen, MessageSquare } from "lucide-react";
import {
  AssessmentComparison,
  type AssessmentModuleTitle,
} from "@/components/assessment/assessment-comparison";
import { QuizRunner } from "@/components/learning/quiz-runner";
import { ProgressBar } from "@/components/learning/progress-bar";
import { StatusChip } from "@/components/learning/status-chip";
import { PageHeader } from "@/components/layout/page-header";
import { Skeleton } from "@/components/layout/skeleton";
import { RingProgress } from "@/components/learning/ring-progress";
import { Button, buttonVariants } from "@/components/ui/button";
import { certificateCopy } from "@/data/certificate";
import { surveyCopy } from "@/data/survey";
import { postAssessmentIntro, preAssessmentIntro } from "@/data/consent";
import { POST_ASSESSMENT_MODULE_THRESHOLD_PERCENT } from "@/data/study";
import {
  isPostAssessmentUnlocked,
  postAssessmentModulesRequired,
} from "@/lib/assessment-access";
import { moduleScoresForAttempt } from "@/lib/assessment-score";
import { certificatePath, consentPath, feedbackPath, modulePath } from "@/lib/learning-paths";
import type { QuizRunResult } from "@/lib/quiz-score";
import { cn } from "@/lib/utils";
import { assessmentService, progressService } from "@/services";
import type { AssessmentPhase, AssessmentResult } from "@/types/assessment";
import type { AssessmentQuestion } from "@/types/question";
import type { OverallProgress } from "@/types/progress";

type AssessmentSessionProps = {
  phase: AssessmentPhase;
  questions: readonly AssessmentQuestion[];
  modules: readonly AssessmentModuleTitle[];
};

type ModuleRow = AssessmentModuleTitle & {
  completed: boolean;
};

type Gate =
  | { kind: "loading" }
  | { kind: "error"; message: string; needsConsent: boolean }
  | {
      kind: "locked";
      completedModuleCount: number;
      moduleCount: number;
      modules: readonly ModuleRow[];
    }
  | {
      kind: "open";
      preResult: AssessmentResult | null;
      existing: AssessmentResult | null;
    };

const outlineLinkClass = cn(
  buttonVariants({ variant: "outline", size: "lg" }),
  "h-11 w-full px-5 sm:w-auto",
);

const primaryLinkClass = cn(buttonVariants({ size: "lg" }), "h-11 w-full px-5 sm:w-auto");

export function AssessmentSession({ phase, questions, modules }: AssessmentSessionProps) {
  const [gate, setGate] = useState<Gate>({ kind: "loading" });
  const [taking, setTaking] = useState(false);
  const [saved, setSaved] = useState<AssessmentResult | null>(null);
  const [run, setRun] = useState(0);
  const generation = useRef(0);
  const attemptIds = useRef(new WeakMap<QuizRunResult, string>());

  useEffect(() => {
    let active = true;

    async function load() {
      try {
        const participation = await assessmentService.getCurrentParticipation();
        if (!active) {
          return;
        }
        if (!participation) {
          setGate({
            kind: "error",
            message: "Agree to take part before this assessment.",
            needsConsent: true,
          });
          return;
        }

        const existing = await assessmentService.getResult(phase);
        if (!active) {
          return;
        }

        if (phase === "pre") {
          setGate({ kind: "open", preResult: existing, existing });
          return;
        }

        const preResult = await assessmentService.getResult("pre");
        if (!active) {
          return;
        }
        if (existing) {
          setGate({ kind: "open", preResult, existing });
          return;
        }

        const overall = await progressService.getOverallProgress(participation.participantId);
        if (!active) {
          return;
        }
        if (!isPostAssessmentUnlocked(overall.completedModuleCount, overall.moduleCount)) {
          setGate({
            kind: "locked",
            completedModuleCount: overall.completedModuleCount,
            moduleCount: overall.moduleCount,
            modules: moduleRows(modules, overall),
          });
          return;
        }

        setGate({ kind: "open", preResult, existing: null });
      } catch {
        if (!active) {
          return;
        }
        setGate({
          kind: "error",
          message: "This assessment could not be loaded on this device.",
          needsConsent: false,
        });
      }
    }

    void load();
    return () => {
      active = false;
    };
  }, [modules, phase]);

  const open = gate.kind === "open" ? gate : null;
  const showQuiz = open
    ? phase === "pre"
      ? open.existing === null
      : taking || open.existing === null
    : false;
  const intro = phase === "pre" ? preAssessmentIntro : postAssessmentIntro;
  const introduction =
    phase === "pre" && open?.existing && !showQuiz
      ? preAssessmentIntro.completedBody
      : intro.body;

  async function onComplete(result: QuizRunResult) {
    const generationAtStart = generation.current;
    const attemptId = attemptIdFor(result, attemptIds.current);
    const savedResult = await assessmentService.recordResult({
      phase,
      attemptId,
      correctCount: result.correctCount,
      questionCount: result.questionCount,
      byModule: moduleScoresForAttempt(questions, result.answers),
    });
    if (generation.current !== generationAtStart) {
      return;
    }

    if (phase === "pre" && savedResult.attemptId !== attemptId) {
      setGate((current) =>
        current.kind === "open"
          ? { ...current, existing: savedResult, preResult: savedResult }
          : current,
      );
      setTaking(false);
      return;
    }

    setSaved(savedResult);
  }

  function forgetSavedResult() {
    generation.current += 1;
    setSaved(null);
  }

  function retake() {
    forgetSavedResult();
    setTaking(true);
    setRun((value) => value + 1);
  }

  const preResult = open?.preResult ?? null;
  let details: ReactNode = null;
  if (phase === "pre" && saved) {
    details = (
      <p className="rounded-2xl border border-border bg-card p-4 text-base leading-7 shadow-sm">
        {preAssessmentIntro.savedNote}
      </p>
    );
  } else if (phase === "post" && saved && preResult) {
    details = (
      <AssessmentComparison
        pre={preResult}
        post={saved}
        modules={modules}
        headingLevel="h3"
      />
    );
  } else if (phase === "post" && saved) {
    details = (
      <p className="rounded-2xl border border-border bg-muted p-4 text-base leading-7">
        {postAssessmentIntro.noPreComparison}
      </p>
    );
  }

  return (
    <div className="flex flex-col gap-8">
      <PageHeader
        kicker={phase === "pre" ? "Before the modules" : "After the modules"}
        title={intro.title}
        description={introduction}
      />

      {gate.kind === "loading" ? (
        <div role="status" className="flex flex-col gap-3">
          <p className="text-sm text-muted-foreground">Loading assessment</p>
          <Skeleton className="h-4 w-40" />
          <Skeleton className="h-56 w-full" />
        </div>
      ) : null}

      {gate.kind === "error" ? (
        <div
          role="alert"
          className="flex flex-col items-start gap-4 rounded-2xl border border-destructive/30 bg-danger-50 p-5 shadow-sm"
        >
          <p className="text-sm text-destructive">{gate.message}</p>
          {gate.needsConsent ? (
            <Link href={consentPath} className={outlineLinkClass}>
              Go to consent
            </Link>
          ) : null}
        </div>
      ) : null}

      {gate.kind === "locked" ? (
        <LockedPostAssessment
          completedModuleCount={gate.completedModuleCount}
          moduleCount={gate.moduleCount}
          modules={gate.modules}
        />
      ) : null}

      {open && !showQuiz && open.existing ? (
        <SavedAssessment
          phase={phase}
          result={open.existing}
          preResult={open.preResult}
          modules={modules}
          onRetake={phase === "post" ? retake : undefined}
        />
      ) : null}

      {showQuiz ? (
        <QuizRunner
          key={run}
          questions={questions}
          onComplete={onComplete}
          allowRetry={phase === "post"}
          retryLabel={phase === "post" ? postAssessmentIntro.retakeLabel : undefined}
          onRetry={forgetSavedResult}
          passPercentage={null}
          resultsDetails={details}
          resultsFooter={
            phase === "post" ? (
              <PostAssessmentLinks />
            ) : (
              <Link href="/modules" className={outlineLinkClass}>
                Continue to modules
              </Link>
            )
          }
        />
      ) : null}
    </div>
  );
}

function LockedPostAssessment({
  completedModuleCount,
  moduleCount,
  modules,
}: {
  completedModuleCount: number;
  moduleCount: number;
  modules: readonly ModuleRow[];
}) {
  const required = postAssessmentModulesRequired(moduleCount);
  const headingId = "locked-modules-heading";

  return (
    <div className="flex flex-col gap-6">
      <div className="rounded-2xl border border-border bg-card p-5 shadow-sm sm:p-6">
        <p className="text-base leading-7">
          {moduleCount > 0
            ? `${completedModuleCount} of ${moduleCount} modules complete. This quiz opens at ${POST_ASSESSMENT_MODULE_THRESHOLD_PERCENT}% of modules, so ${required} of ${moduleCount} need to be complete.`
            : `This quiz opens when at least ${POST_ASSESSMENT_MODULE_THRESHOLD_PERCENT}% of the modules are complete.`}
        </p>
        <ProgressBar
          className="mt-4"
          label="Modules complete"
          value={moduleCount === 0 ? 0 : (completedModuleCount / moduleCount) * 100}
          valueText={`${completedModuleCount} of ${moduleCount} modules`}
        />
      </div>
      <section aria-labelledby={headingId}>
        <h2 id={headingId} className="font-heading text-xl font-semibold tracking-tight">
          Modules
        </h2>
        <ul className="mt-4 flex list-none flex-col gap-3">
          {modules.map((item) => (
            <li key={item.id}>
              <Link
                href={modulePath(item.id)}
                className="flex min-h-16 items-center justify-between gap-3 rounded-2xl border border-border bg-card px-4 py-3 shadow-sm outline-none transition-shadow hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring active:bg-lasu-blue-50 active:shadow-xs"
              >
                <span className="font-medium">{item.title}</span>
                <StatusChip
                  status={item.completed ? "complete" : "not-started"}
                  label={item.completed ? "Complete" : "Not complete"}
                />
              </Link>
            </li>
          ))}
        </ul>
      </section>
      <Link href="/modules" className={outlineLinkClass}>
        Go to modules
      </Link>
    </div>
  );
}

function SavedAssessment({
  phase,
  result,
  preResult,
  modules,
  onRetake,
}: {
  phase: AssessmentPhase;
  result: AssessmentResult;
  preResult: AssessmentResult | null;
  modules: readonly AssessmentModuleTitle[];
  onRetake?: () => void;
}) {
  const completed = formatCompletedAt(result.completedAt);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col items-start gap-4 rounded-2xl border border-border bg-card p-5 shadow-md sm:flex-row sm:items-center sm:p-6">
        <RingProgress
          value={result.percentage}
          size={104}
          stroke={9}
          label={phase === "pre" ? "Pre-assessment score" : "Post-assessment score"}
          valueText={`${result.correctCount} of ${result.questionCount} correct, ${result.percentage} percent`}
        />
        <div>
          <h2 className="font-heading text-3xl font-semibold tracking-tight tabular-nums">
            {result.correctCount} of {result.questionCount} correct
          </h2>
          <p className="mt-1 text-lg font-medium text-muted-foreground">{result.percentage}%</p>
          {completed ? (
            <p className="mt-2 text-sm text-muted-foreground">Completed {completed}</p>
          ) : null}
        </div>
      </div>

      {phase === "post" && preResult ? (
        <AssessmentComparison pre={preResult} post={result} modules={modules} />
      ) : null}
      {phase === "post" && !preResult ? (
        <p className="rounded-2xl border border-border bg-muted p-4 text-base leading-7">
          {postAssessmentIntro.noPreComparison}
        </p>
      ) : null}

      <div className="flex flex-col gap-3 sm:flex-row">
        {onRetake ? (
          <Button type="button" size="lg" className="h-11 w-full px-5 sm:w-auto" onClick={onRetake}>
            {postAssessmentIntro.retakeLabel}
          </Button>
        ) : null}
        {phase === "post" ? (
          <PostAssessmentLinks />
        ) : (
          <Link href="/modules" className={outlineLinkClass}>
            Continue to modules
          </Link>
        )}
      </div>
    </div>
  );
}

function PostAssessmentLinks() {
  return (
    <>
      <Link href={certificatePath} className={primaryLinkClass}>
        <Award aria-hidden="true" />
        {certificateCopy.viewAction}
      </Link>
      <Link href={feedbackPath} className={outlineLinkClass}>
        <MessageSquare aria-hidden="true" />
        {surveyCopy.actionLabel}
      </Link>
      <Link href="/modules" className={outlineLinkClass}>
        <BookOpen aria-hidden="true" />
        Back to modules
      </Link>
    </>
  );
}

function moduleRows(
  titles: readonly AssessmentModuleTitle[],
  overall: OverallProgress,
): ModuleRow[] {
  return titles.map((item) => ({
    id: item.id,
    title: item.title,
    completed: overall.modules.some(
      (status) => status.moduleId === item.id && status.completed,
    ),
  }));
}

function attemptIdFor(
  result: QuizRunResult,
  attemptIds: WeakMap<QuizRunResult, string>,
): string {
  const existing = attemptIds.get(result);
  if (existing) {
    return existing;
  }

  const id = createAttemptId();
  attemptIds.set(result, id);
  return id;
}

function createAttemptId(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }

  return `quiz-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

function formatCompletedAt(value: string): string | null {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return null;
  }

  return new Intl.DateTimeFormat(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

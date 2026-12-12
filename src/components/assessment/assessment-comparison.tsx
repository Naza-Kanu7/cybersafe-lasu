"use client";

import { useId } from "react";
import { Minus, TrendingDown, TrendingUp } from "lucide-react";
import { cn } from "@/lib/utils";
import type { AssessmentResult, ModuleScore } from "@/types/assessment";

export type AssessmentModuleTitle = {
  id: string;
  title: string;
};

type AssessmentComparisonProps = {
  pre: AssessmentResult;
  post: AssessmentResult;
  modules: readonly AssessmentModuleTitle[];
  headingLevel?: "h2" | "h3";
};

function changeText(before: number, after: number): string {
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

function scoreByModule(scores: readonly ModuleScore[]): Map<string, ModuleScore> {
  return new Map(scores.map((score) => [score.moduleId, score]));
}

function formatScore(score: ModuleScore | undefined): string {
  if (!score) {
    return "Not scored";
  }

  return `${score.correctCount} of ${score.questionCount}`;
}

function barWidth(score: ModuleScore | undefined): number {
  if (!score || score.questionCount <= 0) {
    return 0;
  }

  return Math.min(100, Math.max(0, Math.round((score.correctCount / score.questionCount) * 100)));
}

function moduleIds(
  modules: readonly AssessmentModuleTitle[],
  pre: readonly ModuleScore[],
  post: readonly ModuleScore[],
): string[] {
  const ids: string[] = [];
  const seen = new Set<string>();

  for (const item of modules) {
    if (!seen.has(item.id)) {
      seen.add(item.id);
      ids.push(item.id);
    }
  }

  for (const score of [...pre, ...post]) {
    if (!seen.has(score.moduleId)) {
      seen.add(score.moduleId);
      ids.push(score.moduleId);
    }
  }

  return ids;
}

export function AssessmentComparison({
  pre,
  post,
  modules,
  headingLevel = "h2",
}: AssessmentComparisonProps) {
  const headingId = useId();
  const Heading = headingLevel;
  const Subheading = headingLevel === "h2" ? "h3" : "h4";
  const titles = new Map(modules.map((item) => [item.id, item.title]));
  const preScores = scoreByModule(pre.byModule);
  const postScores = scoreByModule(post.byModule);
  const rows = moduleIds(modules, pre.byModule, post.byModule).filter(
    (id) => preScores.has(id) || postScores.has(id),
  );
  const change = post.percentage - pre.percentage;
  const ChangeIcon = change > 0 ? TrendingUp : change < 0 ? TrendingDown : Minus;

  return (
    <section aria-labelledby={headingId} className="flex flex-col gap-4">
      <div>
        <Heading id={headingId} className="font-heading text-xl font-semibold tracking-tight">
          Pre and post comparison
        </Heading>
        <div
          className={cn(
            "mt-3 flex items-start gap-3 rounded-2xl px-4 py-3",
            change > 0 && "bg-success-50 text-success-800",
            change < 0 && "bg-warning-50 text-warning-800",
            change === 0 && "bg-muted text-foreground",
          )}
        >
          <ChangeIcon className="mt-0.5 size-5 shrink-0" aria-hidden="true" />
          <p className="text-base leading-7">{changeText(pre.percentage, post.percentage)}</p>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <ScoreSummary label="Pre-assessment" result={pre} tone="pre" />
        <ScoreSummary label="Post-assessment" result={post} tone="post" />
      </div>

      <div className="rounded-2xl border border-border bg-card p-4 shadow-sm sm:p-5">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <Subheading className="font-heading text-base font-semibold">By module</Subheading>
          <ul className="flex list-none gap-4 text-xs font-medium text-muted-foreground" aria-hidden="true">
            <li className="flex items-center gap-1.5">
              <span className="size-2.5 rounded-full bg-primary" />
              Pre-assessment
            </li>
            <li className="flex items-center gap-1.5">
              <span className="size-2.5 rounded-full bg-lasu-gold-700" />
              Post-assessment
            </li>
          </ul>
        </div>
        <ul className="mt-4 flex list-none flex-col gap-5">
          {rows.map((id) => (
            <li key={id}>
              <p className="font-medium">{titles.get(id) ?? id}</p>
              <div className="mt-2 flex flex-col gap-2">
                <ScoreBar label="Pre-assessment" score={preScores.get(id)} tone="pre" />
                <ScoreBar label="Post-assessment" score={postScores.get(id)} tone="post" />
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

function ScoreSummary({
  label,
  result,
  tone,
}: {
  label: string;
  result: AssessmentResult;
  tone: "pre" | "post";
}) {
  return (
    <div
      className={cn(
        "rounded-2xl border bg-card p-4 shadow-sm sm:p-5",
        tone === "post" ? "border-lasu-gold" : "border-border",
      )}
    >
      <p className="text-sm font-medium text-muted-foreground">{label}</p>
      <p className="mt-2 font-heading text-4xl font-semibold tracking-tight tabular-nums">
        {result.percentage}%
      </p>
      <p className="mt-1 text-sm text-muted-foreground">
        {result.correctCount} of {result.questionCount} correct
      </p>
      <div aria-hidden="true" className="mt-4 h-2.5 overflow-hidden rounded-full bg-muted">
        <div
          className={cn(
            "h-full rounded-full motion-safe:transition-[width]",
            tone === "post" ? "bg-lasu-gold-700" : "bg-primary",
          )}
          style={{ width: `${result.percentage}%` }}
        />
      </div>
    </div>
  );
}

function ScoreBar({
  label,
  score,
  tone,
}: {
  label: string;
  score: ModuleScore | undefined;
  tone: "pre" | "post";
}) {
  return (
    <div>
      <div className="flex items-baseline justify-between gap-3 text-sm">
        <span className="text-muted-foreground">{label}</span>
        <span className="font-medium tabular-nums">{formatScore(score)}</span>
      </div>
      <div aria-hidden="true" className="mt-1.5 h-2.5 overflow-hidden rounded-full bg-muted">
        <div
          className={cn(
            "h-full rounded-full motion-safe:transition-[width]",
            tone === "post" ? "bg-lasu-gold-700" : "bg-primary",
          )}
          style={{ width: `${barWidth(score)}%` }}
        />
      </div>
    </div>
  );
}

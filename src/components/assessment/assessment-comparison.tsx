"use client";

import { useId } from "react";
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

  return (
    <section aria-labelledby={headingId} className="flex flex-col gap-4">
      <div>
        <Heading id={headingId} className="text-xl font-semibold tracking-tight">
          Pre and post comparison
        </Heading>
        <p className="mt-2 text-base leading-7">{changeText(pre.percentage, post.percentage)}</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <ScoreSummary label="Pre-assessment" result={pre} />
        <ScoreSummary label="Post-assessment" result={post} />
      </div>

      <div>
        <Subheading className="text-base font-semibold">By module</Subheading>
        <ul className="mt-3 flex list-none flex-col gap-3">
          {rows.map((id) => (
            <li key={id} className="rounded-xl border border-border bg-card p-4">
              <p className="font-medium">{titles.get(id) ?? id}</p>
              <p className="mt-2 text-sm leading-6">
                <span className="text-muted-foreground">Pre-assessment: </span>
                <span className="font-medium tabular-nums">{formatScore(preScores.get(id))}</span>
              </p>
              <p className="text-sm leading-6">
                <span className="text-muted-foreground">Post-assessment: </span>
                <span className="font-medium tabular-nums">{formatScore(postScores.get(id))}</span>
              </p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

function ScoreSummary({ label, result }: { label: string; result: AssessmentResult }) {
  return (
    <div className="rounded-xl border border-border bg-card p-4">
      <p className="text-sm text-muted-foreground">{label}</p>
      <p className="mt-1 text-2xl font-semibold tabular-nums tracking-tight">{result.percentage}%</p>
      <p className="mt-1 text-sm text-muted-foreground">
        {result.correctCount} of {result.questionCount} correct
      </p>
    </div>
  );
}

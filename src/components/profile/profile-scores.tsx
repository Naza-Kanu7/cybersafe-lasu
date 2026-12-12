"use client";

import Link from "next/link";
import { ClipboardCheck } from "lucide-react";
import { motion, useReducedMotion } from "framer-motion";
import { authCopy } from "@/data/auth";
import { EmptyState } from "@/components/layout/empty-state";
import { SectionHeading } from "@/components/layout/section-heading";
import type { ProfileScoreSection, ProfileScoreView } from "@/lib/profile-view";
import { cn } from "@/lib/utils";

type ProfileScoresProps = {
  scores: ProfileScoreSection;
  hideAssessments?: boolean;
};

export function ProfileScores({ scores, hideAssessments = false }: ProfileScoresProps) {
  return (
    <section aria-labelledby="profile-scores-heading">
      <SectionHeading
        id="profile-scores-heading"
        title={authCopy.scoresTitle}
        description={authCopy.scoresIntro}
      />
      {hideAssessments ? null : <ScoreList scores={scores.assessments} className="sm:grid-cols-2" />}
      {scores.comparison ? (
        <p className="mt-4 rounded-xl border border-lasu-blue-100 bg-lasu-blue-50 px-4 py-3 text-sm leading-6">
          {scores.comparison}
        </p>
      ) : null}
      <h3 className="mt-8 font-heading text-lg font-semibold tracking-tight">{authCopy.quizzesTitle}</h3>
      {scores.quizzes.length === 0 ? (
        <EmptyState
          className="mt-3"
          icon={<ClipboardCheck className="size-5" aria-hidden="true" />}
          title="No quiz scores yet"
          description={authCopy.noModules}
        />
      ) : (
        <ScoreList scores={scores.quizzes} className="sm:grid-cols-2" />
      )}
    </section>
  );
}

function ScoreList({ scores, className }: { scores: readonly ProfileScoreView[]; className?: string }) {
  return (
    <ul className={cn("mt-4 grid list-none gap-4", className)}>
      {scores.map((score) => (
        <li key={score.id} className="h-full">
          <ScoreCard score={score} />
        </li>
      ))}
    </ul>
  );
}

function ScoreCard({ score }: { score: ProfileScoreView }) {
  const reduce = useReducedMotion() === true;

  return (
    <motion.div whileHover={reduce ? undefined : { y: -2 }} transition={{ duration: 0.2 }} className="h-full">
      <Link
        href={score.href}
        className="flex h-full flex-col gap-3 rounded-2xl border border-border bg-card p-5 shadow-sm outline-none transition-shadow hover:border-primary/30 hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
      >
        <span className="text-sm text-muted-foreground">{score.label}</span>
        {score.percentage === null ? (
          <span className="font-heading text-lg font-semibold tracking-tight">{score.detail}</span>
        ) : (
          <span>
            <span className="block font-heading text-3xl font-semibold tracking-tight tabular-nums">
              {score.percentage}%
            </span>
            <span className="mt-2 block h-1.5 overflow-hidden rounded-full bg-neutral-200" aria-hidden="true">
              <span
                className="block h-full rounded-full bg-primary"
                style={{ width: `${Math.min(100, Math.max(0, score.percentage))}%` }}
              />
            </span>
            <span className="mt-2 block text-sm text-muted-foreground">{score.detail}</span>
          </span>
        )}
        <span className="mt-auto text-sm font-medium text-primary">{score.actionLabel}</span>
      </Link>
    </motion.div>
  );
}

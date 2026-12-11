"use client";

import Link from "next/link";
import { authCopy } from "@/data/auth";
import type { ProfileScoreSection, ProfileScoreView } from "@/lib/profile-view";
import { cn } from "@/lib/utils";

type ProfileScoresProps = {
  scores: ProfileScoreSection;
};

const cardClass =
  "flex h-full flex-col gap-3 rounded-xl border border-border bg-card p-5 outline-none transition-colors hover:border-primary/40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";

export function ProfileScores({ scores }: ProfileScoresProps) {
  return (
    <section aria-labelledby="profile-scores-heading">
      <h2 id="profile-scores-heading" className="text-xl font-semibold tracking-tight">
        {authCopy.scoresTitle}
      </h2>
      <p className="mt-2 max-w-2xl text-base leading-7 text-muted-foreground">{authCopy.scoresIntro}</p>
      <ScoreList scores={scores.assessments} className="sm:grid-cols-2" />
      {scores.comparison ? <p className="mt-4 text-base leading-7">{scores.comparison}</p> : null}
      <h3 className="mt-8 text-lg font-semibold tracking-tight">{authCopy.quizzesTitle}</h3>
      {scores.quizzes.length === 0 ? (
        <p className="mt-3 text-base text-muted-foreground">{authCopy.noModules}</p>
      ) : (
        <ScoreList scores={scores.quizzes} className="sm:grid-cols-2 lg:grid-cols-3" />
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
  return (
    <Link href={score.href} className={cardClass}>
      <span className="text-sm text-muted-foreground">{score.label}</span>
      {score.percentage === null ? (
        <span className="text-lg font-semibold tracking-tight">{score.detail}</span>
      ) : (
        <span>
          <span className="block text-3xl font-semibold tabular-nums tracking-tight">{score.percentage}%</span>
          <span className="mt-1 block text-sm text-muted-foreground">{score.detail}</span>
        </span>
      )}
      <span className="mt-auto text-sm font-medium text-primary">{score.actionLabel}</span>
    </Link>
  );
}

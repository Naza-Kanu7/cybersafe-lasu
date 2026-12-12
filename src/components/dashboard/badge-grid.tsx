"use client";

import { Award, Lock } from "lucide-react";
import { motion } from "framer-motion";
import { authCopy } from "@/data/auth";
import { EmptyState } from "@/components/layout/empty-state";
import { SectionHeading } from "@/components/layout/section-heading";
import type { BadgeView } from "@/lib/badge-view";
import { cn } from "@/lib/utils";

type BadgeGridProps = {
  badges: readonly BadgeView[];
};

export function BadgeGrid({ badges }: BadgeGridProps) {
  const earned = badges.filter((badge) => badge.earned).length;

  return (
    <section aria-labelledby="badges-heading">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <SectionHeading
          id="badges-heading"
          title="Badges"
          description={authCopy.badgesIntro}
        />
        {badges.length > 0 ? (
          <p className="rounded-full bg-lasu-gold-100 px-3 py-1 text-sm font-semibold text-lasu-gold-800">
            {earned} of {badges.length} earned
          </p>
        ) : null}
      </div>
      {badges.length === 0 ? (
        <EmptyState
          className="mt-4"
          icon={<Award className="size-5" aria-hidden="true" />}
          title="No badges yet"
          description={authCopy.badgesIntro}
        />
      ) : (
        <ul className="mt-5 grid list-none grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-2">
          {badges.map((badge) => (
            <li key={badge.id} className="h-full">
              <BadgeTile badge={badge} />
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

function BadgeTile({ badge }: { badge: BadgeView }) {
  return (
    <motion.article
      whileHover={badge.earned ? { y: -2 } : undefined}
      transition={{ duration: 0.2 }}
      className={cn(
        "flex h-full flex-col gap-3 rounded-2xl border p-4",
        badge.earned
          ? "border-lasu-gold bg-gradient-to-b from-lasu-gold-50 to-card shadow-[0_0_28px_-8px_var(--lasu-gold)]"
          : "border-border bg-neutral-100 text-muted-foreground",
      )}
    >
      <span
        className={cn(
          "flex size-11 items-center justify-center rounded-full",
          badge.earned
            ? "bg-lasu-gold-100 text-lasu-gold-800"
            : "bg-neutral-200 text-neutral-600",
        )}
      >
        {badge.earned ? (
          <Award className="size-5" aria-hidden="true" />
        ) : (
          <Lock className="size-5" aria-hidden="true" />
        )}
      </span>
      <div className="min-w-0">
        <h3
          className={cn(
            "text-base font-semibold tracking-tight",
            badge.earned ? "text-foreground" : "text-muted-foreground",
          )}
        >
          {badge.title}
        </h3>
        <p className="mt-1 line-clamp-3 text-sm leading-6 text-muted-foreground">{badge.description}</p>
      </div>
      <p className={cn("mt-auto text-xs font-semibold", badge.earned ? "text-lasu-gold-800" : "text-muted-foreground")}>
        {badge.earned ? authCopy.badgeEarned : authCopy.badgeNotEarned}
        {badge.earned && badge.earnedAt ? <EarnedDate value={badge.earnedAt} /> : null}
      </p>
    </motion.article>
  );
}

function EarnedDate({ value }: { value: string }) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return null;
  }

  const label = new Intl.DateTimeFormat(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);

  return (
    <time dateTime={value} suppressHydrationWarning className="mt-1 block font-normal text-muted-foreground">
      {label}
    </time>
  );
}

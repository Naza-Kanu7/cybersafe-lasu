import { Award } from "lucide-react";
import type { BadgeView } from "@/lib/badge-view";
import { cn } from "@/lib/utils";

type BadgeGridProps = {
  badges: readonly BadgeView[];
};

export function BadgeGrid({ badges }: BadgeGridProps) {
  return (
    <section aria-labelledby="badges-heading">
      <h2 id="badges-heading" className="text-xl font-semibold tracking-tight">
        Badges
      </h2>
      <p className="mt-2 max-w-2xl text-base leading-7 text-muted-foreground">
        Saved when you finish a lesson, master a module, score 100% on a practice quiz, or keep a learning streak.
      </p>
      <ul className="mt-4 grid list-none gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {badges.map((badge) => (
          <li key={badge.id} className="h-full">
            <article
              className={cn(
                "flex h-full flex-col gap-2 rounded-xl border bg-card p-4",
                badge.earned ? "border-lasu-gold" : "border-border",
              )}
            >
              <p
                className={cn(
                  "text-sm font-semibold",
                  badge.earned ? "text-primary" : "text-muted-foreground",
                )}
              >
                {badge.earned ? "Earned" : "Not earned"}
                {badge.earned && badge.earnedAt ? <EarnedDate value={badge.earnedAt} /> : null}
              </p>
              <h3 className="flex items-center gap-2 text-lg font-semibold tracking-tight">
                {badge.earned ? <Award className="size-5 shrink-0 text-primary" aria-hidden="true" /> : null}
                {badge.title}
              </h3>
              <p className="text-sm leading-6 text-muted-foreground">{badge.description}</p>
            </article>
          </li>
        ))}
      </ul>
    </section>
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
    <time dateTime={value} suppressHydrationWarning className="font-normal text-muted-foreground">
      {" "}
      {label}
    </time>
  );
}

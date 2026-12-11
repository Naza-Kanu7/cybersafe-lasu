import { Award } from "lucide-react";
import { authCopy } from "@/data/auth";
import { formatProfileWhen, type ProfileBadgeView } from "@/lib/profile-view";
import { cn } from "@/lib/utils";

type ProfileBadgesProps = {
  badges: readonly ProfileBadgeView[];
  unavailable: boolean;
};

export function ProfileBadges({ badges, unavailable }: ProfileBadgesProps) {
  return (
    <section aria-labelledby="profile-badges-heading">
      <h2 id="profile-badges-heading" className="text-xl font-semibold tracking-tight">
        {authCopy.badgesTitle}
      </h2>
      <p className="mt-2 max-w-2xl text-base leading-7 text-muted-foreground">{authCopy.badgesIntro}</p>
      {unavailable ? (
        <p className="mt-4 text-base text-muted-foreground">Badges could not be loaded on this device.</p>
      ) : (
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
                  {badge.earned ? authCopy.badgeEarned : authCopy.badgeNotEarned}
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
      )}
    </section>
  );
}

function EarnedDate({ value }: { value: string }) {
  const label = formatProfileWhen(value);
  if (!label) {
    return null;
  }

  return (
    <time dateTime={value} suppressHydrationWarning className="font-normal text-muted-foreground">
      {" "}
      {label}
    </time>
  );
}

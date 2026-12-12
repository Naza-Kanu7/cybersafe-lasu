import Link from "next/link";
import {
  BookOpen,
  ClipboardCheck,
  GraduationCap,
  MessagesSquare,
  ShieldCheck,
  Trophy,
  type LucideIcon,
} from "lucide-react";
import { EmptyState } from "@/components/layout/empty-state";
import { SectionHeading } from "@/components/layout/section-heading";
import type { ActivityItem } from "@/lib/dashboard";
import { cn } from "@/lib/utils";

const linkClass =
  "flex min-h-11 flex-1 flex-col gap-1 rounded-xl border border-border bg-card px-4 py-3 outline-none transition-colors hover:border-primary/40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring sm:flex-row sm:items-center sm:justify-between";

export function ActivityTimeline({ items }: { items: readonly ActivityItem[] }) {
  return (
    <section aria-labelledby="activity-heading">
      <SectionHeading id="activity-heading" title="Recent activity" />
      {items.length === 0 ? (
        <EmptyState
          className="mt-4"
          icon={<BookOpen className="size-5" aria-hidden="true" />}
          title="No activity yet"
          description="Lessons, quizzes, scenarios, and assessments you finish will show up here."
        />
      ) : (
        <ol className="relative mt-5 ml-3 list-none border-l border-border">
          {items.map((item) => {
            const when = item.at ? formatActivityTime(item.at) : null;
            const Icon = activityIcon(item.id);
            return (
              <li key={item.id} className="relative pb-4 pl-6 last:pb-0">
                <span
                  className={cn(
                    "absolute top-4 left-0 size-2.5 -translate-x-1/2 rounded-full ring-4 ring-card",
                    activityDot(item.id),
                  )}
                  aria-hidden="true"
                />
                <Link href={item.href} className={linkClass}>
                  <span className="flex min-w-0 items-start gap-3">
                    <Icon className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
                    <span className="font-medium">{item.title}</span>
                  </span>
                  {item.at && when ? (
                    <time
                      dateTime={item.at}
                      suppressHydrationWarning
                      className="shrink-0 text-sm text-muted-foreground"
                    >
                      {when}
                    </time>
                  ) : (
                    <span className="shrink-0 text-sm text-muted-foreground">Completed</span>
                  )}
                </Link>
              </li>
            );
          })}
        </ol>
      )}
    </section>
  );
}

function activityIcon(id: string): LucideIcon {
  if (id.startsWith("lesson-")) {
    return BookOpen;
  }
  if (id.startsWith("quiz-")) {
    return ClipboardCheck;
  }
  if (id.startsWith("scenario-")) {
    return MessagesSquare;
  }
  if (id.startsWith("module-")) {
    return Trophy;
  }
  if (id.startsWith("assessment-")) {
    return GraduationCap;
  }
  if (id === "consent") {
    return ShieldCheck;
  }
  return BookOpen;
}

function activityDot(id: string): string {
  if (id.startsWith("quiz-")) {
    return "bg-info-600";
  }
  if (id.startsWith("scenario-")) {
    return "bg-warning-600";
  }
  if (id.startsWith("module-")) {
    return "bg-lasu-gold-600";
  }
  if (id.startsWith("assessment-")) {
    return "bg-success-600";
  }
  return "bg-primary";
}

function formatActivityTime(value: string): string | null {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return null;
  }

  return new Intl.DateTimeFormat(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

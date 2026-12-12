import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

type PageHeaderProps = {
  kicker?: string;
  title: string;
  description?: string;
  actions?: ReactNode;
  className?: string;
};

export function PageHeader({ kicker, title, description, actions, className }: PageHeaderProps) {
  return (
    <header
      className={cn(
        "flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between",
        className,
      )}
    >
      <div className="max-w-2xl">
        {kicker ? (
          <p className="text-sm font-semibold tracking-wide text-primary">{kicker}</p>
        ) : null}
        <h1
          className={cn(
            "text-3xl font-semibold text-balance sm:text-4xl",
            kicker ? "mt-2" : undefined,
          )}
        >
          {title}
        </h1>
        <div className="mt-3 h-1 w-12 rounded-full bg-lasu-gold" aria-hidden="true" />
        {description ? (
          <p className="mt-3 text-base leading-7 text-muted-foreground">{description}</p>
        ) : null}
      </div>
      {actions ? <div className="flex shrink-0 flex-wrap gap-2">{actions}</div> : null}
    </header>
  );
}

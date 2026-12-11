"use client";

import Link from "next/link";
import { ModuleIconBadge } from "@/components/module-icon";
import { ProgressBar } from "@/components/learning/progress-bar";
import { useLearningProgress } from "@/hooks/use-learning-progress";
import { modulePath } from "@/lib/learning-paths";
import { moduleStatus, moduleStepProgress } from "@/lib/module-progress";
import type { ModuleCardData } from "@/lib/module-view";
import { cn } from "@/lib/utils";

type ModuleCatalogueProps = {
  modules: readonly ModuleCardData[];
};

export function ModuleCatalogue({ modules }: ModuleCatalogueProps) {
  const { ready, loadError, overall } = useLearningProgress();

  if (modules.length === 0) {
    return <p className="text-muted-foreground">No modules are available yet.</p>;
  }

  return (
    <div>
      {loadError ? (
        <p role="alert" className="mb-4 text-sm text-destructive">
          {loadError}
        </p>
      ) : null}
      <ul className="grid list-none gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {modules.map((module) => {
          const steps = moduleStepProgress(
            ready ? moduleStatus(overall, module.id) : undefined,
            module.lessonCount,
          );

          return (
            <li key={module.id} className="h-full">
              <Link
                href={modulePath(module.id)}
                className={cn(
                  "flex h-full flex-col gap-4 rounded-xl border bg-card p-5 outline-none transition-colors hover:border-primary/40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
                  module.kind === "mini" ? "border-lasu-gold" : "border-border",
                )}
              >
                <div className="flex items-center justify-between gap-3">
                  <ModuleIconBadge icon={module.icon} />
                  <span
                    className={cn(
                      "rounded-full px-2.5 py-1 text-xs font-semibold",
                      module.kind === "mini"
                        ? "bg-secondary text-secondary-foreground"
                        : "bg-muted text-muted-foreground",
                    )}
                  >
                    {module.label}
                  </span>
                </div>
                <h2 className="text-lg font-semibold tracking-tight">{module.title}</h2>
                <p className="text-sm leading-6 text-muted-foreground">{module.description}</p>
                <ProgressBar
                  className="mt-auto"
                  value={ready ? steps.percentage : 0}
                  label="Progress"
                  valueText={
                    ready ? `${steps.completed} of ${steps.total} steps` : "Loading"
                  }
                />
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

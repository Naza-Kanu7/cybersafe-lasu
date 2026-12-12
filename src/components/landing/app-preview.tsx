import { Check } from "lucide-react";
import { ModuleIconBadge } from "@/components/module-icon";
import { heroPreview } from "@/data/landing";

/** Static picture of a lesson. Hidden from assistive tech. */
export function AppPreview() {
  return (
    <div aria-hidden="true" className="relative mx-auto w-full max-w-md lg:mx-0 lg:max-w-none">
      <div className="absolute -inset-x-2 top-8 -bottom-3 -z-10 rounded-3xl bg-lasu-blue-100/80" />
      <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-xl">
        <div className="flex items-center justify-between gap-3 border-b border-border px-4 py-3">
          <div className="flex min-w-0 items-center gap-3">
            <ModuleIconBadge icon="mail" />
            <div className="min-w-0">
              <p className="text-xs font-semibold tracking-wide text-primary">
                {heroPreview.moduleLabel}
              </p>
              <p className="truncate font-heading text-base font-semibold">
                {heroPreview.moduleTitle}
              </p>
            </div>
          </div>
          <span className="rounded-full bg-lasu-gold-100 px-2.5 py-1 text-xs font-semibold text-lasu-gold-800">
            {heroPreview.lessonMeta}
          </span>
        </div>
        <div className="space-y-4 p-4 sm:p-5">
          <div>
            <p className="font-heading text-lg font-semibold tracking-tight">
              {heroPreview.lessonTitle}
            </p>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">{heroPreview.body}</p>
          </div>
          <ul className="space-y-2">
            {heroPreview.points.map((point) => (
              <li key={point} className="flex items-start gap-2 text-sm leading-6">
                <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-lasu-blue-50 text-primary">
                  <Check className="size-3" />
                </span>
                {point}
              </li>
            ))}
          </ul>
          <div>
            <div className="flex items-center justify-between gap-3 text-xs font-medium text-muted-foreground">
              <span>{heroPreview.progressLabel}</span>
              <span>{heroPreview.progressValue}</span>
            </div>
            <div className="mt-2 h-2 overflow-hidden rounded-full bg-muted">
              <div className="h-full w-1/3 rounded-full bg-primary" />
            </div>
          </div>
          <div className="flex items-center justify-end">
            <span className="inline-flex h-11 items-center rounded-xl bg-primary px-4 text-sm font-medium text-primary-foreground shadow-xs">
              {heroPreview.action}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

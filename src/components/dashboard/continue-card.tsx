"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { motion } from "framer-motion";
import { ModuleIconBadge } from "@/components/module-icon";
import { buttonVariants } from "@/components/ui/button";
import { RingProgress } from "@/components/learning/ring-progress";
import type { DashboardView } from "@/lib/dashboard";
import { moduleAccents } from "@/lib/module-accent";
import { cn } from "@/lib/utils";

const actionClass = cn(buttonVariants({ size: "lg" }), "h-11 w-fit px-5");

export function ContinueCard({ view }: { view: DashboardView }) {
  const resume = view.resume;
  const courseModule = resume
    ? view.modules.find((item) => item.id === resume.moduleId)
    : undefined;
  const accent = courseModule ? moduleAccents[courseModule.icon] : null;

  return (
    <section aria-labelledby="resume-heading">
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.25 }}
        className="relative overflow-hidden rounded-2xl border border-primary/15 bg-card shadow-lg"
      >
        <div
          className="h-1.5 bg-gradient-to-r from-primary via-lasu-blue-500 to-lasu-gold"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute inset-0 bg-gradient-to-br from-lasu-blue-50 via-card to-lasu-gold-50"
          aria-hidden="true"
        />
        <div className="relative grid gap-6 p-6 sm:p-8 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-center">
          <div className="max-w-2xl">
            <p className="text-sm font-semibold text-primary">Your next step</p>
            <h2 id="resume-heading" className="mt-2 text-2xl font-semibold tracking-tight text-balance sm:text-3xl">
              Continue where you left off
            </h2>
            <p className="mt-3 text-lg font-semibold tracking-tight">
              {resume ? resume.activityTitle : view.nextStep.title}
            </p>
            <p className="mt-2 text-base leading-7 text-muted-foreground">
              {resume
                ? `${resume.moduleLabel} · ${resume.moduleTitle}. ${resume.detail}.`
                : view.nextStep.body}
            </p>
            {resume ? null : (
              <p className="mt-2 text-sm leading-6 text-muted-foreground">{resumeEmpty(view)}</p>
            )}
            <Link href={resume ? resume.href : view.nextStep.href} className={cn(actionClass, "mt-5")}>
              {resume ? "Continue" : view.nextStep.actionLabel}
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          </div>
          {resume && courseModule && accent ? (
            <div className="flex items-center gap-4">
              <ModuleIconBadge icon={courseModule.icon} className={cn("size-12 rounded-2xl", accent.icon)} />
              <RingProgress
                value={courseModule.percentage}
                label={`${courseModule.title} progress`}
                valueText={`${courseModule.completedSteps} of ${courseModule.totalSteps} steps`}
                size={88}
                toneClassName={accent.ring}
              />
            </div>
          ) : null}
        </div>
      </motion.div>
    </section>
  );
}

function resumeEmpty(view: DashboardView): string {
  if (view.moduleCount > 0 && view.completedModuleCount >= view.moduleCount) {
    return "Every module is complete.";
  }

  return "You have not started a module yet.";
}

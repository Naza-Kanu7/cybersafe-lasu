"use client";

import { motion } from "framer-motion";
import type { ModuleSummary } from "@/types/module";
import { cn } from "@/lib/utils";
import { ModuleIconBadge } from "@/components/module-icon";

type ModuleCardProps = {
  module: ModuleSummary;
};

export function ModuleCard({ module }: ModuleCardProps) {
  return (
    <motion.article
      whileHover={{ y: -3 }}
      transition={{ duration: 0.2 }}
      className={cn(
        "flex h-full flex-col gap-3 rounded-2xl border bg-card p-5 shadow-sm transition-shadow hover:shadow-md",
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
      <h3 className="text-lg font-semibold tracking-tight">{module.title}</h3>
      <p className="text-sm leading-6 text-muted-foreground">{module.description}</p>
    </motion.article>
  );
}

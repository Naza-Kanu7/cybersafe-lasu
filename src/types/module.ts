import type { Lesson } from "@/types/lesson";

export type ModuleIcon = "mail" | "key" | "shield" | "lock" | "bot";

export type ModuleKind = "core" | "mini";

/** Short catalogue entry used before a module's lessons are loaded. */
export type ModuleSummary = {
  id: string;
  title: string;
  description: string;
  kind: ModuleKind;
  label: string;
  icon: ModuleIcon;
};

/** Course module and its lessons. Scenarios are loaded separately. */
export type Module = ModuleSummary & {
  /** Position in the course, starting at 1. */
  order: number;
  lessons: readonly Lesson[];
};

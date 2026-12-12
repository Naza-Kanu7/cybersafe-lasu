import type { ModuleIcon } from "@/types/module";

export type ModuleAccent = {
  bar: string;
  icon: string;
  wash: string;
  ring: string;
};

/** Theme-token accents so each module keeps a stable colour without new hex values. */
export const moduleAccents: Record<ModuleIcon, ModuleAccent> = {
  mail: {
    bar: "bg-warning-600",
    icon: "bg-warning-100 text-warning-800",
    wash: "from-warning-50",
    ring: "text-warning-700",
  },
  key: {
    bar: "bg-primary",
    icon: "bg-lasu-blue-50 text-primary",
    wash: "from-lasu-blue-50",
    ring: "text-primary",
  },
  shield: {
    bar: "bg-success-600",
    icon: "bg-success-100 text-success-800",
    wash: "from-success-50",
    ring: "text-success-700",
  },
  lock: {
    bar: "bg-lasu-gold-600",
    icon: "bg-lasu-gold-100 text-lasu-gold-800",
    wash: "from-lasu-gold-50",
    ring: "text-lasu-gold-800",
  },
  bot: {
    bar: "bg-info-600",
    icon: "bg-info-100 text-info-800",
    wash: "from-info-50",
    ring: "text-info-700",
  },
};

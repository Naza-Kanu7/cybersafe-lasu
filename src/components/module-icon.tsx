import {
  Bot,
  KeyRound,
  LockKeyhole,
  MailExclamationPoint,
  ShieldCheck,
  type LucideIcon,
} from "lucide-react";
import type { ModuleIcon } from "@/types/module";
import { cn } from "@/lib/utils";

const moduleIcons: Record<ModuleIcon, LucideIcon> = {
  mail: MailExclamationPoint,
  key: KeyRound,
  shield: ShieldCheck,
  lock: LockKeyhole,
  bot: Bot,
};

type ModuleIconBadgeProps = {
  icon: ModuleIcon;
  className?: string;
};

export function ModuleIconBadge({ icon, className }: ModuleIconBadgeProps) {
  const Icon = moduleIcons[icon];

  return (
    <span
      className={cn(
        "flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary",
        className,
      )}
    >
      <Icon className="size-5" aria-hidden="true" />
    </span>
  );
}

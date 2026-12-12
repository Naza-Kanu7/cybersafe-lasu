import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

export type LearningStatus = "not-started" | "in-progress" | "complete";

type StatusChipProps = {
  status: LearningStatus;
  label: string;
};

export function StatusChip({ status, label }: StatusChipProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold",
        status === "complete" && "bg-success-100 text-success-800",
        status === "in-progress" && "bg-lasu-blue-50 text-primary",
        status === "not-started" && "bg-muted text-muted-foreground",
      )}
    >
      {status === "complete" ? <Check className="size-3.5" aria-hidden="true" /> : null}
      {label}
    </span>
  );
}

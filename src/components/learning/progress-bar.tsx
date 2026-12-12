import { useId } from "react";
import { cn } from "@/lib/utils";

type ProgressBarProps = {
  /** Whole-number percentage from 0 to 100. Values outside that range are clamped. */
  value: number;
  /** Visible name for the bar. Also used as the accessible name. */
  label: string;
  /** Spoken value, for example "2 of 5 steps". Falls back to the percentage. */
  valueText?: string;
  /** Taller track for a quiz that stays on screen while answering. */
  prominent?: boolean;
  className?: string;
};

function clampPercentage(value: number): number {
  if (!Number.isFinite(value)) {
    return 0;
  }

  return Math.min(100, Math.max(0, Math.round(value)));
}

export function ProgressBar({ value, label, valueText, prominent = false, className }: ProgressBarProps) {
  const labelId = useId();
  const percentage = clampPercentage(value);
  const spoken = valueText ?? `${percentage} percent`;

  return (
    <div className={cn("grid gap-1.5", className)}>
      <div className="flex items-baseline justify-between gap-3 text-sm">
        <span id={labelId} className="text-muted-foreground">
          {label}
        </span>
        <span className="font-medium tabular-nums text-foreground">{spoken}</span>
      </div>
      <div
        role="progressbar"
        aria-labelledby={labelId}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={percentage}
        aria-valuetext={spoken}
        className={cn("overflow-hidden rounded-full bg-muted", prominent ? "h-3" : "h-2")}
      >
        <div
          className="h-full rounded-full bg-primary motion-safe:transition-[width]"
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  );
}

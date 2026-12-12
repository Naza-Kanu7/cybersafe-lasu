import { useId } from "react";
import { cn } from "@/lib/utils";

type RingProgressProps = {
  /** Whole-number percentage from 0 to 100. Values outside that range are clamped. */
  value: number;
  /** Accessible name for the ring. */
  label: string;
  /** Spoken value, for example "2 of 5 steps". Falls back to the percentage. */
  valueText?: string;
  size?: number;
  /** Stroke width in the same units as `size`. */
  stroke?: number;
  /** Sets the stroke colour through currentColor, for example "text-primary". */
  toneClassName?: string;
  className?: string;
};

function clampPercentage(value: number): number {
  if (!Number.isFinite(value)) {
    return 0;
  }

  return Math.min(100, Math.max(0, Math.round(value)));
}

export function RingProgress({
  value,
  label,
  valueText,
  size = 72,
  stroke = 6,
  toneClassName = "text-primary",
  className,
}: RingProgressProps) {
  const labelId = useId();
  const percentage = clampPercentage(value);
  const spoken = valueText ?? `${percentage} percent`;
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (percentage / 100) * circumference;

  return (
    <div
      className={cn("relative inline-flex shrink-0", className)}
      style={{ width: size, height: size }}
    >
      <svg viewBox={`0 0 ${size} ${size}`} className="size-full -rotate-90" aria-hidden="true">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          strokeWidth={stroke}
          className="stroke-neutral-200"
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          className={cn(
            "stroke-current motion-safe:transition-[stroke-dashoffset] motion-safe:duration-500",
            toneClassName,
          )}
        />
      </svg>
      <span
        aria-hidden="true"
        className={cn(
          "absolute inset-0 grid place-items-center font-semibold tabular-nums text-foreground",
          size >= 128 ? "text-3xl" : size >= 88 ? "text-sm" : "text-xs",
        )}
      >
        {percentage}%
      </span>
      <span id={labelId} className="sr-only">
        {label}
      </span>
      <span
        role="progressbar"
        aria-labelledby={labelId}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={percentage}
        aria-valuetext={spoken}
        className="sr-only"
      />
    </div>
  );
}

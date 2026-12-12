import { cn } from "@/lib/utils";

type SkeletonProps = {
  className?: string;
};

/** Placeholder block for a region that is still loading. */
export function Skeleton({ className }: SkeletonProps) {
  return (
    <div
      aria-hidden="true"
      className={cn("animate-pulse rounded-xl bg-muted motion-reduce:animate-none", className)}
    />
  );
}

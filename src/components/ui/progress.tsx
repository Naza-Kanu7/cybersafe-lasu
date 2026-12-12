import { Progress as ProgressPrimitive } from "@base-ui/react/progress"
import { cn } from "@/lib/utils"

function Progress({ className, children, ...props }: ProgressPrimitive.Root.Props) {
  return (
    <ProgressPrimitive.Root
      data-slot="progress"
      className={cn("w-full", className)}
      {...props}
    >
      {children ?? (
        <ProgressPrimitive.Track
          data-slot="progress-track"
          className="h-2 w-full overflow-hidden rounded-full bg-neutral-200 data-[indeterminate]:animate-pulse"
        >
          <ProgressPrimitive.Indicator
            data-slot="progress-indicator"
            className="h-full rounded-full bg-primary transition-[width] duration-300 motion-reduce:transition-none data-[indeterminate]:w-2/5"
          />
        </ProgressPrimitive.Track>
      )}
    </ProgressPrimitive.Root>
  )
}

export { Progress }

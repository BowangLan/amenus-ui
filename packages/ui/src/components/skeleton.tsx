import { cn } from "@amenus/ui/lib/utils"

function Skeleton({
  className,
  variant,
  ...props
}: React.ComponentProps<"div"> & { variant?: "default" | "value" }) {
  return (
    <div
      data-slot="skeleton"
      className={cn(
        "motion-safe:animate-pulse rounded-md bg-muted",
        variant === "value" && "h-3 w-6",
        className,
      )}
      {...props}
    />
  )
}

export { Skeleton }

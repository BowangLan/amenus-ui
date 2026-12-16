import { cva, type VariantProps } from "class-variance-authority"
import type { ComponentProps } from "react"
import { cn } from "@amenus/ui/lib/utils"

const statusBadgeVariants = cva(
  "ui-status-badge inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 in-data-[slot=table-cell]:px-2 in-data-[slot=table-cell]:py-0.5 text-xs font-medium",
  {
    variants: {
      tone: {
        neutral: "bg-muted text-muted-foreground",
        success: "ui-success bg-(--intent-tint) text-(color:--intent-ink)",
        warning: "ui-warning bg-(--intent-tint) text-(color:--intent-ink)",
      },
    },
    defaultVariants: { tone: "neutral" },
  },
)

export type StatusBadgeProps = ComponentProps<"span"> & VariantProps<typeof statusBadgeVariants>

export function StatusBadge({ children, className, tone, ...props }: StatusBadgeProps) {
  return (
    <span
      data-slot="status-badge"
      className={cn(statusBadgeVariants({ tone }), className)}
      {...props}
    >
      <span aria-hidden="true" className="size-1.5 shrink-0 rounded-full bg-current" />
      {children}
    </span>
  )
}

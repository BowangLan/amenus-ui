import { cva, type VariantProps } from "class-variance-authority"
import type { ComponentProps } from "react"
import { twMerge } from "tailwind-merge"

const statusBadgeVariants = cva(
  "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium",
  {
    variants: {
      tone: {
        neutral: "bg-muted text-muted-foreground",
        success: "bg-emerald-100 text-emerald-900 dark:bg-emerald-950 dark:text-emerald-200",
        warning: "bg-amber-100 text-amber-900 dark:bg-amber-950 dark:text-amber-200",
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
      className={twMerge(statusBadgeVariants({ tone }), className)}
      {...props}
    >
      <span aria-hidden="true" className="size-1.5 shrink-0 rounded-full bg-current" />
      {children}
    </span>
  )
}

import type { ComponentProps } from "react"
import type { RecipeVariants } from "@amenus/ui/system/recipes/define"
import { statusBadgeRecipe } from "@amenus/ui/system/recipes/status-badge"

export type StatusBadgeProps = ComponentProps<"span"> & RecipeVariants<typeof statusBadgeRecipe>

export function StatusBadge({
  children,
  className,
  tone = statusBadgeRecipe.defaults.tone,
  ...props
}: StatusBadgeProps) {
  return (
    <span data-slot="status-badge" data-tone={tone ?? undefined} className={className} {...props}>
      <span aria-hidden="true" data-slot="status-badge-dot" />
      {children}
    </span>
  )
}

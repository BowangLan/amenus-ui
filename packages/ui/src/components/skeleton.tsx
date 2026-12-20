import type { RecipeVariants } from "@amenus/ui/system/recipes/define"
import type { skeletonRecipe } from "@amenus/ui/system/recipes/feedback"

function Skeleton({
  className,
  variant,
  ...props
}: React.ComponentProps<"div"> & RecipeVariants<typeof skeletonRecipe>) {
  return (
    <div
      data-slot="skeleton"
      data-variant={variant ?? "default"}
      className={className}
      {...props}
    />
  )
}

export { Skeleton }

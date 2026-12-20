import type { RecipeVariants } from "@amenus/ui/system/recipes/define"
import { emptyRecipe } from "@amenus/ui/system/recipes/empty"

function Empty({ compact, ...props }: React.ComponentProps<"div"> & { compact?: boolean }) {
  return <div data-slot="empty" data-compact={compact} {...props} />
}

function EmptyHeader(props: React.ComponentProps<"div">) {
  return <div data-slot="empty-header" {...props} />
}

function EmptyMedia({
  variant = emptyRecipe.defaults.variant,
  ...props
}: React.ComponentProps<"div"> & RecipeVariants<typeof emptyRecipe>) {
  return <div data-slot="empty-icon" data-variant={variant ?? undefined} {...props} />
}

function EmptyTitle(props: React.ComponentProps<"div">) {
  return <div data-slot="empty-title" {...props} />
}

function EmptyDescription(props: React.ComponentProps<"p">) {
  return <div data-slot="empty-description" {...props} />
}

function EmptyContent(props: React.ComponentProps<"div">) {
  return <div data-slot="empty-content" {...props} />
}

export { Empty, EmptyHeader, EmptyTitle, EmptyDescription, EmptyContent, EmptyMedia }

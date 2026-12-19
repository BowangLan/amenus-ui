import { mergeProps } from "@base-ui/react/merge-props"
import { useRender } from "@base-ui/react/use-render"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "@amenus/ui/lib/utils"
import { surfaceVariants } from "@amenus/ui/system/recipes/hooks"

const badgeVariants = cva("group/badge ui-badge", {
  variants: surfaceVariants,
  defaultVariants: {
    variant: "default",
  },
})

function Badge({
  className,
  intent,
  variant = "default",
  render,
  ...props
}: useRender.ComponentProps<"span"> & VariantProps<typeof badgeVariants>) {
  return useRender({
    defaultTagName: "span",
    props: mergeProps<"span">(
      {
        className: cn(badgeVariants({ variant, intent }), className),
      },
      props,
    ),
    render,
    state: {
      slot: "badge",
      variant,
    },
  })
}

export { Badge, badgeVariants }

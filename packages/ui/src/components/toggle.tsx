import { Toggle as TogglePrimitive } from "@base-ui/react/toggle"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "@amenus/ui/lib/utils"
import { controlLayout, intents } from "@amenus/ui/system/recipes/hooks"

const toggleVariants = cva("group/toggle ui-toggle", {
  variants: {
    ...controlLayout,
    intent: intents,
    variant: {
      default: "",
      outline: "ui-toggle-outline",
      favorite: "ui-toggle-favorite",
      star: "ui-toggle-star",
    },
  },
  defaultVariants: {
    variant: "default",
    size: "default",
  },
})

function Toggle({
  className,
  intent,
  iconOnly,
  variant = "default",
  size = "default",
  ...props
}: TogglePrimitive.Props & VariantProps<typeof toggleVariants>) {
  return (
    <TogglePrimitive
      data-slot="toggle"
      className={cn(toggleVariants({ variant, intent, iconOnly, size, className }))}
      {...props}
    />
  )
}

export { Toggle, toggleVariants }

import { Toggle as TogglePrimitive } from "@base-ui/react/toggle"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "@amenus/ui/lib/utils"
import { controlLayout, intents } from "@amenus/ui/lib/foundation"

const toggleVariants = cva(
  "group/toggle ui-toggle inline-flex items-center justify-center font-medium whitespace-nowrap disabled:pointer-events-none disabled:opacity-50 aria-invalid:border-destructive [&_svg]:pointer-events-none [&_svg]:shrink-0",
  {
    variants: {
      ...controlLayout,
      intent: intents,
      variant: {
        default: "",
        outline: "ui-toggle-outline",
        favorite:
          "text-muted-foreground aria-pressed:text-destructive aria-pressed:[&_svg]:fill-current",
        star: "text-icon aria-pressed:text-(--warning) aria-pressed:[&_svg]:fill-current",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
)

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

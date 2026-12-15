import { Button as ButtonPrimitive } from "@base-ui/react/button"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "@amenus/ui/lib/utils"
import { controlLayout, surfaceVariants } from "@amenus/ui/lib/foundation"

const buttonVariants = cva(
  "group/button ui-button inline-flex shrink-0 items-center justify-center font-medium whitespace-nowrap select-none disabled:pointer-events-none disabled:opacity-50 aria-invalid:border-destructive [&_svg]:pointer-events-none [&_svg]:shrink-0",
  {
    variants: {
      ...surfaceVariants,
      ...controlLayout,
      radiusRole: { action: "ui-radius-action", picker: "ui-radius-picker" },
      size: {
        ...controlLayout.size,
        icon: `ui-control-icon ${controlLayout.size.default}`,
        "icon-xs": "ui-control-icon ui-control-xs",
        "icon-sm": "ui-control-icon ui-control-sm",
        "icon-lg": "ui-control-icon ui-control-lg",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
)

function Button({
  className,
  intent,
  iconOnly,
  radiusRole,
  variant = "default",
  size = "default",
  ...props
}: ButtonPrimitive.Props & VariantProps<typeof buttonVariants>) {
  return (
    <ButtonPrimitive
      data-slot="button"
      className={cn(buttonVariants({ variant, intent, iconOnly, radiusRole, size, className }))}
      {...props}
    />
  )
}

export { Button, buttonVariants }

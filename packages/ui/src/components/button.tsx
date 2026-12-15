import { Button as ButtonPrimitive } from "@base-ui/react/button"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "@amenus/ui/lib/utils"
import {
  controlLayout,
  fieldVariants,
  type FieldSize,
  surfaceVariants,
} from "@amenus/ui/lib/foundation"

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

function InlineButton({ className, ...props }: React.ComponentProps<"button">) {
  return (
    <button
      type="button"
      data-slot="inline-button"
      className={cn(
        "cursor-(--ui-cursor) rounded-sm underline-offset-4 outline-none hover:underline focus-visible:ring-2 focus-visible:ring-ring",
        className,
      )}
      {...props}
    />
  )
}

// A value chosen from a popover occupies the same field as a typed value.
function PickerButton({
  placeholder,
  children,
  className,
  size,
  ...props
}: ButtonPrimitive.Props & { size?: FieldSize; placeholder?: string }) {
  return (
    <ButtonPrimitive
      type="button"
      data-slot="picker-button"
      className={cn(
        fieldVariants({ size, surface: "entry" }),
        "ui-field-text flex w-full min-w-0 items-center gap-(--ui-field-gap) text-start whitespace-nowrap select-none disabled:cursor-not-allowed disabled:bg-input/50 disabled:opacity-50 [&>svg]:size-(--ui-field-icon) [&>svg]:shrink-0 [&>svg]:text-muted-foreground",
        className,
      )}
      {...props}
    >
      {children}
      {placeholder && <span className="text-(color:--ui-placeholder)">{placeholder}</span>}
    </ButtonPrimitive>
  )
}

// Choose the higher-contrast foreground from the swatch itself, independent of its order.
function swatchForeground(hex: string) {
  if (!/^#[0-9a-f]{6}$/i.test(hex)) return "currentColor"
  function channel(start: number) {
    const c = Number.parseInt(hex.slice(start, start + 2), 16) / 255
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
  }
  const luminance = 0.2126 * channel(1) + 0.7152 * channel(3) + 0.0722 * channel(5)
  return luminance > 0.179 ? "#000" : "#fff"
}

function SwatchButton({
  color,
  children,
  className,
  style,
  ...props
}: React.ComponentProps<"button"> & { color: string }) {
  return (
    <button
      type="button"
      data-slot="swatch-button"
      className={cn(
        "flex flex-1 cursor-(--ui-cursor) flex-col items-center justify-between py-3 select-none focus-visible:outline-2 focus-visible:-outline-offset-4 [&>svg]:size-4 [&>svg]:opacity-0 [&>svg]:motion-safe:transition-opacity hover:[&>svg]:opacity-100 focus-visible:[&>svg]:opacity-100",
        className,
      )}
      style={{ backgroundColor: color, color: swatchForeground(color), ...style }}
      {...props}
    >
      {children}
      <span className="rotate-180 font-mono text-xs font-medium [writing-mode:vertical-rl]">
        {color}
      </span>
    </button>
  )
}

export { SwatchButton, PickerButton, InlineButton, Button, buttonVariants }

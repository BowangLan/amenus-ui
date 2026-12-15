import { cva, type VariantProps } from "class-variance-authority"

// The same size aligns a field, a text action and an icon action in one row.
// Profiles decide how much room each step needs, including icon and label metrics.
export const controlSizes = {
  xs: "ui-control-xs",
  sm: "ui-control-sm",
  default: "",
  lg: "ui-control-lg",
}

// A toolbar chooses one height for its controls, including those inside layout wrappers.
export const toolbarVariants = cva("ui-toolbar flex items-center", {
  variants: { size: controlSizes },
})

export const controlLayout = {
  size: controlSizes,
  iconOnly: { true: "ui-control-icon" },
}

export const fieldVariants = cva("", {
  variants: {
    size: controlSizes,
    surface: {
      entry: "ui-field ui-entry",
      picker: "ui-field ui-picker",
      group: "ui-field ui-field-group",
      composer: "ui-composer",
    },
  },
  defaultVariants: { surface: "entry" },
})
export type FieldSize = NonNullable<VariantProps<typeof fieldVariants>["size"]>

// Intent describes meaning. Variant describes visual emphasis. Omitting intent
// delegates the choice to the profile and the enclosing component (e.g. composer).
export const intents = {
  neutral: "ui-neutral",
  accent: "ui-accent",
  success: "ui-success",
  warning: "ui-warning",
  danger: "ui-danger",
}

export const emphasis = {
  solid: "ui-solid",
  soft: "ui-soft",
  outline: "ui-outline",
  ghost: "ui-ghost",
  link: "ui-link",
}

export const surfaceVariants = {
  intent: intents,
  variant: {
    ...emphasis,
    // Existing shadcn spellings.
    default: emphasis.solid,
    secondary: emphasis.soft,
    destructive: "ui-soft ui-danger",
  },
}

// Lists own their scroll padding. Menus put it directly on the popup.
// Positioning and available dimensions stay with the Base UI primitive.
export const overlayVariants = cva(
  "duration-(--ui-overlay-duration) text-popover-foreground ring-(length:--ui-popup-ring) ring-input motion-reduce:animate-none! data-open:animate-in data-open:fade-in-0 data-open:zoom-in-98 data-closed:animate-out data-closed:fade-out-0 data-closed:zoom-out-98",
  {
    variants: {
      surface: {
        menu: "ui-menu p-(--ui-menu-padding)",
        list: "ui-menu",
        popover: "ui-popover",
        dialog: "ui-dialog",
      },
    },
    compoundVariants: [
      {
        surface: ["menu", "list", "popover"],
        class:
          "data-[side=bottom]:slide-in-from-top-2 data-[side=inline-end]:slide-in-from-left-2 data-[side=inline-start]:slide-in-from-right-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2",
      },
    ],
  },
)

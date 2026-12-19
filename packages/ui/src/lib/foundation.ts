import { cva, type VariantProps } from "class-variance-authority"

// The same size aligns a field, a text action and an icon action in one row.
// Profiles decide how much room each step needs, including icon and label metrics.
export const controlSizes = {
  xs: "ui-control-xs",
  sm: "ui-control-sm",
  default: "ui-control-default",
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

// Joined controls retain their outside corners and share one stroke at each seam.
// Logical edges keep the first and last items correct in both writing directions.
export const joinedControlEdges = {
  horizontal:
    "[&>[data-slot]:has(~[data-slot])]:rounded-e-none [&>[data-slot]~[data-slot]]:rounded-s-none [&>[data-slot]~[data-slot]]:border-s-0",
  vertical:
    "[&>[data-slot]:has(~[data-slot])]:rounded-b-none [&>[data-slot]~[data-slot]]:rounded-t-none [&>[data-slot]~[data-slot]]:border-t-0",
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
  defaultVariants: { size: "default", surface: "entry" },
})
export type FieldSize = NonNullable<VariantProps<typeof fieldVariants>["size"]>

// Select and Combobox share a value button. Native selects use the same
// picker surface with browser-managed text layout instead of flex children.
export function pickerTriggerVariants({ size }: { size?: FieldSize } = {}) {
  return fieldVariants({
    size,
    surface: "picker",
    className:
      "flex w-fit items-center justify-between whitespace-nowrap select-none disabled:cursor-not-allowed data-placeholder:text-muted-foreground [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'],.ui-picker-caret)]:size-(--ui-field-icon)",
  })
}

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

// Actions and choices share the same pointer and keyboard highlight. The
// indicator column belongs to the row, even when the choice is unchecked.
export const actionMenuItemVariants = cva(
  "ui-menu-item relative flex cursor-(--ui-cursor) items-center outline-hidden select-none data-disabled:pointer-events-none [&_svg]:pointer-events-none [&_svg]:shrink-0",
  {
    variants: {
      indicator: { start: "ui-menu-choice-start", end: "ui-menu-choice-end" },
    },
  },
)

// Picker options and command results paint the highlight on the row itself.
// cmdk always writes data-disabled ("true" or "false"); Base UI writes it only
// when disabled. Text colours of descendants stay with the consumer.
export const menuOptionVariants = cva(
  "ui-menu-item ui-menu-option relative flex w-full cursor-(--ui-cursor) items-center text-sm outline-hidden select-none data-disabled:not-data-[disabled=false]:pointer-events-none data-disabled:not-data-[disabled=false]:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0",
  {
    variants: {
      indicator: { start: "ui-menu-choice-start", end: "ui-menu-choice-end" },
    },
  },
)

// Lists own their scroll padding. Menus put it directly on the popup.
// Positioning and available dimensions stay with the Base UI primitive.
export const overlayVariants = cva(
  "text-popover-foreground ring-(length:--ui-popup-ring) ring-overlay-border",
  {
    variants: {
      surface: {
        menu: "ui-menu ui-action-menu",
        list: "ui-menu",
        popover: "ui-popover",
        dialog: "ui-dialog",
      },
    },
  },
)

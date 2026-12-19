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
export const toolbarVariants = cva("ui-toolbar", {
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
  defaultVariants: { size: "default", surface: "entry" },
})
export type FieldSize = NonNullable<VariantProps<typeof fieldVariants>["size"]>

// Select and Combobox share a value button. Native selects use the same
// picker surface with browser-managed text layout instead of flex children.
export function pickerTriggerVariants({ size }: { size?: FieldSize } = {}) {
  return fieldVariants({
    size,
    surface: "picker",
    className: "ui-picker-value",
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

// Lists own their scroll padding. Menus put it directly on the popup.
// Positioning and available dimensions stay with the Base UI primitive.
export const overlayVariants = cva("ui-overlay", {
  variants: {
    surface: {
      menu: "ui-menu ui-action-menu",
      list: "ui-menu",
      popover: "ui-popover",
      dialog: "ui-dialog",
    },
  },
})

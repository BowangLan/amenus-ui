import type { ResolvedTokens } from "#system/resolve"

interface DerivedIntent {
  readonly solid: string
  readonly ink: string
  readonly onSolid: string
  readonly hover: string
  readonly pressed: string
  readonly tint: string
  readonly highlight: string
  readonly border: string
}

interface DerivedIntents {
  readonly neutral: DerivedIntent
  readonly accent: DerivedIntent
  readonly success: DerivedIntent
  readonly warning: DerivedIntent
  readonly danger: DerivedIntent
}

interface ResolvedRadii {
  readonly base: string
  readonly sm: string
  readonly md: string
  readonly panel: string
  readonly dialog: string
  readonly control: string
  readonly action: string
  readonly picker: string
  readonly field: string
  readonly secondary: string
  readonly popup: string
  readonly listItem: string
  readonly actionMenuItem: string
  readonly compactField: string | null
  readonly compactToggle: string | null
}

/**
 * Shared non-aesthetic system defaults consumed directly by `translate.ts`.
 */
export const systemDefaults = {
  overlayDuration: "100ms",
  easeOverlay: "cubic-bezier(0.22, 1, 0.36, 1)",
  readingWidth: "68ch",
  iconStroke: "1.5",
  defaultMenuWidth: "175px",
} as const

export const isZeroLength = (value: string) => /^0(?:\.0+)?(?:[a-z%]+)?$/i.test(value.trim())

// CSS accepts a bare zero for a length property, but calc() needs compatible units.
const lengthOperand = (value: string) => (value === "0" ? "0px" : value)

const mixColor = (a: string, b: string, pct: number) => `color-mix(in oklab, ${a} ${pct}%, ${b})`

const alphaColor = (a: string, pct: number) => `color-mix(in oklab, ${a} ${pct}%, transparent)`

/**
 * Light `onSolid` text requires darkening solid fills on hover/press;
 * dark `onSolid` text requires lightening. Unsupported color formats fall back to `#000`.
 */
function solidHoverTarget(onSolid: string): "#000" | "#fff" {
  const s = onSolid.trim().toLowerCase()
  if (s === "white") return "#000"
  if (s === "black") return "#fff"
  const hex = s.match(/^#([\da-f]{3}|[\da-f]{6})$/)?.[1]
  if (hex) {
    const full = hex.length === 3 ? hex.replace(/./g, (c) => c + c) : hex
    const r = parseInt(full.slice(0, 2), 16)
    const g = parseInt(full.slice(2, 4), 16)
    const b = parseInt(full.slice(4, 6), 16)
    return 0.2126 * r + 0.7152 * g + 0.0722 * b > 128 ? "#000" : "#fff"
  }
  return "#000"
}

/**
 * Mandatory policy: derive full 8-step intent ramps from semantic palette colors
 * (neutral, accent) and 3-token status definitions (success, warning, danger).
 */
export function deriveIntents(t: ResolvedTokens, scheme: "light" | "dark"): DerivedIntents {
  const tintPct = scheme === "dark" ? 15 : 10
  const highlightPct = scheme === "dark" ? 22 : 16
  const borderPct = scheme === "dark" ? 40 : 35
  const status = (name: "success" | "warning" | "danger"): DerivedIntent => {
    const { solid, ink, onSolid } = t.intent[name]
    const target = solidHoverTarget(onSolid)
    return {
      solid,
      ink,
      onSolid,
      hover: mixColor(solid, target, 92),
      pressed: mixColor(solid, target, 84),
      tint: alphaColor(ink, tintPct),
      highlight: alphaColor(ink, highlightPct),
      border: alphaColor(ink, borderPct),
    }
  }
  return {
    neutral: {
      solid: t.color.foreground,
      ink: t.color.foreground,
      onSolid: t.color.background,
      hover: mixColor(t.color.foreground, t.color.background, 85),
      pressed: mixColor(t.color.foreground, t.color.background, 72),
      tint: alphaColor(t.color.foreground, 12),
      highlight: alphaColor(t.color.foreground, 20),
      border: alphaColor(t.color.foreground, 38),
    },
    accent: {
      solid: t.color.primary,
      ink: t.color.link,
      onSolid: t.color.primaryForeground,
      hover: t.color.primaryHover,
      pressed: t.color.primaryActive,
      tint: alphaColor(t.color.link, 12),
      highlight: alphaColor(t.color.link, 20),
      border: alphaColor(t.color.link, 38),
    },
    success: status("success"),
    warning: status("warning"),
    danger: status("danger"),
  }
}

/**
 * Mandatory policy: destructive ActionMenu item highlight tint (10% light / 20% dark),
 * matching `recipes.css` `.ui-action-menu .ui-menu-item[data-variant="destructive"]`.
 */
export function destructiveMenuHighlight(intents: DerivedIntents, scheme: "light" | "dark") {
  return alphaColor(intents.danger.ink, scheme === "dark" ? 20 : 10)
}

// Keep semantic alias provenance even after the translator resolves the values.
export const surfacePaletteAliases = {
  "card-foreground": "foreground",
  "popover-foreground": "foreground",
  "ui-action": "primary",
  "ui-action-hover": "primaryHover",
  "ui-action-active": "primaryActive",
  "ui-action-fg": "primaryForeground",
  "ui-placeholder": "mutedForeground",
  "ui-menu-surface": "popover",
  "ui-overlay-border": "input",
  "ui-radio-selected": "primary",
  "ui-radio-mark": "primaryForeground",
} as const satisfies Record<string, keyof ResolvedTokens["color"]>

/**
 * Evaluates mandatory surface/action/state color aliases from resolved tokens.
 */
export function resolveSurfaceAliases(
  t: ResolvedTokens,
  intents: DerivedIntents,
  scheme: "light" | "dark",
): Record<string, string> {
  const { field } = t.components
  const fieldHover =
    field.frame.mode === "border" ? field.frame.hoverBorderColor : field.frame.hoverColor
  const fieldFocus =
    field.frame.mode === "border" ? field.frame.focusBorderColor : field.frame.focusColor

  return {
    ...Object.fromEntries(
      Object.entries(surfacePaletteAliases).map(([role, palette]) => [role, t.color[palette]]),
    ),
    destructive: intents.danger.ink,
    "danger-solid": intents.danger.solid,
    success: intents.success.ink,
    "success-solid": intents.success.solid,
    warning: intents.warning.ink,
    "warning-solid": intents.warning.solid,
    "ui-field-hover": fieldHover,
    "ui-field-focus": fieldFocus,
    "ui-selection-bg": alphaColor(t.color.primary, 20),
    "ui-disabled-bg": alphaColor(t.color.muted, 65),
    "ui-disabled-fg": alphaColor(t.color.foreground, 45),
    "ui-disabled-border": alphaColor(t.color.input, 70),
    "ui-invalid-ring": alphaColor(intents.danger.ink, scheme === "dark" ? 40 : 20),
  }
}

/**
 * Evaluates both mandatory radius relationships (md, dialog, picker/field, base
 * concentric list corners) and profile-selectable radius policies
 * for secondary controls, compact controls and action menu highlights.
 */
export function resolveRadii(t: ResolvedTokens): ResolvedRadii {
  const {
    radius,
    spacing,
    components: { actionMenu: menu },
  } = t
  const secondary = radius.secondaryControls === "action" ? radius.action : radius.control
  const actionMenuOuter = menu.surface.mode === "custom" ? menu.surface.radius : radius.popup
  const gutter = lengthOperand(menu.gutter)
  const effectiveMenuInset =
    isZeroLength(menu.highlightInset) || menu.highlightInset.trim() === menu.gutter.trim()
      ? gutter
      : `max(${gutter}, ${menu.highlightInset})`
  const actionMenuItem =
    menu.corners.mode === "independent"
      ? menu.corners.radius
      : `max(2px, calc(${lengthOperand(actionMenuOuter)} - ${effectiveMenuInset}))`
  const compactField =
    radius.compactControls.mode === "explicit" ? radius.compactControls.radius : null
  const compactToggle =
    compactField !== null && radius.secondaryControls === "control" ? compactField : null

  return {
    base: radius.control,
    sm: radius.sm,
    md: `max(0px, calc(${lengthOperand(radius.control)} - 2px))`,
    panel: radius.panel,
    dialog: radius.panel,
    control: radius.control,
    action: radius.action,
    picker: radius.control,
    field: radius.control,
    secondary,
    popup: radius.popup,
    listItem: `max(2px, calc(${lengthOperand(radius.popup)} - ${lengthOperand(spacing.detail)}))`,
    actionMenuItem,
    compactField,
    compactToggle,
  }
}

/**
 * Mandatory policy: relative spacing, gap, typography, and icon scaling across
 * the four control sizes (`xs`, `sm`, `default`, `lg`).
 */
export const controlSizeMetrics = {
  xs: {
    gutter: "max(4px, calc(var(--_control-gutter) - 4px))",
    gap: "max(4px, calc(var(--_control-gap) - 2px))",
    fontSize: "var(--ui-text-xs)",
    labeledIcon: "var(--ui-icon-sm)",
    fieldGutter: "var(--_field-gutter)",
    fieldText: "var(--ui-text-xs)",
    pickerGutter: "var(--_control-gutter)",
    pickerGap: "var(--_picker-gap)",
    pickerText: "var(--ui-text-xs)",
  },
  sm: {
    gutter: "max(6px, calc(var(--_control-gutter) - 2px))",
    gap: "max(4px, calc(var(--_control-gap) - 1px))",
    fontSize: "min(var(--_control-text), 13px)",
    labeledIcon: "var(--ui-icon)",
    fieldGutter: "var(--_field-gutter)",
    fieldText: "var(--ui-text)",
    pickerGutter: "var(--_control-gutter)",
    pickerGap: "var(--_picker-gap)",
    pickerText: "var(--ui-text)",
  },
  default: {
    gutter: "var(--_control-gutter)",
    gap: "var(--_control-gap)",
    fontSize: "var(--_control-text)",
    labeledIcon: "var(--ui-icon)",
    fieldGutter: "var(--_control-gutter)",
    fieldText: "var(--ui-text)",
    pickerGutter: "var(--_control-gutter)",
    pickerGap: "var(--_control-gap)",
    pickerText: "var(--_control-text)",
  },
  lg: {
    gutter: "calc(var(--_control-gutter) + 2px)",
    gap: "var(--_control-gap)",
    fontSize: "var(--ui-text)",
    labeledIcon: "var(--ui-icon-lg)",
    fieldGutter: "var(--_field-gutter)",
    fieldText: "var(--ui-text)",
    pickerGutter: "var(--_control-gutter)",
    pickerGap: "var(--_picker-gap)",
    pickerText: "var(--ui-text)",
  },
} as const

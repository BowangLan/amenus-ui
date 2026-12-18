import type {
  Adaptive,
  ColorValue,
  DimensionValue,
  DurationValue,
  NumberValue,
  ShadowValue,
} from "./types.js"
import type { ResolvedTokens } from "#system/resolve"

type Paint = { readonly background: ColorValue; readonly foreground: ColorValue }
type BadgeIntent = "default" | "accent" | "success" | "warning" | "danger"
type Motion = {
  readonly duration: DurationValue
  readonly easing: Adaptive<string>
  readonly delay: DurationValue
}

export interface DetailAppearance {
  readonly switch?: {
    readonly default?: { readonly trackHeight?: DimensionValue; readonly inset?: DimensionValue }
    readonly sm?: { readonly inset: DimensionValue }
    readonly uncheckedTrack?: ColorValue
    readonly thumbShadow?: ShadowValue
    readonly trackMotion?: Motion
    readonly thumbMotion?: Motion
    readonly disabled?: {
      readonly opacity: NumberValue
      readonly uncheckedTrack: ColorValue
      readonly checkedTrack: ColorValue
      readonly thumb: ColorValue
      readonly thumbShadow: ShadowValue
    }
  }
  readonly badge?: {
    readonly radius?: DimensionValue
    readonly paddingInline?: DimensionValue
    readonly gap?: DimensionValue
    readonly fontSize?: DimensionValue
    readonly fontWeight?: NumberValue
    readonly borderWidth?: DimensionValue
    readonly nonOutlineBorderWidth?: DimensionValue
    readonly outlineInsetWidth?: DimensionValue
    readonly soft?: Readonly<Record<BadgeIntent, Paint>>
  }
  readonly tooltip?: {
    readonly paddingBlock: DimensionValue
    readonly paddingInline: DimensionValue
    readonly fontSize: DimensionValue
    readonly fontWeight: NumberValue
    readonly lineHeight: DimensionValue
    readonly letterSpacing: DimensionValue
    readonly radius: DimensionValue
    readonly strokeWidth: DimensionValue
    readonly strokeColor: ColorValue
  }
  readonly alert?: { readonly padding: DimensionValue; readonly radius: DimensionValue }
  readonly composer?: {
    readonly button?: {
      readonly iconSize: DimensionValue
      readonly radius: DimensionValue
      readonly ghostInk: ColorValue
      readonly ghostIconInk: ColorValue
    }
    readonly iconButton?: {
      readonly radius: DimensionValue
      readonly borderWidth: DimensionValue
      readonly ghost: Paint
      readonly ghostHover: Paint
    }
  }
  readonly message?: {
    readonly incoming?: { readonly mode: "prose" | "flush" }
    readonly bubble?: { readonly radius: DimensionValue; readonly borderWidth: DimensionValue }
    readonly outgoing?: { readonly radius: DimensionValue; readonly borderWidth: DimensionValue }
    readonly footerButton?: {
      readonly size: DimensionValue
      readonly iconSize: DimensionValue
      readonly radius: DimensionValue
      readonly ink: ColorValue
      readonly hoverInk: ColorValue
    }
  }
  readonly sidebar?: {
    readonly button?: {
      readonly paddingBlock?: DimensionValue
      readonly fontSize?: DimensionValue
      readonly insetFocusWidth?: DimensionValue
      readonly iconAlignment?: { readonly mode: "centerInSlot" }
      readonly selected?: { readonly weight: NumberValue; readonly fill: ColorValue }
    }
    readonly leadingIcon?: {
      readonly marginStart?: DimensionValue
      readonly marginEnd?: DimensionValue
      readonly strokeWidth: NumberValue
    }
    readonly item?: {
      readonly idleInk: ColorValue
      readonly pressedFill: ColorValue
      readonly selectedFeedback: { readonly mode: "layered" }
    }
    readonly insetEdge?: { readonly width: DimensionValue; readonly color: ColorValue }
  }
  readonly table?: {
    readonly header: {
      readonly background: ColorValue
      readonly foreground: ColorValue
      readonly weight: NumberValue
      readonly radius: DimensionValue
    }
    readonly grid: { readonly width: DimensionValue; readonly color: ColorValue }
    readonly paddingInline: DimensionValue
  }
  readonly choices?: {
    readonly checkedHoverBorder: ColorValue
    readonly uncheckedHoverTint: NumberValue
    readonly uncheckedActiveTint: NumberValue
    readonly questionnaireUncheckedBorder: ColorValue
  }
  readonly intentBorders?: Readonly<Record<"neutral" | Exclude<BadgeIntent, "default">, ColorValue>>
  readonly selection?: {
    readonly idleForeground: ColorValue
    readonly selectedHoverFallback: ColorValue
  }
  readonly dropdown?: {
    readonly group?: { readonly gap: DimensionValue }
    readonly label?: {
      readonly paddingBlock: DimensionValue
      readonly marginBlockStart: DimensionValue
      readonly marginBlockEnd: DimensionValue
    }
  }
  readonly secondaryPress?: {
    readonly tintMultiplier: NumberValue
    readonly background: ColorValue
    readonly duration: DurationValue
  }
  readonly row?: { readonly pressedBackground: ColorValue }
  readonly controlFrame?: {
    readonly defaultStroke?: DimensionValue
    readonly navigationStroke?: DimensionValue
    readonly plainToggleEdge?: ColorValue
  }
  readonly toolbar?: {
    readonly iconGlyphSize?: DimensionValue
    readonly pressedAccent?: ColorValue
  }
}

type ResolvedAppearance = ResolvedTokens["components"]["detailAppearance"]
type Declarations = Record<string, string | undefined>

function rule(selector: string, declarations: Declarations) {
  const props = Object.entries(declarations)
    .filter(([, value]) => value !== undefined)
    .map(([key, value]) => `${key}: ${value};`)
  return props.length ? `\n  ${selector} { ${props.join(" ")} }\n` : ""
}

function motion(m: { duration: string; easing: string; delay: string }) {
  return `${m.duration} ${m.easing} ${m.delay}`
}

// Only authored selectors and declarations are emitted. The inputs are the
// bound, resolved profile values, not arbitrary CSS supplied by a profile.
export function detailAppearanceRules(appearance: ResolvedAppearance): string {
  if (!appearance) return ""
  let css = ""
  const add = (selector: string, declarations: Declarations) => {
    css += rule(selector, declarations)
  }
  const animated = (body: string) => {
    if (body) css += `@media (prefers-reduced-motion: no-preference) { ${body} }\n`
  }

  const sw = appearance.switch
  if (sw) {
    const track = ".ui-switch"
    const thumb = '[data-slot="switch-thumb"]'
    add(track + '[data-size="default"]', {
      "--_switch-track": sw.default?.trackHeight,
      "--_switch-inset": sw.default?.inset,
    })
    add(track + '[data-size="sm"]', { "--_switch-inset": sw.sm?.inset })
    add(track + "[data-unchecked]", { "background-color": sw.uncheckedTrack })
    add(track + " " + thumb, { "box-shadow": sw.thumbShadow })
    if (sw.trackMotion)
      animated(rule(track, { transition: "background-color " + motion(sw.trackMotion) }))
    if (sw.thumbMotion)
      animated(rule(track + " " + thumb, { transition: "translate " + motion(sw.thumbMotion) }))
    if (sw.disabled) {
      const disabled = track + "[data-disabled]"
      add(disabled, {
        opacity: sw.disabled.opacity,
        "background-color": sw.disabled.uncheckedTrack,
      })
      add(disabled + "[data-checked]", { "background-color": sw.disabled.checkedTrack })
      add(disabled + " " + thumb, {
        "box-shadow": sw.disabled.thumbShadow,
        "background-color": sw.disabled.thumb,
      })
    }
  }

  const badge = appearance.badge
  if (badge) {
    add(".ui-badge", {
      "border-radius": badge.radius,
      "padding-inline": badge.paddingInline,
      gap: badge.gap,
      "font-size": badge.fontSize,
      "font-weight": badge.fontWeight,
      "border-width": badge.borderWidth,
    })
    add(".ui-badge:not(.ui-outline)", { "border-width": badge.nonOutlineBorderWidth })
    if (badge.outlineInsetWidth)
      add(".ui-badge.ui-outline", {
        "box-shadow": `inset 0 0 0 ${badge.outlineInsetWidth} var(--intent-border, var(--input))`,
      })
    if (badge.soft)
      for (const intent of ["default", "accent", "success", "warning", "danger"] as const) {
        const paint = badge.soft[intent]
        add(".ui-badge.ui-soft" + (intent === "default" ? "" : `.ui-${intent}`), {
          "--intent-tint": paint.background,
          "--intent-ink": paint.foreground,
        })
      }
  }
  const tooltip = appearance.tooltip
  if (tooltip)
    add(".ui-tooltip", {
      "padding-block": tooltip.paddingBlock,
      "padding-inline": tooltip.paddingInline,
      "font-family": "var(--ui-sans)",
      "font-size": tooltip.fontSize,
      "font-weight": tooltip.fontWeight,
      "line-height": tooltip.lineHeight,
      "letter-spacing": tooltip.letterSpacing,
      "border-radius": tooltip.radius,
      border: `${tooltip.strokeWidth} solid ${tooltip.strokeColor}`,
    })
  if (appearance.alert)
    add(".ui-alert", {
      padding: appearance.alert.padding,
      "border-radius": appearance.alert.radius,
    })

  const comp = appearance.composer
  if (comp?.button) {
    const b = comp.button
    add(".ui-composer .ui-button", { "--control-icon": b.iconSize, "border-radius": b.radius })
    add(".ui-composer .ui-button.ui-ghost", { color: b.ghostInk })
    add(".ui-composer .ui-button.ui-ghost svg", { color: b.ghostIconInk })
  }
  if (comp?.iconButton) {
    const b = comp.iconButton
    const icon = ".ui-composer > .ui-button.ui-control-icon"
    add(icon, { "border-width": b.borderWidth, "border-radius": b.radius })
    add(icon + ".ui-ghost", { "background-color": b.ghost.background, color: b.ghost.foreground })
    add(icon + '.ui-ghost:is(:hover, [aria-expanded="true"])', {
      "background-color": b.ghostHover.background,
      color: b.ghostHover.foreground,
    })
  }

  const msg = appearance.message
  if (msg?.bubble)
    add(".ui-bubble-content", {
      "--ui-bubble-radius": msg.bubble.radius,
      "border-width": msg.bubble.borderWidth,
    })
  if (msg?.incoming?.mode === "prose") {
    add(".ui-incoming", { width: "100%", "max-width": "100%" })
    add(".ui-incoming > .ui-bubble-content", {
      width: "100%",
      padding: "0",
      background: "transparent",
      "border-width": "0",
      "border-radius": "0",
    })
  }
  if (msg?.incoming?.mode === "flush")
    add(".ui-incoming > .ui-bubble-content", {
      "padding-inline": "0",
      background: "transparent",
    })
  if (msg?.outgoing)
    add(".ui-outgoing > .ui-bubble-content", {
      "--ui-bubble-radius": msg.outgoing.radius,
      "border-width": msg.outgoing.borderWidth,
    })
  if (msg?.footerButton) {
    const b = msg.footerButton
    const footer = '[data-slot="message-footer"] .ui-button'
    add(footer, {
      "--control-size": b.size,
      "--control-icon": b.iconSize,
      "border-radius": b.radius,
      color: b.ink,
    })
    add(footer + ":hover", { color: b.hoverInk })
  }

  const side = appearance.sidebar
  const sideButton = '[data-sidebar="menu-button"]'
  const sideItems =
    ':is([data-slot="sidebar-menu-button"], [data-slot="sidebar-menu-sub-button"], [data-sidebar="menu-button"])'
  if (side?.button) {
    const b = side.button
    add(sideButton, { "padding-block": b.paddingBlock, "--ui-text": b.fontSize })
    if (b.selected)
      add(sideButton + "[data-active]", {
        "--ui-sidebar-weight": b.selected.weight,
        "--sidebar-accent": b.selected.fill,
      })
    if (b.insetFocusWidth)
      add(sideButton + ":focus-visible", {
        outline: `${b.insetFocusWidth} solid var(--ring)`,
        "outline-offset": `calc(-1 * ${b.insetFocusWidth})`,
        "box-shadow": "none",
      })
    if (b.iconAlignment)
      add(sideButton + " > svg:first-child", {
        "margin-inline": "calc((var(--ui-sidebar-icon-slot) - var(--ui-sidebar-icon-size)) / 2)",
      })
  }
  if (side?.leadingIcon)
    add(sideButton + " > svg:first-child", {
      "margin-inline-start": side.leadingIcon.marginStart,
      "margin-inline-end": side.leadingIcon.marginEnd,
      "--ui-icon-stroke": side.leadingIcon.strokeWidth,
    })
  if (side?.item) {
    add(sideItems + ":not([data-active])", { "--sidebar-accent-foreground": side.item.idleInk })
    add(sideItems + ":active", { "--ui-sidebar-hover": side.item.pressedFill })
    add(sideItems + "[data-active]:is(:hover, :active)", {
      "--sidebar-accent": "var(--ui-sidebar-hover)",
      "background-image": "linear-gradient(var(--accent), var(--accent))",
    })
  }
  if (side?.insetEdge) {
    const e = side.insetEdge
    const inset = '[data-slot="sidebar"][data-variant="inset"]'
    add(inset + ' [data-slot="sidebar-inner"]', {
      "box-shadow": `inset calc(-1 * ${e.width}) 0 ${e.color}`,
    })
    add(inset + '[data-side="right"] [data-slot="sidebar-inner"]', {
      "box-shadow": `inset ${e.width} 0 ${e.color}`,
    })
  }

  const tbl = appearance.table
  if (tbl) {
    const head = '[data-slot="table-head"]'
    const cell = '[data-slot="table-cell"]'
    const bodyCell = '[data-slot="table-body"] ' + cell
    add(head, {
      background: tbl.header.background,
      color: tbl.header.foreground,
      "font-weight": tbl.header.weight,
      "border-radius": tbl.header.radius,
      "box-shadow": `inset 0 calc(-1 * ${tbl.grid.width}) ${tbl.grid.color}`,
    })
    add(head + ", " + cell, { "padding-inline": tbl.paddingInline })
    add(bodyCell, { "border-color": tbl.grid.color })
    add(bodyCell + ":not(:last-child)", { "border-inline-end-width": tbl.grid.width })
  }

  const ch = appearance.choices
  if (ch) {
    const choice = ':is([data-slot="checkbox"], [data-slot="radio-group-item"])'
    add(choice + "[data-checked]", { "--ui-choice-hover": ch.checkedHoverBorder })
    for (const state of ["hover", "active"] as const) {
      add(choice + `:not([data-checked], [data-disabled]):${state}`, {
        "background-color": `rgb(from var(--choice-tint) r g b / calc(alpha * ${state === "hover" ? ch.uncheckedHoverTint : ch.uncheckedActiveTint}))`,
      })
    }
    add('[data-slot="questionnaire-choice"]:not([data-checked]) > .ui-choice-indicator', {
      "border-color": ch.questionnaireUncheckedBorder,
    })
  }

  if (appearance.intentBorders)
    for (const intent of ["neutral", "accent", "success", "warning", "danger"] as const)
      add(".ui-" + intent, { "--intent-border": appearance.intentBorders[intent] })
  if (appearance.selection) {
    const selection = appearance.selection
    add(':is(.ui-tab, .ui-toggle):not([data-active], [aria-pressed="true"])', {
      color: selection.idleForeground,
    })
    add(':is(.ui-tab[data-active], .ui-toggle[aria-pressed="true"]):hover', {
      "background-color": `var(--intent-highlight, ${selection.selectedHoverFallback})`,
    })
  }
  if (appearance.dropdown?.group)
    add('[data-slot="dropdown-menu-group"]', {
      display: "flex",
      "flex-direction": "column",
      "row-gap": appearance.dropdown.group.gap,
    })
  if (appearance.dropdown?.label) {
    const label = appearance.dropdown.label
    add('[data-slot="dropdown-menu-label"]', {
      "padding-block": label.paddingBlock,
      "margin-block-start": label.marginBlockStart,
      "margin-block-end": label.marginBlockEnd,
    })
  }
  if (appearance.secondaryPress) {
    const press = appearance.secondaryPress
    add(
      ':is(.ui-button.ui-ghost, .ui-button.ui-outline, .ui-button.ui-soft, .ui-toggle, .ui-tab, .ui-picker):active:not(:disabled, [aria-disabled="true"])',
      {
        "--pressed-tint": `rgb(from var(--intent-tint) r g b / calc(alpha * ${press.tintMultiplier}))`,
        "background-color": `var(--pressed-tint, ${press.background})`,
        "--ui-feedback-duration": press.duration,
      },
    )
  }
  if (appearance.row)
    add(":is(.ui-item, .ui-interactive-row):active", {
      "--ui-row-hover": appearance.row.pressedBackground,
    })
  if (appearance.controlFrame) {
    const frame = appearance.controlFrame
    add(
      '[data-slot="button-group-text"], :is(.ui-button, .ui-field, .ui-toggle).ui-control-default',
      {
        "border-width": frame.defaultStroke,
      },
    )
    add(".ui-toggle.ui-control-default:not(.ui-toggle-outline)", {
      "border-color": frame.plainToggleEdge,
    })
    add(
      '.ui-toolbar-item, [data-slot="navigation-menu-item"] > [data-slot="navigation-menu-link"], .ui-tab',
      {
        "border-style": frame.navigationStroke && "solid",
        "border-color": frame.navigationStroke && "transparent",
        "border-width": frame.navigationStroke,
      },
    )
  }
  if (appearance.toolbar) {
    add(".ui-toolbar-item:active", { "--accent": appearance.toolbar.pressedAccent })
    add(".ui-toolbar:not(.ui-control-xs, .ui-control-sm) > .ui-button.ui-control-icon", {
      "--control-icon": appearance.toolbar.iconGlyphSize,
    })
  }
  return css
}

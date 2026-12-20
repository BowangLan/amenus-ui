import { controlSteps as sizes, renderControlProfile } from "#system/recipes/control-profile"
import { renderFieldProfile, renderPickerProfile } from "#system/recipes/field-profile"
import { renderCardProfile } from "#system/recipes/card"
import { renderProfileToggleAndTabs } from "#system/recipes/control-groups"
import { renderProfileButton } from "#system/recipes/button"
import { detailAppearanceRules } from "#system/detail-appearance"
import { renderOrdinaryMenuSurface, renderProfileMenuSurface } from "#system/recipes/menu-surface"
import {
  deriveIntents,
  destructiveMenuHighlight,
  isZeroLength,
  resolveRadii,
  resolveSurfaceAliases,
  systemDefaults,
  surfacePaletteAliases,
} from "#system/policies"
import { resolveProfile, type ResolvedTokens } from "#system/resolve"
import { assertValidProfile } from "#system/schema"
import type { DeepPartial, Profile, TranslateOptions } from "./types.js"

function isRecord(value: unknown): value is Record<string, unknown> {
  return !!value && typeof value === "object" && !Array.isArray(value)
}
function isDiscriminatedReplacement(base: Record<string, unknown>, patch: Record<string, unknown>) {
  if ("mode" in patch && patch.mode !== base.mode) return true
  // `caret` and `divider` change sibling fields on `layout`; `actionMenu.label` keeps the same fields.
  if ("layout" in patch && patch.layout !== base.layout && !("paddingBlock" in base)) return true
  return false
}
function merge(base: unknown, patch: unknown): unknown {
  if (!isRecord(base) || !isRecord(patch)) return patch
  if (
    ["light", "dark", "1x", "2x", "mix", "alpha", "calc"].some((key) => key in patch) ||
    isDiscriminatedReplacement(base, patch)
  )
    return patch
  return {
    ...base,
    ...Object.fromEntries(
      Object.entries(patch).map(([key, item]) => [key, merge(base[key], item)]),
    ),
  }
}
/** Resolve aliases and expressions from the updated JSON. Overriding emitted
 * custom properties in CSS does not re-evaluate the original reference graph. */
export function withTokens(profile: Profile, overrides: DeepPartial<Profile>): Profile {
  const result = merge(profile, overrides)
  assertValidProfile(result)
  return result
}

/** Fork a complete profile for a new ID. The result is independent of the
 * source, including nested objects that the patch does not change. */
export function cloneProfile(
  source: Profile,
  identity: Pick<Profile, "id" | "name">,
  overrides: DeepPartial<Omit<Profile, "id" | "name">> = {},
): Profile {
  assertValidProfile(source)
  if (identity.id === source.id) throw new TypeError("A profile clone requires a new ID")
  return withTokens(structuredClone(source), {
    ...structuredClone(overrides),
    id: identity.id,
    name: identity.name,
  })
}

const kebab = (key: string) => key.replace(/[A-Z]/g, (ch) => "-" + ch.toLowerCase())
const palette = new Set(
  "background foreground card popover primary primaryForeground primaryHover primaryActive secondary secondaryForeground muted mutedForeground accent accentForeground border input ring controlHover selected icon".split(
    " ",
  ),
)
export const profilePaletteDependencies = Object.fromEntries(
  Object.entries(surfacePaletteAliases).map(([role, token]) => [
    "--" + role,
    ["--" + kebab(token)],
  ]),
)
const actionPaintRoles = {
  action: "--ui-action",
  actionHover: "--ui-action-hover",
  actionActive: "--ui-action-active",
  actionForeground: "--ui-action-fg",
} as const

export function inspectProfilePaletteDependencies(profile: Profile) {
  const dependencies = { ...profilePaletteDependencies }
  for (const [key, role] of Object.entries(actionPaintRoles)) {
    const value = profile.color[key as keyof typeof actionPaintRoles]
    if (value === undefined) continue
    // Follow direct palette references in every supported quadrant. A literal
    // action color should not be presented as a dependency on primary.
    dependencies[role] = [
      ...new Set(
        Array.from(JSON.stringify(value).matchAll(/\{color\.([A-Za-z]+)\}/g), ([, token]) =>
          palette.has(token!)
            ? "--" + kebab(token!)
            : "--ui-" + kebab(token!).replace(/-foreground$/, "-fg"),
        ).filter((ref) => ref !== role),
      ),
    ]
  }
  return dependencies
}

const stackShadow = (value: string) => (value === "none" ? "0 0 transparent" : value)
const shadowList = (value: string) => (value === "none" ? "" : ", " + value)

// Keep public layout aliases separate from private component values. A single
// set of selectors consumes these variables in all four quadrants.
function tokens(t: ResolvedTokens, scheme: "light" | "dark", profile: Pick<Profile, "radius">) {
  const {
    typography: font,
    control,
    shadow,
    motion,
    interaction,
    components: {
      field,
      picker,
      actionMenu: menu,
      card,
      overlay,
      choice,
      table,
      sidebar,
      toolbarHeight,
      chart,
      combobox,
      slider,
      switch: switchStyle,
      scrollArea,
      conversation,
      compact,
      avatar,
    },
  } = t
  const intents = deriveIntents(t, scheme)
  const radii = resolveRadii(t)
  const defaults = systemDefaults
  const menuShadow = menu.surface.mode === "custom" ? menu.surface.shadow : shadow.popup

  const values: Record<string, string> = {
    // Mandatory surface, action, status & state alias policies
    ...resolveSurfaceAliases(t, intents, scheme),
    // Keep simple public aliases live for CSS-level preview overrides.
    "ui-action": "var(--primary)",

    // Enforced radius hierarchy + profile-selectable radius policies
    radius: radii.base,
    "ui-radius-sm": radii.sm,
    "ui-radius-md": radii.md,
    "ui-panel-radius": radii.panel,
    "ui-dialog-radius": radii.dialog,
    "ui-control-radius": "var(--radius)",
    // Preserve the explicit public alias for live CSS adjustment. Other
    // expressions and profile values still resolve in the JSON graph.
    "ui-action-radius":
      profile.radius.action === "{radius.control}" ? "var(--ui-control-radius)" : radii.action,
    "ui-picker-radius": "var(--ui-control-radius)",
    "ui-field-radius": "var(--ui-picker-radius)",
    "ui-popup-trigger-radius": radii.secondary,
    "ui-toggle-radius": radii.secondary,
    "ui-tab-radius": radii.secondary,
    "ui-navigation-radius": radii.secondary,
    "ui-button-group-radius":
      t.radius.secondaryControls === "action"
        ? "var(--ui-action-radius)"
        : "var(--ui-picker-radius)",
    "ui-popup-radius": radii.popup,
    // Concentric with the container: the popup radius minus the distance
    // from the container edge to the highlight (inline padding + inset).
    "ui-menu-radius":
      "max(2px, calc(var(--ui-popup-radius) - var(--ui-menu-padding-inline) - var(--ui-menu-highlight-inset, 0px)))",

    // Typography
    "ui-sans": font.sans,
    "ui-mono": font.mono,
    "ui-text-xs": font.textXs.size,
    "ui-text-xs-leading": font.textXs.lineHeight,
    "ui-text": font.textSm.size,
    "ui-leading": font.textSm.lineHeight,
    "ui-body-text": font.body.size,
    "ui-body-leading": font.body.lineHeight,
    "ui-weight": font.weights.normal,
    "ui-medium": font.weights.medium,
    "ui-semibold": font.weights.semibold,
    "ui-reading-width": defaults.readingWidth,
    "ui-control-text": font.controlText,
    "_control-text": font.controlText,

    // Controls, fields & pickers
    "ui-control-gutter": control.gutter,
    "ui-control-gap": control.gap,
    "_control-gutter": control.gutter,
    "_control-gap": control.gap,
    "ui-icon": control.icons.default,
    "ui-icon-stroke": defaults.iconStroke,
    "ui-icon-sm": control.icons.sm,
    "ui-icon-lg": control.icons.lg,
    "ui-field-gutter": field.gutter,
    "_field-gutter": field.gutter,
    "ui-field-gap": control.gap,
    "ui-field-text": font.textSm.size,
    "ui-field-icon": control.icons.default,
    "ui-field-ring": field.focusRingWidth,
    "ui-picker-gutter": control.gutter,
    "ui-picker-gap": picker.gap,
    "_picker-gap": picker.gap,
    "ui-picker-text": font.textSm.size,
    "ui-picker-caret-width": picker.caret.layout === "reserved" ? picker.caret.width : "10px",

    // Elevation & motion
    "control-shadow": shadow.control,
    "popup-shadow": shadow.popup,
    "ui-menu-shadow": shadow.popup,
    "ui-dialog-shadow": shadow.popup,
    "ui-tooltip-shadow": shadow.popup,
    "ui-overlay-duration": defaults.overlayDuration,
    "ui-ease-overlay": defaults.easeOverlay,

    // Menus, overlays, choices & tables
    "ui-menu-filter": menu.filter,
    "ui-menu-width": defaults.defaultMenuWidth,
    "ui-menu-row": compact.rowHeight ?? control.heights.default,
    "ui-menu-row-detail": defaults.menuDetailRow,
    "ui-menu-icon": control.icons.default,
    "ui-menu-indicator": control.icons.default,
    "ui-menu-item-gutter": t.spacing.inline,
    "ui-menu-item-gap": t.spacing.inline,
    "ui-menu-padding": "var(--_menu-padding)",
    "ui-menu-padding-inline": "var(--_menu-padding-inline)",
    "ui-menu-divider-margin": menu.divider.layout === "line" ? menu.divider.margin : "0px",
    "ui-popup-ring": overlay.popupRing,
    "ui-dialog-width": overlay.dialogWidth,
    "ui-choice-border": choice.border,
    "ui-choice-hover": choice.hover,
    "ui-radio": choice.size,
    "ui-radio-indicator": choice.radioIndicator,
    "ui-check": choice.size,
    "ui-check-radius": choice.checkRadius,
    "ui-choice-gap": choice.gap ?? t.spacing.tight,
    "chart-1": chart.first,
    "chart-2": chart.second,
    "chart-3": chart.third,
    "chart-4": chart.fourth,
    "chart-5": chart.fifth,
    "ui-combobox-chips-hover": combobox.chipHover,
    "ui-combobox-search-border": combobox.searchBorder,
    "ui-slider-track": slider.track,
    "ui-slider-range": slider.range,
    "ui-switch-thumb": switchStyle.thumb,
    "ui-switch-thumb-checked": switchStyle.checkedThumb,
    "ui-scrollbar": scrollArea.thumb,
    "ui-scrollbar-hover": scrollArea.hover,
    "ui-scrollbar-active": scrollArea.active,
    "ui-message-incoming": conversation.incoming,
    "ui-message": conversation.outgoing,
    "ui-message-fg": conversation.outgoingForeground,
    "ui-message-hover": conversation.outgoingHover,
    "ui-composer-surface": conversation.composerSurface,
    "ui-composer-radius": conversation.composerRadius,
    "ui-composer-gutter": conversation.composerGutter,
    "ui-chat-text": conversation.textSize,
    "ui-chat-leading": conversation.leading,
    "ui-message-width": conversation.messageWidth,
    "ui-alert-gap": compact.alertGap,
    "ui-item-icon": compact.itemIcon,
    "ui-badge-icon": compact.badgeIcon,
    "ui-badge": compact.badgeHeight,
    "ui-key": compact.keyHeight,
    "ui-toolbar-height": toolbarHeight,
    "ui-avatar": avatar.sizes.default,
    "ui-avatar-sm": avatar.sizes.sm,
    "ui-avatar-lg": avatar.sizes.lg,
    "ui-avatar-text": avatar.labelSizes.default,
    "ui-avatar-text-sm": avatar.labelSizes.sm,
    "ui-avatar-text-lg": avatar.labelSizes.lg,
    "ui-avatar-overlap": avatar.overlap,
    "ui-avatar-ring": avatar.ringWidth,
    "ui-avatar-1": avatar.tints.first,
    "ui-avatar-2": avatar.tints.second,
    "ui-avatar-3": avatar.tints.third,
    sidebar: sidebar.surface,
    "sidebar-foreground": sidebar.foreground,
    "sidebar-accent": sidebar.accent,
    "sidebar-accent-foreground": sidebar.accentForeground,
    "sidebar-border": sidebar.border,
    "sidebar-primary": sidebar.primary,
    "sidebar-primary-foreground": sidebar.primaryForeground,
    "sidebar-ring": t.color.ring,
    "ui-sidebar-item-fg": sidebar.itemForeground,
    "ui-sidebar-hover": sidebar.hover,
    "ui-sidebar-icon": sidebar.icon,
    "ui-sidebar-label-fg": sidebar.labelForeground,
    "ui-sidebar-width": sidebar.width,
    "ui-sidebar-inset": sidebar.inset,
    "ui-sidebar-border": sidebar.borderWidth,
    "ui-sidebar-radius": sidebar.radius,
    "ui-sidebar-gutter": sidebar.gutter,
    "ui-sidebar-row": sidebar.row,
    "ui-sidebar-gap": sidebar.gap,
    "ui-sidebar-start": sidebar.start,
    "ui-sidebar-end": sidebar.end,
    "ui-sidebar-icon-size": sidebar.iconSize,
    "ui-sidebar-label": sidebar.labelSize,
    "ui-sidebar-weight": sidebar.weight,
    "ui-sidebar-shadow": sidebar.shadow,
    "ui-row-height": table.rowHeight,
    "ui-section-height": table.sectionHeight,

    // Private composed rules
    "_menu-max": menu.maxWidth === "none" ? "100vw" : menu.maxWidth,
    "_menu-padding": isZeroLength(menu.highlightInset) ? menu.gutter : `${menu.gutter} 0`,
    "_menu-padding-inline": isZeroLength(menu.highlightInset) ? menu.gutter : "0px",
    "_menu-destructive-highlight": destructiveMenuHighlight(intents, scheme),
    "_list-shadow": stackShadow(shadow.popup),
    "_menu-shadow": stackShadow(menuShadow),
    "_submenu-shadow": stackShadow(menu.submenu.shadow),
    "_menu-label-font": `${font.weights.medium} ${font.textXs.size}/1.5 ${font.sans}`,
    "_menu-item-font": `${font.weights.normal} ${font.textSm.size}/1.5 ${font.sans}`,
  }
  if (radii.compactField !== null) values["_compact-field-radius"] = radii.compactField
  if (radii.compactToggle !== null) values["_compact-toggle-radius"] = radii.compactToggle

  for (const [key, value] of Object.entries(t.color))
    values[palette.has(key) ? kebab(key) : "ui-" + kebab(key).replace(/-foreground$/, "-fg")] =
      value
  for (const name of ["success", "warning", "danger"] as const) {
    const ramp = intents[name]
    values[name + "-foreground"] = ramp.onSolid
    for (const key of ["hover", "pressed", "tint", "highlight", "border"] as const)
      values[name + "-" + key] = ramp[key]
  }
  for (const [key, value] of Object.entries(t.spacing)) values["ui-space-" + key] = value
  for (const [key, value] of Object.entries({ ...motion, ...interaction }))
    values["ui-" + kebab(key)] = value
  for (const size of sizes)
    values["ui-control" + (size === "default" ? "" : "-" + size)] = control.heights[size]
  if (card.frame.mode === "ring")
    values["_card-ring"] =
      `0 0 0 ${card.frame.ringWidth} ${t.color.border}${shadowList(card.frame.shadow)}`
  if (picker.frame.mode === "painted") values["_picker-shadow"] = stackShadow(picker.frame.shadow)

  function bind<T>(node: T, path: string): T {
    if (typeof node === "string") {
      values[path] = node
      return `var(--${path})` as T
    }
    return Object.fromEntries(
      Object.entries(node as object).map(([key, value]) => [
        key,
        ["mode", "layout", "alignment"].includes(key)
          ? value
          : bind(value, path + "-" + kebab(key)),
      ]),
    ) as T
  }
  const {
    button,
    actionMenu,
    ordinaryMenu,
    tabsActive,
    toggleAppearance,
    detailAppearance,
    controlSizeAppearance,
  } = t.components
  return {
    values,
    compactField: radii.compactField !== null,
    compactToggle: radii.compactToggle !== null,
    components: bind(
      {
        button,
        field,
        picker,
        card,
        actionMenu,
        ...(ordinaryMenu ? { ordinaryMenu } : {}),
        ...(tabsActive ? { tabsActive } : {}),
        ...(toggleAppearance ? { toggleAppearance } : {}),
      },
      "_ui",
    ),
    detailAppearance: detailAppearance && bind(detailAppearance, "_detail"),
    controlSizeAppearance: controlSizeAppearance && bind(controlSizeAppearance, "_size"),
    intent: bind(intents, "_intent"),
  }
}

export type CompiledProfileTokens = ReturnType<typeof tokens>
type Tokens = CompiledProfileTokens
function baseRules(
  scope: string,
  root: boolean,
  one: Tokens,
  dark: Tokens,
  two: Tokens,
  darkTwo: Tokens,
  documentRoot: boolean,
) {
  const rule = (selector: string, lines: string[]) =>
    lines.length ? `${selector} {\n  ${lines.join("\n  ")}\n}\n` : ""
  function pair(name: string, l: string, d: string) {
    if (
      l !== d &&
      [l, d].every((value) =>
        /^(?:#[\da-f]+|(?:rgba?|hsla?|hwb|oklch|oklab|lab|lch|color|color-mix)\(.+\)|transparent|white|black)$/i.test(
          value,
        ),
      )
    ) {
      l = d = `light-dark(${l}, ${d})`
    }
    return [`--${name}: ${l};`, `--${name}: ${d};`] as const
  }
  const scopedTypography = [
    "font-family: var(--ui-sans);",
    "font-size: var(--ui-body-text);",
    "line-height: var(--ui-body-leading);",
    "font-weight: var(--ui-weight);",
    "color: var(--foreground);",
  ]
  const base = root || documentRoot ? [] : [...scopedTypography]
  const system = ':is(.system, [data-color-scheme="system"])'
  const boundaries = (light: string[], dark: string[]) => {
    if (!dark.length) return ""
    // An @scope root only matches an explicit :scope selector. Stop at
    // intervening light/system boundaries, even for non-color roles.
    const owner = rule(`:where(:scope)${scope}, ${scope}`, dark)
    return (
      `@scope (.dark:not(.light)) to (.light, ${system}) {\n${owner}}\n` +
      `@media (prefers-color-scheme: dark) {\n@scope (${system}:not(.light, .dark)) to (.light, .dark) {\n${owner}}\n}\n` +
      `@scope (${scope}) to ([data-design-system]) {\n` +
      rule(".dark", dark) +
      rule(".light", light) +
      rule(system + ":not(.light, .dark)", light) +
      `@media (prefers-color-scheme: dark) {\n${rule(system + ":not(.light, .dark)", dark)}}\n}\n`
    )
  }
  const day: string[] = [],
    night: string[] = []
  const retina: string[] = [],
    retinaDay: string[] = [],
    retinaNight: string[] = []
  for (const [name, value] of Object.entries(one.values)) {
    const [l, d] = pair(name, value, dark.values[name]!)
    const [ll, dd] = pair(name, two.values[name]!, darkTwo.values[name]!)
    base.push(l)
    if (d !== l) {
      night.push(d)
      day.push(l)
    }
    if (ll !== l) retina.push(ll)
    if ((ll !== l || dd !== d) && (d !== l || dd !== ll)) {
      retinaNight.push(dd)
      retinaDay.push(ll)
    }
  }
  const media = rule(scope, retina) + boundaries(retinaDay, retinaNight)
  return (
    rule(scope, base) +
    // The body uses these roles in core.css. A named document profile must
    // not apply body font size to <html> and rescale every rem in the app.
    (!root && documentRoot ? rule(`${scope}:not(:root)`, scopedTypography) : "") +
    // Explicit scheme boundaries must always beat the default on the document.
    (root || documentRoot
      ? rule(
          `:root:not(.light, .dark, .system, [data-color-scheme="system"])${root ? "" : scope}`,
          ["color-scheme: light;"],
        )
      : "") +
    (root ? "" : `@scope (${scope}) to ([data-design-system]) {\n`) +
    rule(root ? ".dark" : ":scope.dark, .dark", ["color-scheme: dark;"]) +
    rule(root ? ".light" : ":scope.light, .light", ["color-scheme: light;"]) +
    rule((root ? "" : `:scope${system}:not(.light, .dark), `) + system + ":not(.light, .dark)", [
      "color-scheme: light dark;",
    ]) +
    (root ? "" : "}\n") +
    boundaries(day, night) +
    (media ? `@media (min-resolution: 2dppx) {\n${media}}\n` : "")
  )
}

export function inspectProfileTokens(profile: Profile) {
  const resolved = resolveProfile(profile)
  const declarations = (scheme: "light" | "dark", density: "1x" | "2x") =>
    Object.fromEntries(
      Object.entries(tokens(resolved[scheme][density], scheme, profile).values).map(
        ([name, value]) => ["--" + name, value],
      ),
    )
  return {
    light: declarations("light", "1x"),
    dark: declarations("dark", "1x"),
    retina: declarations("light", "2x"),
    retinaDark: declarations("dark", "2x"),
  }
}

export function translateProfile(
  profile: Profile,
  {
    scope = "root",
    unscopedRoot = false,
    documentRoot = false,
    validate = true,
  }: TranslateOptions = {},
): string {
  if (!scope.trim()) throw new TypeError("Design system scope cannot be empty")
  const root = scope === "root"
  const escaped = scope.replace(/[^\w-]/gu, (ch) => "\\" + ch.codePointAt(0)!.toString(16) + " ")
  const selector = root
    ? unscopedRoot
      ? // A static fallback must not outrank a mounted root provider.
        ":where(:root:not([data-design-system]))"
      : ":root"
    : `[data-design-system="${escaped}"]`
  const { light, dark } = resolveProfile(profile, validate)
  const one = tokens(light["1x"], "light", profile)
  const base = baseRules(
    selector,
    root,
    one,
    tokens(dark["1x"], "dark", profile),
    tokens(light["2x"], "light", profile),
    tokens(dark["2x"], "dark", profile),
    documentRoot,
  )
  const c = one.components
  const rules =
    renderControlProfile(one) +
    renderProfileButton(c.button) +
    renderPickerProfile(c.picker) +
    renderFieldProfile(c) +
    renderCardProfile(c.card) +
    renderProfileMenuSurface(c.actionMenu) +
    renderOrdinaryMenuSurface(c.ordinaryMenu) +
    detailAppearanceRules(one.detailAppearance) +
    renderProfileToggleAndTabs(c) +
    `
  @media (prefers-reduced-motion: reduce) {
    .ui-button, .ui-field, .ui-picker::after, [data-slot="native-select-wrapper"]::after, .ui-action-menu {
      transition: none;
      animation: none;
    }
  }`
  // Limit the parent sheet at nested providers, regardless of insertion order.
  const body = root ? rules : `:scope${selector} {\n${rules}\n}`
  const reduced = `@media (prefers-reduced-motion: reduce) {
    ${selector} { --ui-feedback-duration: 0ms; --ui-overlay-duration: 0ms; --ui-row-hover-duration: 0ms; }
  }`
  // Either the bundler or React can install its sheet first.
  return `@layer theme, base, components, amenus, states, utilities;
@layer amenus {
${base}
${reduced}
@scope (${selector}) to ([data-design-system]) {
${body}
}
}
`
}

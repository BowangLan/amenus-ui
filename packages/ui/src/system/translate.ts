import { detailAppearanceRules } from "#system/detail-appearance"
import {
  controlSizeMetrics,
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
const sizes = ["xs", "sm", "default", "lg"] as const
const intentNames = {
  solid: "intent",
  ink: "intent-ink",
  onSolid: "on-intent",
  hover: "intent-hover",
  pressed: "intent-pressed",
  tint: "intent-tint",
  highlight: "intent-highlight",
  border: "intent-border",
} as const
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

type Tokens = ReturnType<typeof tokens>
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

function controls({
  components: { button },
  intent,
  compactField,
  compactToggle,
  controlSizeAppearance,
}: Tokens) {
  const decl = (name: string, value?: string) => (value === undefined ? "" : `${name}: ${value};`)
  const ramps = Object.entries(intent)
    .map(
      ([name, ramp]) => `.ui-${name} {
    ${Object.entries(ramp)
      .map(([key, value]) => `--${intentNames[key as keyof typeof intentNames]}: ${value};`)
      .join("\n    ")}
  }`,
    )
    .join("\n")

  const metrics = sizes
    .map((size) => {
      const m = controlSizeMetrics[size]
      const v = controlSizeAppearance?.[size]
      const inset =
        button.iconInset.mode === "asymmetric" ? (button.iconInset[size] ?? m.gutter) : m.gutter
      const compactFieldRadii =
        size === "sm" && compactField
          ? `
    --ui-picker-radius: var(--_compact-field-radius);
    --ui-field-radius: var(--_compact-field-radius);`
          : ""
      const compactToggleRadius =
        size === "sm" && compactToggle
          ? `\n  .ui-toggle.ui-control-sm { --ui-toggle-radius: var(--_compact-toggle-radius); }`
          : ""
      return `
  .ui-control-${size} {
    --control-size: var(--ui-control${size === "default" ? "" : "-" + size});
    ${decl("--ui-control-gutter", v?.gutter)}
    ${decl("--ui-control-gap", v?.gap)}
    ${decl("--ui-control-text", v?.controlText)}
    ${decl("--control-radius", v?.controlRadius)}
    ${decl("--ui-action-radius", v?.radius)}
    ${decl("--ui-picker-radius", v?.radius)}
    ${decl("--ui-field-radius", v?.radius)}
    --control-icon: var(--ui-icon${size === "xs" ? "-sm" : size === "lg" ? "-lg" : ""});
  }
  .ui-button.ui-control-${size} {
    --ui-control-gutter: ${v?.button?.gutter ?? v?.gutter ?? m.gutter};
    ${decl("--control-radius", v?.button?.radius ?? v?.controlRadius)}
    &:not(.ui-control-icon) {
      --ui-control-gap: ${v?.button?.gap ?? v?.gap ?? m.gap};
      --ui-control-text: ${v?.button?.text ?? v?.controlText ?? m.fontSize};
      --control-icon: ${v?.button?.icon ?? m.labeledIcon};
      &:has(> [data-icon="inline-start"]) { padding-inline-start: ${inset}; }
      &:has(> [data-icon="inline-end"]) { padding-inline-end: ${inset}; }
    }
  }
  :is(.ui-field, [data-slot="native-select-wrapper"]).ui-control-${size}:not([data-slot="input-group-control"]) {${compactFieldRadii}
    --ui-field-gutter: ${v?.field?.gutter ?? m.fieldGutter};
    --ui-field-gap: ${v?.field?.gap ?? "var(--_control-gap)"};
    --ui-field-text: ${v?.field?.text ?? m.fieldText};
    ${decl("--ui-field-icon", v?.field?.icon)}
    ${decl("--ui-field-radius", v?.field?.radius)}
    ${decl("--ui-picker-radius", v?.field?.radius)}
    --ui-picker-gutter: ${v?.field?.gutter ?? m.pickerGutter};
    --ui-picker-gap: ${v?.field?.pickerGap ?? m.pickerGap};
    --ui-picker-text: ${v?.field?.pickerText ?? m.pickerText};
  }${compactToggleRadius}`
    })
    .join("\n")

  return `
  :where(.ui-button, .ui-badge, .ui-alert, .ui-toggle, .ui-tab, .ui-picker) {
    ${Object.values(intentNames)
      .map((name) => `--${name}: initial;`)
      .join("\n    ")}
  }
  ${ramps}
  .ui-toolbar {
    --control-size: var(--ui-control);
    --toolbar-control-height: var(--control-size);
    --ui-focus-offset: calc(-1 * var(--ui-focus-width));
  }
  .ui-button, .ui-field {
    --control-size: var(--ui-control);
    --control-height: var(--toolbar-control-height, var(--control-size));
    --control-icon: var(--ui-icon);
    height: var(--control-height);
  }
  ${metrics}
  .ui-composer > :where(.ui-button, .ui-field):not(.ui-control-xs, .ui-control-sm, .ui-control-lg) {
    --control-height: inherit;
  }
  .ui-control-icon { width: var(--control-height); padding-inline: 0; }
  .ui-button { --control-radius: var(--ui-action-radius); }
  .ui-button:where([data-slot="pagination-link"], [data-slot="calendar"] nav *, .ui-toolbar :not(.ui-solid)) { --control-radius: var(--ui-navigation-radius); }
  .ui-button:where([aria-pressed]) { --control-radius: var(--ui-toggle-radius); }
  :where(.ui-button-group) > .ui-button { --control-radius: var(--ui-button-group-radius); }
  .ui-button:where([data-slot="dropdown-menu-trigger"], [data-slot="popover-trigger"], [aria-haspopup="menu"]) { --control-radius: var(--ui-popup-trigger-radius); }
  .ui-button:where([data-slot="combobox-trigger"], [aria-haspopup="listbox"]) { --control-radius: var(--ui-picker-radius); }
  :where(.ui-field-group) .ui-button { --control-radius: var(--ui-field-radius); }
  .ui-button.ui-radius-action { --control-radius: var(--ui-action-radius); }
  .ui-button.ui-radius-picker { --control-radius: var(--ui-picker-radius); }
  `
}

function buttonRules(b: Tokens["components"]["button"]) {
  const outline = b.outlineFrame
  const look = b.appearance ?? {}
  const decl = (name: string, value?: string) => (value === undefined ? "" : `${name}: ${value};`)
  const fallback = (property: string, value?: string) =>
    value === undefined ? `var(--${property})` : `var(--${property}, ${value})`
  return `
  .ui-badge { border-width: ${b.borderWidth}; }
  .ui-button {
    border: 1px solid transparent;
    &.ui-control-default { border-width: ${b.borderWidth}; }
    border-radius: var(--control-radius);
    background: transparent padding-box;
    box-shadow: none;
    gap: var(--ui-control-gap);
    font-size: var(--ui-control-text);
    transition-property: color, background-color, border-color, scale;
    transition-duration: var(--ui-feedback-duration);
    transition-timing-function: var(--ui-ease-feedback);
    &:not(.ui-control-icon) { padding-inline: var(--ui-control-gutter); }
    &:focus-visible { outline: var(--ui-focus-width) solid var(--ring); outline-offset: var(--ui-focus-offset); }
    & svg:where(:not([class*="size-"])) { width: var(--control-icon); height: var(--control-icon); }
    ${look.iconOnlySize ? `&.ui-control-icon { --control-icon: ${look.iconOnlySize}; }` : ""}
    ${look.iconOnlyXsSize ? `&.ui-control-icon.ui-control-xs { --control-icon: ${look.iconOnlyXsSize}; }` : ""}
    ${look.iconOnlyGhostInk ? `&.ui-control-icon.ui-ghost { color: ${fallback("intent-ink", look.iconOnlyGhostInk)}; }` : ""}
    &:is(.ui-solid, .ui-soft) { background-clip: ${look.filledClip ?? "padding-box"}; }
    ${look.nonOutlineBorderWidth ? `&:not(.ui-outline) { border-width: ${look.nonOutlineBorderWidth}; }` : ""}
    ${look.quietFocusOffset ? `&:is(.ui-outline, .ui-ghost):focus-visible { outline-offset: ${look.quietFocusOffset}; }` : ""}
    &.ui-solid {
      color: var(--on-intent, var(--ui-action-fg));
      background-color: var(--intent, var(--ui-action));
      box-shadow: ${look.solidShadow ?? "var(--control-shadow)"};
      ${look.solidAccentShadow ? `&:not(.ui-neutral, .ui-danger, .ui-success, .ui-warning) { box-shadow: ${look.solidAccentShadow}; }` : ""}
      &:is(:hover, [aria-expanded="true"]) { background-color: var(--intent-hover, var(--ui-action-hover)); }
      &:active { background-color: var(--intent-pressed, var(--ui-action-active)); }
    }
    &.ui-soft {
      border-color: var(--ui-control-border);
      background-color: ${fallback("intent-tint", look.softFill ?? "var(--secondary)")};
      color: var(--intent-ink, var(--secondary-foreground));
      box-shadow: ${look.softShadow ?? "var(--control-shadow)"};
      &:is(.ui-success, .ui-warning, .ui-danger) { border-color: var(--intent-border); }
      &:is(:hover, [aria-expanded="true"]) { background-color: ${fallback("intent-highlight", look.softHoverFill ?? "var(--control-hover)")}; ${decl("box-shadow", look.softHoverShadow)} }
      &.ui-danger { box-shadow: none; }
    }
    &.ui-outline {
      color: var(--intent-ink, var(--foreground));
      ${
        outline.mode === "border"
          ? `border-color: var(--intent-border, var(--input)); box-shadow: none;`
          : `
      --outline-color: var(--intent-border, ${outline.strokeFallback});
      border: 0 solid transparent;
      box-shadow: inset 0 0 0 ${outline.strokeWidth} var(--outline-color);`
      }
    }
    &.ui-ghost {
      color: var(--intent-ink, var(--ui-ghost-fg));
      &:is(:hover, [aria-expanded="true"]) { color: var(--intent-ink, var(--accent-foreground)); }
    }
    &.ui-ghost:is(:hover, [aria-expanded="true"]) {
      background-color: ${fallback("intent-tint", look.ghostHoverFill ?? "var(--accent)")};
      ${decl("color", look.ghostHoverInk && fallback("intent-ink", look.ghostHoverInk))}
    }
    &.ui-outline:is(:hover, [aria-expanded="true"]) {
      background-color: ${fallback("intent-tint", look.outlineHoverFill ?? "var(--accent)")};
      ${decl("--outline-color", look.outlineHoverStroke && fallback("intent-border", look.outlineHoverStroke))}
    }
    ${look.ghostPressedFill ? `&.ui-ghost:active { background-color: ${fallback("intent-tint", look.ghostPressedFill)}; }` : ""}
    ${look.outlinePressedFill ? `&.ui-outline:active { background-color: ${fallback("intent-tint", look.outlinePressedFill)}; }` : ""}
    &.ui-link {
      color: var(--intent-ink, var(--ui-link));
      text-underline-offset: 0.2em;
      &:hover { text-decoration: underline; }
    }
  }
  ${
    look.pressedScale
      ? `@media (prefers-reduced-motion: no-preference) {
    .ui-button:active:not(:disabled, [aria-disabled="true"], [data-disabled]) { scale: ${look.pressedScale}; }
  }`
      : ""
  }
  ${outline.mode === "inset" ? `.ui-button-group > .ui-button.ui-outline { border: ${outline.strokeWidth} solid var(--outline-color); box-shadow: none; }` : ""}
  `
}

function fieldRules({
  field: { frame: f, restBorderColor, focusHalo },
  picker,
}: Tokens["components"]) {
  const framed =
    picker.frame.mode === "field"
      ? ":is(.ui-entry, .ui-field-group, .ui-picker)"
      : ":is(.ui-entry, .ui-field-group)"
  const edge = f.mode === "outer" ? "" : "inset "
  const focus =
    f.mode === "border"
      ? `border-color: ${f.focusBorderColor}; box-shadow: 0 0 0 var(--ui-field-ring) ${f.focusBorderColor}${focusHalo ? ", " + focusHalo : ""};`
      : `box-shadow: ${edge}0 0 0 ${f.strokeWidth} ${f.focusColor}${focusHalo ? ", " + focusHalo : ""};`
  const invalid =
    f.mode === "border"
      ? `border-color: var(--destructive); box-shadow: 0 0 0 var(--ui-field-ring) var(--ui-invalid-ring);`
      : `box-shadow: ${edge}0 0 0 ${f.strokeWidth} var(--destructive);`
  const pickerFocus =
    picker.frame.mode === "painted" && f.mode === "border"
      ? `box-shadow: 0 0 0 var(--ui-field-ring) ${f.focusBorderColor};`
      : focus
  const pickerInvalid =
    picker.frame.mode === "painted" && f.mode === "border"
      ? `box-shadow: 0 0 0 var(--ui-field-ring) var(--ui-invalid-ring);`
      : invalid
  return `
  .ui-field-text { font-size: var(--ui-field-text, var(--ui-text)); }
  .ui-composer .ui-field-text { --ui-field-text: var(--ui-chat-text); }
  @media (pointer: coarse) and (hover: none) {
    :is(input, textarea).ui-field-text:read-write {
      font-size: max(1rem, var(--ui-field-text, var(--ui-text)));
    }
  }
  .ui-field > .ui-field { height: 100%; }
  .ui-entry {
    padding-inline: var(--ui-field-gutter);
    &::placeholder { color: var(--ui-placeholder); }
  }
  .ui-field:has(> [data-align="inline-start"]) > input { padding-inline-start: var(--ui-field-gap); }
  .ui-field:has(> [data-align="inline-end"]) > input { padding-inline-end: var(--ui-field-gap); }
  :is(.ui-entry, .ui-field-group) {
    border-radius: var(--ui-field-radius);
    background-color: var(--ui-field);
  }
  ${framed} {
    outline: none;
    transition-property: border-color, background-color;
    transition-duration: var(--ui-feedback-duration);
    transition-timing-function: var(--ui-ease-feedback);
    ${
      f.mode === "border"
        ? `
    border: 1px solid ${restBorderColor ?? "var(--input)"};
    &.ui-control-default { border-width: ${f.borderWidth}; }
    box-shadow: none;
    &:hover:not(:disabled, :has(:disabled), :focus-within, [aria-invalid="true"], :has([aria-invalid="true"])) { border-color: ${f.hoverBorderColor}; }`
        : `
    border: 0 solid transparent;
    box-shadow: ${edge}0 0 0 ${f.strokeWidth} ${restBorderColor ?? "var(--input)"};
    &:where(:hover:not(:disabled, :has(:disabled))) { box-shadow: ${edge}0 0 0 ${f.strokeWidth} ${f.hoverColor}; }`
    }
  }
  ${framed} {
    &:focus-visible, &:has([data-slot="input-group-control"]:focus-visible):not(:has([popover] [data-slot="input-group-control"]:focus-visible)), &:has(> :focus-visible) { ${focus} }
    &[aria-invalid="true"], &:has([data-slot][aria-invalid="true"]):not(:has([popover] [data-slot][aria-invalid="true"])), &:has(> [aria-invalid="true"]) { ${invalid} }
  }
  ${
    picker.frame.mode !== "field"
      ? `
  .ui-picker {
    &:focus-visible, &:has(> :focus-visible) { ${pickerFocus} }
    &[aria-invalid="true"], &:has(> [aria-invalid="true"]) { ${pickerInvalid} }
  }`
      : ""
  }
  .ui-field:is([aria-invalid="true"], :has(> [aria-invalid="true"])):is(:focus-visible, :has(> :focus-visible)) {
    outline: var(--ui-focus-width) solid var(--ring);
    outline-offset: var(--ui-focus-offset);
  }
  .ui-toolbar .ui-field:not([aria-invalid="true"], :has([aria-invalid="true"])):is(:focus-visible, :has([data-slot="input-group-control"]:focus-visible):not(:has([popover] [data-slot="input-group-control"]:focus-visible))) {
    ${f.mode === "border" ? `box-shadow: inset 0 0 0 var(--ui-field-ring) ${f.focusBorderColor};` : focus}
  }
  `
}

function pickerRules(p: Tokens["components"]["picker"]) {
  const appearance = p.appearance ?? {}
  const placeholder = appearance.placeholder ?? "var(--ui-placeholder)"
  const frame = p.frame,
    layout = p.largeLayout,
    caret = p.caret
  const width =
    frame.mode === "painted"
      ? frame.strokeWidth
      : frame.mode === "border"
        ? frame.borderWidth
        : "0px"
  const foreground = frame.mode === "painted" ? frame.foreground : "var(--foreground)"
  return `
  :is(.ui-picker, [data-slot="native-select-wrapper"]).ui-control-lg:not(.ui-toolbar *) {
    ${
      layout.mode === "inset"
        ? `
    --picker-margin: ${layout.margin};
    --control-size: calc(var(--ui-control-lg) - 2 * var(--picker-margin));
    &:not(select) { margin-block: var(--picker-margin); }`
        : `
    --control-size: var(--ui-control-lg);
    margin-block: 0;`
    }
  }
  ${
    frame.mode === "painted"
      ? `
  :is(.ui-picker, [data-slot="native-select-wrapper"]):not(select) {
    position: relative;
    --picker-fill: ${frame.background};
    --picker-edge: ${frame.strokeColor};
    --picker-duration: var(--ui-feedback-duration);
    &:is(:hover, :active):not(:disabled, :has(> :disabled)) {
      --picker-fill: ${frame.hoverBackground};
      --picker-edge: ${frame.hoverStrokeColor};
      --picker-duration: ${frame.hoverDuration};
    }
    &::after {
      content: "";
      position: absolute;
      inset: 0;
      border-radius: inherit;
      pointer-events: none;
      box-shadow: 0 0 0 ${width} var(--picker-edge), var(--_picker-shadow);
      transition: box-shadow var(--picker-duration) var(--ui-ease-feedback);
    }
    &[data-slot="native-select-wrapper"]::after { inset: ${width}; border-radius: var(--ui-picker-radius); }
  }`
      : ""
  }
  .ui-picker {
    outline: none;
    border-radius: var(--ui-picker-radius);
    padding-inline: var(--ui-picker-gutter);
    gap: var(--ui-picker-gap);
    font-size: var(--ui-picker-text);
    color: ${foreground};
    &.ui-control-default { font-weight: var(--ui-medium); }
    &:not(.ui-control-default) { font-weight: ${appearance.alternateWeight ?? "var(--ui-weight)"}; }
    ${appearance.alternatePaddingBlock ? `&:is(.ui-control-sm, .ui-control-lg) { padding-block: ${appearance.alternatePaddingBlock}; }` : ""}
    ${appearance.textRendering ? `text-rendering: ${appearance.textRendering};` : ""}
    &[data-placeholder] { --muted-foreground: ${placeholder}; color: ${placeholder}; }
    ${
      frame.mode === "painted"
        ? `
    border: ${width} solid transparent;
    background: var(--picker-fill) padding-box;
    transition-property: background-color, border, color;
    transition-duration: var(--picker-duration);
    transition-timing-function: var(--ui-ease-feedback);
    &:hover { background-color: var(--picker-fill); }
    &:not(:focus-visible, [aria-invalid="true"]) { box-shadow: none; }`
        : `
    background: ${frame.background};
    &:hover:not(:disabled) { background-color: ${frame.hoverBackground}; }
    ${
      frame.mode === "border"
        ? `
    border: ${width} solid var(--input);
    transition-property: border-color, background-color;
    transition-duration: var(--ui-feedback-duration);
    transition-timing-function: var(--ui-ease-feedback);
    &:not(:focus-visible, [aria-invalid="true"]) { box-shadow: var(--control-shadow); }`
        : ""
    }`
    }
    ${
      caret.layout === "reserved"
        ? `
    &:not(.ui-control-default) { position: relative; }
    &:not(.ui-control-default) > .ui-picker-caret { position: absolute; }
    &:is(select, :not(.ui-control-default)) { padding-inline-end: calc(var(--ui-picker-gutter) + var(--ui-picker-caret-width) + var(--ui-picker-gap)); }`
        : `
    & > .ui-picker-caret { position: static; }
    &:is(select) { padding-inline-end: calc(var(--ui-picker-gutter) + var(--ui-field-icon) + var(--ui-picker-gap)); }`
    }
  }
  .ui-picker-caret {
    pointer-events: none;
    inset-inline-end: var(--ui-picker-gutter);
    color: ${caret.color};
    ${
      caret.layout === "reserved"
        ? `width: ${caret.width}; height: 100%;
    &[data-slot="native-select-icon"] { inset-inline-end: calc(var(--ui-picker-gutter) + ${width}); }`
        : "width: var(--ui-field-icon); height: var(--ui-field-icon);"
    }
  }
  `
}

function cardRules({ frame }: Tokens["components"]["card"]) {
  return `
  .ui-card {
    border-radius: var(--ui-panel-radius);
    ${
      frame.mode === "ring"
        ? `
    background-color: var(--card);
    color: var(--card-foreground);
    outline: none;
    outline-offset: 0;
    box-shadow: var(--_card-ring);`
        : `
    background-color: ${frame.background};
    color: ${frame.foreground};
    outline: ${frame.strokeWidth} solid ${frame.strokeColor};
    outline-offset: calc(-1 * ${frame.strokeWidth});
    box-shadow: ${frame.shadow};`
    }
  }`
}

function menuRules(m: Tokens["components"]["actionMenu"]) {
  const { surface, divider, label, motion, submenu } = m
  const look = m.appearance ?? {}
  const custom = surface.mode === "custom"
  const bg = custom ? surface.background : "var(--popover)"
  const fg = custom ? surface.foreground : "var(--popover-foreground)"
  const focusFg = custom ? surface.focusForeground : "var(--accent-foreground)"
  const mutedFg = custom ? surface.mutedForeground : "var(--muted-foreground)"
  const highlight = custom ? surface.highlight : "var(--accent)"
  const openParentHighlight = custom ? surface.openParentHighlight : highlight
  const iconColor = custom ? surface.iconColor : "currentColor"
  const focusIconColor = custom ? surface.focusIconColor : "currentColor"
  const arrowColor = custom ? surface.arrowColor : "currentColor"
  const strokeWidth = custom ? surface.strokeWidth : "0px"
  const strokeColor = custom ? surface.strokeColor : "var(--input)"
  const radius = custom ? surface.radius : "var(--ui-popup-radius)"
  const shadow = custom ? surface.shadow : "var(--popup-shadow)"
  const dividerStroke = custom ? surface.strokeWidth : "var(--ui-content-border-width)"

  return `
  .ui-menu {
    border-radius: var(--ui-popup-radius);
    background-color: var(--ui-menu-surface);
    backdrop-filter: var(--ui-menu-filter);
    --tw-shadow: var(--_list-shadow);
    box-shadow: var(--tw-ring-shadow, 0 0 transparent), var(--tw-shadow);
  }
  /* Every menu shares one item treatment: action menus, picker lists
     (.ui-menu) and command palettes (.ui-menu-scope). Only the container
     layout of .ui-action-menu differs. */
  :is(.ui-menu, .ui-menu-scope) {
    --ui-menu-highlight: ${highlight};
    --ui-menu-highlight-inset: ${m.highlightInset};
    --ui-menu-gutter: ${m.gutter};
    --ui-menu-row: ${m.rowHeight};
    --ui-menu-icon: ${m.iconSize};
    --ui-menu-indicator: ${m.iconSize};
    --ui-menu-item-gutter: ${m.itemGutter};
    --ui-menu-item-gap: var(--ui-space-inline);
    --ui-menu-padding: var(--_menu-padding);
    --ui-menu-padding-inline: var(--_menu-padding-inline);
    --ui-menu-divider-margin: ${divider.layout === "line" ? divider.margin : "0px"};
    /* Redeclared in scope so a custom surface's popup radius feeds it. */
    --ui-menu-radius: max(2px, calc(var(--ui-popup-radius) - var(--ui-menu-padding-inline) - var(--ui-menu-highlight-inset)));
    --ui-command-input-height: calc(var(--ui-menu-row) + var(--ui-menu-item-gutter));
    ${
      custom
        ? `--ui-menu-surface: ${bg};
    --ui-menu-shadow: ${shadow};
    --ui-popup-radius: ${radius};
    --ui-popup-ring: 0px;
    --popover-foreground: ${fg};
    --accent-foreground: ${focusFg};
    --muted-foreground: ${mutedFg};`
        : ""
    }
    & :is(.ui-menu-label, [cmdk-group-heading]) {
      height: ${label.height};
      padding: ${label.paddingBlock} var(--ui-menu-item-gutter);
      font: ${look.labelWeight ?? "var(--ui-medium)"} ${look.labelSize ?? "var(--ui-text-xs)"}/${look.labelLineHeight ?? "1.5"} var(--ui-sans);
      color: var(--muted-foreground);
    }
    & .ui-menu-divider {
      height: ${divider.layout === "line" ? "1px" : divider.height};
      margin: var(--ui-menu-divider-margin);
      ${
        divider.layout === "line"
          ? `padding-top: 0; background: ${divider.color};`
          : `
      padding-top: ${divider.inset};
      background: transparent;
      &::after { content: ""; display: block; border-bottom: ${dividerStroke} solid ${divider.strokeColor}; }`
      }
    }
    & .ui-menu-shortcut {
      margin-inline-start: auto;
      font-size: var(--ui-text-xs);
      letter-spacing: normal;
      color: var(--muted-foreground);
    }
    & .ui-menu-item {
      isolation: isolate;
      font: var(--ui-weight) var(--ui-text)/${look.itemLineHeight ?? "1.5"} var(--ui-sans);
      ${look.itemWhiteSpace ? `white-space: ${look.itemWhiteSpace};` : ""}
      ${look.itemPaddingEnd ? `&:not(.ui-menu-choice-end) { padding-inline-end: ${look.itemPaddingEnd}; }` : ""}
      ${look.checkStrokeWidth ? `& .ui-menu-check { --ui-icon-stroke: ${look.checkStrokeWidth}; }` : ""}
      ${look.checkEndSpacing ? `&.ui-menu-choice-end .ui-menu-check { margin-inline-end: ${look.checkEndSpacing}; }` : ""}
      padding-block: ${m.itemPaddingBlock};
      &[data-disabled]:not([data-disabled="false"]) { color: ${custom ? mutedFg : "var(--ui-disabled-fg)"}; }
      &[data-variant="destructive"]:not([data-disabled]:not([data-disabled="false"])) {
        color: var(--destructive);
        --ui-menu-highlight: var(--_menu-destructive-highlight);
      }
      &:not([data-variant="destructive"]) svg { color: ${iconColor}; }
      &:not([data-popup-open]) > .ui-menu-arrow { color: ${arrowColor}; }
      &[data-popup-open] > .ui-menu-arrow { color: ${iconColor}; }
      &:is(:focus, [data-highlighted], [cmdk-item][data-selected="true"]):not([data-disabled]:not([data-disabled="false"]), [data-variant="destructive"]) svg { color: ${focusIconColor}; }
      &[data-popup-open]:not(:focus) { --ui-menu-highlight: ${openParentHighlight}; }
      /* cmdk keeps focus in the input and marks the active row data-selected.
         Base UI uses data-selected for the chosen value, hence [cmdk-item]. */
      &:is(:focus, [data-highlighted], [cmdk-item][data-selected="true"], [data-popup-open], [data-open]):not([data-disabled]:not([data-disabled="false"])) {
        &:not([data-variant="destructive"]) { color: var(--accent-foreground); }
        &::before {
          content: "";
          position: absolute;
          z-index: -1;
          inset: 0 var(--ui-menu-highlight-inset);
          border-radius: var(--ui-menu-radius);
          background-color: var(--ui-menu-highlight);
        }
        & .ui-menu-shortcut { color: inherit; }
      }
    }
  }
  /* The action menu container: shadow, stroke, width, padding and motion. */
  .ui-action-menu {
    --tw-shadow: var(--_menu-shadow);
    border: ${strokeWidth} solid ${strokeColor};
    width: ${m.width};
    min-width: min(var(--ui-menu-width), var(--available-width, 100vw));
    max-width: min(var(--_menu-max), var(--available-width, 100vw));
    padding: var(--_menu-padding);
    ${look.scrollPaddingBlock ? `scroll-padding-block: ${look.scrollPaddingBlock};` : ""}
    ${look.scrollbarWidth ? `scrollbar-width: ${look.scrollbarWidth};` : ""}
    color: ${fg};
    ${
      motion.mode === "animate"
        ? `
    @media (prefers-reduced-motion: no-preference) {
      &:not(.ui-submenu) {
        transition: scale var(--ui-overlay-duration) var(--ui-ease-overlay), opacity var(--ui-overlay-duration) var(--ui-ease-overlay);
        &:is([data-starting-style], [data-ending-style]) { opacity: 0; scale: .98; }
      }
    }`
        : `
    @media (prefers-reduced-motion: no-preference) {
      &:not(.ui-submenu) {
        transition: scale ${motion.scaleDuration} ${motion.scaleEasing}, opacity ${motion.fadeDuration} ${motion.fadeEasing};
        &:is([data-starting-style], [data-ending-style]) { opacity: 0; scale: ${motion.endpointScale}; }
        &[data-ending-style] { transition-duration: ${motion.exitDuration}; }
      }
    }`
    }
    &.ui-submenu {
      --ui-menu-shadow: ${submenu.shadow};
      --tw-shadow: var(--_submenu-shadow);
      position: relative;
      &.ui-align-submenu[data-align="start"] { top: ${submenu.alignment === "firstRow" ? `calc(-1 * (var(--ui-menu-gutter) + ${strokeWidth}))` : "auto"}; }
      &.ui-join-submenu[data-side="right"] { right: ${submenu.overlap}; }
      &.ui-join-submenu[data-side="left"] { left: ${submenu.overlap}; }
    }
    ${label.layout === "flushFirst" ? "&:has(> .ui-menu-label:first-child, > :first-child > .ui-menu-label:first-child) { padding-top: 0; }" : ""}
  }
  .ui-menu-item {
    min-height: var(--ui-menu-row);
    border-radius: var(--ui-menu-radius);
    padding: var(--ui-space-detail) var(--ui-menu-item-gutter);
    gap: var(--ui-menu-item-gap);
    & svg:where(:not([class*="size-"])) { width: var(--ui-menu-icon); height: var(--ui-menu-icon); }
  }
  .ui-menu-choice-end { padding-inline-end: calc(var(--ui-menu-item-gutter) + var(--ui-menu-indicator) + var(--ui-menu-item-gap)); }
  .ui-menu-item[data-inset="true"], .ui-menu-label[data-inset="true"], .ui-menu-choice-start {
    padding-inline-start: calc(var(--ui-menu-item-gutter) + var(--ui-menu-indicator) + var(--ui-menu-item-gap));
  }
  `
}

/** The declarations before selector, scheme, and density serialization. */
function ordinaryMenuRules(menu: Tokens["components"]["ordinaryMenu"]) {
  if (!menu) return ""
  return `
  .ui-submenu.ui-align-submenu:not(.ui-action-menu) {
    position: relative;
    top: ${menu.submenu.offset};
  }
  .ui-submenu.ui-align-submenu[data-slot="context-menu-sub-content"]:not(.ui-action-menu) {
    top: ${menu.submenu.contextOffset};
  }
  [data-slot="dropdown-menu-sub-content"]:not(.ui-action-menu) {
    min-width: min(${menu.submenu.dropdownMinWidth}, var(--available-width, 100vw));
  }
  .ui-menu-item:not(:is(.ui-menu, .ui-menu-scope) *) {
    padding-block: ${menu.itemPaddingBlock};
    &[role="option"][aria-selected="true"] { font-weight: ${menu.selectedOptionWeight}; }
  }
  `
}

function toggleAndTabRules({ tabsActive: tabs, toggleAppearance: toggle }: Tokens["components"]) {
  const decl = (property: string, value?: string) => (value ? `${property}: ${value};` : "")
  return `
  ${
    tabs
      ? `
  [data-slot="tabs-list"][data-variant="default"] .ui-tab {
    ${tabs.strokeWidth ? `border: ${tabs.strokeWidth} solid transparent;` : ""}
    ${decl("font-weight", tabs.weight)}
  }
  [data-slot="tabs-list"][data-variant="default"] .ui-tab[data-active] {
    ${decl("background-color", tabs.fill)}
    ${decl("box-shadow", tabs.shadow)}
    ${decl("border-color", tabs.strokeColor)}
    ${decl("font-weight", tabs.activeWeight)}
  }`
      : ""
  }
  ${
    toggle
      ? `
  ${toggle.compactRadius ? `.ui-toggle.ui-control-sm { border-radius: ${toggle.compactRadius}; }` : ""}
  ${
    toggle.defaultOutlineStroke
      ? `.ui-toggle-outline.ui-control-default:not([data-spacing="0"]) {
    border-width: 0;
    box-shadow: inset 0 0 0 ${toggle.defaultOutlineStroke} var(--input);
  }`
      : ""
  }
  .ui-toggle[aria-pressed="true"] {
    ${toggle.pressedFill ? `background-color: var(--intent-tint, ${toggle.pressedFill});` : ""}
    ${toggle.pressedInk ? `color: var(--intent-ink, ${toggle.pressedInk});` : ""}
  }`
      : ""
  }
  `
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
    controls(one) +
    buttonRules(c.button) +
    pickerRules(c.picker) +
    fieldRules(c) +
    cardRules(c.card) +
    menuRules(c.actionMenu) +
    ordinaryMenuRules(c.ordinaryMenu) +
    detailAppearanceRules(one.detailAppearance) +
    toggleAndTabRules(c) +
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

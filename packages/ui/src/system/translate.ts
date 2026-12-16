import { resolveProfile, type ResolvedTokens } from "#system/resolve"
import { assertValidProfile } from "#system/schema"
import type { DeepPartial, Profile, TranslateOptions } from "./types.js"

function isRecord(value: unknown): value is Record<string, unknown> {
  return !!value && typeof value === "object" && !Array.isArray(value)
}
function merge(base: unknown, patch: unknown): unknown {
  if (!isRecord(base) || !isRecord(patch)) return patch
  if (
    ["light", "dark", "1x", "2x", "mix", "alpha", "calc"].some((key) => key in patch) ||
    ["mode", "layout", "alignment"].some((key) => key in patch && patch[key] !== base[key])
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

const kebab = (key: string) => key.replace(/[A-Z]/g, (ch) => "-" + ch.toLowerCase())
const palette = new Set(
  "background foreground card cardForeground popover popoverForeground primary primaryForeground primaryHover primaryActive secondary secondaryForeground muted mutedForeground accent accentForeground destructive dangerSolid success successSolid warning warningSolid border input ring controlHover selected icon".split(
    " ",
  ),
)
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
function tokens(t: ResolvedTokens) {
  const {
    typography: font,
    control,
    radius,
    shadow,
    components: { field, picker, actionMenu: menu, card, overlay, choice, table },
  } = t
  const values: Record<string, string> = {
    "_picker-radius": radius.picker,
    radius: radius.base,
    "ui-radius-sm": radius.sm,
    "ui-radius-md": radius.md,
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
    "ui-reading-width": font.readingWidth,
    "ui-control-text": font.controlText,
    "ui-control-gutter": control.gutter,
    "ui-control-gap": control.gap,
    "ui-icon": control.icons.default,
    "ui-icon-stroke": control.iconStroke,
    "ui-icon-sm": control.icons.sm,
    "ui-icon-lg": control.icons.lg,
    "ui-field-gutter": field.gutter,
    "ui-field-gap": field.gap,
    "ui-field-text": field.textSize,
    "ui-field-icon": field.iconSize,
    "ui-field-ring": field.focusRingWidth,
    "ui-picker-gutter": picker.gutter,
    "ui-picker-gap": picker.gap,
    "ui-picker-text": picker.textSize,
    "ui-picker-caret-width": picker.caretWidth,
    "control-shadow": shadow.control,
    "popup-shadow": shadow.popup,
    "ui-menu-shadow": shadow.menu,
    "ui-dialog-shadow": shadow.dialog,
    "ui-tooltip-shadow": shadow.tooltip,
    "ui-menu-filter": menu.filter,
    "ui-menu-width": menu.minWidth,
    "ui-menu-row": control.heights.default,
    "ui-menu-icon": control.icons.default,
    "ui-menu-indicator": control.icons.default,
    "ui-menu-item-gutter": t.spacing.inline,
    "ui-menu-item-gap": t.spacing.inline,
    "ui-menu-padding": t.spacing.detail,
    "ui-menu-divider-margin": menu.divider.margin,
    "ui-popup-ring": overlay.popupRing,
    "ui-overlay-border": overlay.border,
    "ui-dialog-width": overlay.dialogWidth,
    "ui-dialog-gutter": overlay.dialogGutter,
    "ui-choice-border": choice.border,
    "ui-choice-hover": choice.hover,
    "ui-radio-selected": choice.radioSelected,
    "ui-radio-mark": choice.radioMark,
    "ui-radio": choice.radio,
    "ui-radio-indicator": choice.radioIndicator,
    "ui-radio-gap": choice.radioGap,
    "ui-check": choice.check,
    "ui-check-radius": choice.checkRadius,
    "ui-row-height": table.rowHeight,
    "ui-section-height": table.sectionHeight,
    "_menu-max": menu.maxWidth === "none" ? "100vw" : menu.maxWidth,
    "_list-shadow": stackShadow(shadow.menu),
    "_menu-shadow": stackShadow(menu.shadow),
    "_submenu-shadow": stackShadow(menu.submenu.shadow),
  }
  for (const [key, value] of Object.entries(t.color))
    values[palette.has(key) ? kebab(key) : "ui-" + kebab(key).replace(/-foreground$/, "-fg")] =
      value
  for (const name of ["success", "warning", "danger"] as const) {
    const ramp = t.intent[name]
    values[name + "-foreground"] = ramp.onSolid
    for (const key of ["hover", "pressed", "tint", "highlight", "border"] as const)
      values[name + "-" + key] = ramp[key]
  }
  for (const [key, value] of Object.entries(radius))
    if (!["sm", "md", "base"].includes(key)) values["ui-" + kebab(key) + "-radius"] = value
  for (const [key, value] of Object.entries(t.spacing)) values["ui-space-" + key] = value
  for (const [key, value] of Object.entries({ ...t.motion, ...t.interaction }))
    values["ui-" + kebab(key)] = value
  for (const size of sizes)
    values["ui-control" + (size === "default" ? "" : "-" + size)] = control.heights[size]
  if (card.frame.mode === "ring")
    values["_card-ring"] =
      `0 0 0 ${card.frame.ringWidth} ${card.frame.ringColor}${shadowList(card.frame.shadow)}`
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
  const { button, actionMenu } = t.components
  return {
    values,
    components: bind({ button, field, picker, card, actionMenu }, "_ui"),
    intent: bind(t.intent, "_intent"),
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
  const base = root
    ? ["color-scheme: light;"]
    : [
        "font-family: var(--ui-sans);",
        "font-size: var(--ui-body-text);",
        "line-height: var(--ui-body-leading);",
        "font-weight: var(--ui-weight);",
        "color: var(--foreground);",
      ]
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

function controls({ components: { button, field, picker }, intent }: Tokens) {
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
      const b = button.sizes[size],
        f = field.sizes[size]
      const inset =
        button.iconInset.mode === "asymmetric" ? (button.iconInset[size] ?? b.gutter) : b.gutter
      return `
  .ui-control-${size} {
    --control-size: var(--ui-control${size === "default" ? "" : "-" + size});
    --control-icon: var(--ui-icon${size === "xs" ? "-sm" : size === "lg" ? "-lg" : ""});
  }
  .ui-button.ui-control-${size} {
    --ui-control-gutter: ${b.gutter};
    --ui-action-radius: ${b.radius};
    &:not(.ui-control-icon) {
      --ui-control-gap: ${b.gap};
      --ui-control-text: ${b.fontSize};
      --control-icon: ${b.labeledIconSize};
      &:has(> [data-icon="inline-start"]) { padding-inline-start: ${inset}; }
      &:has(> [data-icon="inline-end"]) { padding-inline-end: ${inset}; }
    }
  }
  :is(.ui-field, [data-slot="native-select-wrapper"]).ui-control-${size} {
    --ui-field-radius: ${size === "sm" ? picker.compactFieldRadius : f.radius};
    --ui-field-gutter: ${f.gutter};
    --ui-field-gap: ${f.gap};
    --ui-field-text: ${f.textSize};
    --ui-field-icon: ${f.iconSize};
    --ui-picker-radius: ${size === "sm" ? picker.compactRadius : "var(--_picker-radius)"};
    --ui-picker-gutter: ${size === "default" ? "var(--ui-control-gutter)" : picker.gutter};
    --ui-picker-gap: ${size === "default" ? "var(--ui-control-gap)" : picker.gap};
    --ui-picker-text: ${size === "default" ? "var(--ui-control-text)" : size === "xs" ? f.textSize : picker.textSize};
  }`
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
  return `
  .ui-button {
    border: ${b.borderWidth} solid transparent;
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
    &:not(.ui-outline) { border-width: ${b.nonOutlineBorderWidth}; }
    &.ui-control-default { border-width: ${b.defaultBorderWidth}; }
    &:is(.ui-solid, .ui-soft) { background-clip: ${b.filledBackgroundClip}; }
    &.ui-solid {
      color: var(--on-intent, var(--ui-action-fg));
      background-color: var(--intent, var(--ui-action));
      box-shadow: ${b.solidShadow};
      &:not(.ui-neutral, .ui-danger, .ui-success, .ui-warning) { box-shadow: ${b.solidAccentShadow}; }
      &:is(:hover, [aria-expanded="true"]) { background-color: var(--intent-hover, var(--ui-action-hover)); }
      &:active { background-color: var(--intent-pressed, var(--ui-action-active)); }
    }
    &.ui-soft {
      border-color: var(--ui-control-border);
      background-color: var(--intent-tint, var(--secondary));
      color: var(--intent-ink, var(--secondary-foreground));
      box-shadow: ${b.softShadow};
      &:is(:hover, [aria-expanded="true"]) { background-color: var(--intent-highlight, var(--control-hover)); }
      &.ui-danger {
        border-color: ${b.softDanger.borderColor};
        background-clip: ${b.softDanger.backgroundClip};
        box-shadow: ${b.softDanger.shadow};
      }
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
      &:is(:hover, [aria-expanded="true"]) { color: var(--intent-ink, ${b.ghostHoverInkFallback}); }
    }
    &:is(.ui-ghost, .ui-outline):is(:hover, [aria-expanded="true"]) { background-color: var(--intent-tint, var(--accent)); }
    &.ui-link {
      color: var(--intent-ink, var(--ui-link));
      text-underline-offset: 0.2em;
      &:hover { text-decoration: underline; }
    }
  }
  ${outline.mode === "inset" ? `.ui-button-group > .ui-button.ui-outline { border: ${outline.strokeWidth} solid var(--outline-color); box-shadow: none; }` : ""}
  `
}

function fieldRules({ field: { frame: f, restBorder }, picker }: Tokens["components"]) {
  const focus =
    f.mode === "border"
      ? `border-color: ${f.focusBorderColor}; box-shadow: 0 0 0 var(--ui-field-ring) ${f.focusRingColor};`
      : `box-shadow: inset 0 0 0 ${f.strokeWidth} ${f.focusColor};`
  const invalid =
    f.mode === "border"
      ? `border-color: ${f.invalidBorderColor}; box-shadow: 0 0 0 var(--ui-field-ring) ${f.invalidRingColor};`
      : `box-shadow: inset 0 0 0 ${f.strokeWidth} ${f.invalidColor};`
  const pickerFocus =
    picker.frame.mode === "painted" && f.mode === "border"
      ? `box-shadow: 0 0 0 var(--ui-field-ring) ${f.focusRingColor};`
      : focus
  const pickerInvalid =
    picker.frame.mode === "painted" && f.mode === "border"
      ? `box-shadow: 0 0 0 var(--ui-field-ring) ${f.invalidRingColor};`
      : invalid
  return `
  .ui-field-text { font-size: var(--ui-field-text, var(--ui-text)); }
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
    outline: none;
    transition-property: border-color, background-color;
    transition-duration: var(--ui-feedback-duration);
    transition-timing-function: var(--ui-ease-feedback);
    ${
      f.mode === "border"
        ? `
    border: ${f.borderWidth} solid ${f.borderColor};
    box-shadow: none;
    &.ui-control-default { border-width: ${f.defaultBorderWidth}; }
    &:not(:hover, :focus-within, [aria-invalid="true"], :has([aria-invalid="true"])) { border-color: ${restBorder}; }
    &:hover:not(:disabled, :has(:disabled), :focus-within, [aria-invalid="true"], :has([aria-invalid="true"])) { border-color: ${f.hoverBorderColor}; }`
        : `
    border: 0 solid transparent;
    box-shadow: inset 0 0 0 ${f.strokeWidth} ${f.restColor};
    &:where(:hover:not(:disabled, :has(:disabled))) { box-shadow: inset 0 0 0 ${f.strokeWidth} ${f.hoverColor}; }`
    }
  }
  :is(.ui-entry, .ui-field-group) {
    &:focus-visible, &:has([data-slot="input-group-control"]:focus-visible):not(:has([popover] [data-slot="input-group-control"]:focus-visible)), &:has(> :focus-visible) { ${focus} }
    &[aria-invalid="true"], &:has([data-slot][aria-invalid="true"]):not(:has([popover] [data-slot][aria-invalid="true"])), &:has(> [aria-invalid="true"]) { ${invalid} }
  }
  .ui-picker {
    &:focus-visible, &:has(> :focus-visible) { ${pickerFocus} }
    &[aria-invalid="true"], &:has(> [aria-invalid="true"]) { ${pickerInvalid} }
  }
  .ui-field:is([aria-invalid="true"], :has(> [aria-invalid="true"])):is(:focus-visible, :has(> :focus-visible)) {
    outline: var(--ui-focus-width) solid var(--ring);
    outline-offset: var(--ui-focus-offset);
  }
  .ui-toolbar .ui-field:not([aria-invalid="true"], :has([aria-invalid="true"])):is(:focus-visible, :has([data-slot="input-group-control"]:focus-visible):not(:has([popover] [data-slot="input-group-control"]:focus-visible))) {
    ${f.mode === "border" ? `box-shadow: inset 0 0 0 var(--ui-field-ring) ${f.focusRingColor};` : focus}
  }
  `
}

function pickerRules(p: Tokens["components"]["picker"]) {
  const frame = p.frame,
    layout = p.largeLayout,
    caret = p.caret
  const width = frame.mode === "painted" ? frame.strokeWidth : frame.borderWidth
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
    --picker-duration: ${frame.duration};
    &:is(:hover, :active):not(:disabled, :has(> :disabled)) {
      --picker-fill: ${frame.hover.background};
      --picker-edge: ${frame.hover.strokeColor};
      --picker-duration: ${frame.hover.duration};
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
    color: ${frame.foreground};
    text-rendering: ${p.textRendering};
    &.ui-control-default { font-weight: ${p.defaultFontWeight}; }
    &:not(.ui-control-default) { font-weight: ${p.nonDefaultFontWeight}; }
    &:is(.ui-control-sm, .ui-control-lg) { padding-block: ${p.alternatePaddingBlock}; }
    &[data-placeholder] { --muted-foreground: ${p.placeholderColor}; color: ${p.placeholderColor}; }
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
    border: ${width} solid ${frame.borderColor};
    background: ${frame.background};
    transition-property: border-color, background-color;
    transition-duration: var(--ui-feedback-duration);
    transition-timing-function: var(--ui-ease-feedback);
    &:not(:focus-visible, [aria-invalid="true"]) { box-shadow: ${frame.shadow}; }
    &:hover:not(:disabled) { background-color: ${frame.hoverBackground}; }`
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
    background-color: ${frame.background};
    color: ${frame.foreground};
    border-radius: ${frame.radius};
    ${
      frame.mode === "ring"
        ? `
    outline: none;
    outline-offset: 0;
    box-shadow: var(--_card-ring);`
        : `
    outline: ${frame.strokeWidth} solid ${frame.strokeColor};
    outline-offset: calc(-1 * ${frame.strokeWidth});
    box-shadow: ${frame.shadow};`
    }
  }`
}

function menuRules(m: Tokens["components"]["actionMenu"]) {
  const { item, divider, label, motion, submenu } = m
  return `
  .ui-menu {
    border-radius: var(--ui-popup-radius);
    background-color: var(--ui-menu-surface);
    backdrop-filter: var(--ui-menu-filter);
    --tw-shadow: var(--_list-shadow);
    box-shadow: var(--tw-ring-shadow, 0 0 transparent), var(--tw-shadow);
  }
  .ui-action-menu {
    --ui-menu-surface: ${m.surface};
    --ui-menu-shadow: ${m.shadow};
    --tw-shadow: var(--_menu-shadow);
    --ui-menu-highlight: ${m.highlight};
    --ui-menu-highlight-inset: ${m.highlightInset};
    --ui-menu-gutter: ${m.gutter};
    --ui-menu-row: ${m.rowHeight};
    --ui-menu-icon: ${m.iconSize};
    --ui-menu-indicator: ${m.indicatorSize};
    --ui-menu-item-gutter: ${m.itemGutter};
    --ui-menu-item-gap: ${m.itemGap};
    --ui-menu-padding: ${m.padding};
    --ui-menu-divider-margin: ${m.divider.margin};
    --ui-popup-radius: ${m.radius};
    --ui-popup-ring: ${m.ringWidth};
    --ui-menu-radius: ${m.itemRadius};
    --popover-foreground: ${m.foreground};
    --accent-foreground: ${m.focusForeground};
    --muted-foreground: ${m.mutedForeground};
    border: ${m.strokeWidth} solid ${m.strokeColor};
    width: ${m.width};
    min-width: min(${m.minWidth}, var(--available-width, 100vw));
    max-width: min(var(--_menu-max), var(--available-width, 100vw));
    scroll-padding-block: ${m.scrollPaddingBlock};
    scrollbar-width: ${m.scrollbarWidth};
    padding: ${m.padding};
    color: ${m.foreground};
    ${
      motion.mode === "animate"
        ? `
    @media (prefers-reduced-motion: no-preference) {
      &:not(.ui-submenu) {
        transition: scale ${motion.duration} var(--ui-ease-overlay), opacity ${motion.duration} var(--ui-ease-overlay);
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
      &.ui-align-submenu[data-align="start"] { top: ${submenu.alignment === "firstRow" ? `calc(-1 * (var(--ui-menu-gutter) + ${m.strokeWidth}))` : "auto"}; }
      &.ui-join-submenu[data-side="right"] { right: ${submenu.overlap}; }
      &.ui-join-submenu[data-side="left"] { left: ${submenu.overlap}; }
    }
    ${label.layout === "flushFirst" ? "&:has(> .ui-menu-label:first-child, > :first-child > .ui-menu-label:first-child) { padding-top: 0; }" : ""}
    & .ui-menu-label {
      height: ${label.height};
      padding: ${label.paddingBlock} var(--ui-menu-item-gutter);
      font: ${label.font};
      color: var(--muted-foreground);
    }
    & .ui-menu-divider {
      height: ${divider.height};
      margin: ${divider.margin};
      ${
        divider.layout === "line"
          ? `padding-top: 0; background: ${divider.color};`
          : `
      padding-top: ${divider.inset};
      background: transparent;
      &::after { content: ""; display: block; border-bottom: ${m.strokeWidth} solid ${divider.strokeColor}; }`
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
      font: ${item.font};
      white-space: ${item.whiteSpace};
      padding-block: ${item.paddingBlock};
      &:not(.ui-menu-choice-end) { padding-inline-end: ${item.paddingEnd}; }
      &[data-variant="destructive"] {
        color: ${item.destructiveColor};
        --ui-menu-highlight: ${item.destructiveHighlight};
      }
      &[data-disabled] { color: ${item.disabledColor}; }
      &:not([data-variant="destructive"]) svg { color: ${item.iconColor}; }
      &:not([data-popup-open]) > .ui-menu-arrow { color: ${item.arrow.color}; }
      &[data-popup-open] > .ui-menu-arrow { color: ${item.arrow.openColor}; }
      & .ui-menu-check { --ui-icon-stroke: ${item.check.strokeWidth}; }
      &.ui-menu-choice-end .ui-menu-check { margin-inline-end: ${item.check.marginEnd}; }
      &:is(:focus, [data-highlighted]):not([data-disabled], [data-variant="destructive"]) svg { color: ${item.focusIconColor}; }
      &[data-popup-open]:not(:focus) { --ui-menu-highlight: ${item.openParentHighlight}; }
      &:is(:focus, [data-highlighted], [data-popup-open], [data-open]):not([data-disabled]) {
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

export function translateProfile(
  profile: Profile,
  { scope = "root", validate = true }: TranslateOptions = {},
): string {
  if (!scope.trim()) throw new TypeError("Design system scope cannot be empty")
  const root = scope === "root"
  const escaped = scope.replace(/[^\w-]/gu, (ch) => "\\" + ch.codePointAt(0)!.toString(16) + " ")
  const selector = root ? ":root" : `[data-design-system="${escaped}"]`
  const { light, dark } = resolveProfile(profile, validate)
  const one = tokens(light["1x"])
  const base = baseRules(
    selector,
    root,
    one,
    tokens(dark["1x"]),
    tokens(light["2x"]),
    tokens(dark["2x"]),
  )
  const c = one.components
  const rules =
    controls(one) +
    buttonRules(c.button) +
    pickerRules(c.picker) +
    fieldRules(c) +
    cardRules(c.card) +
    menuRules(c.actionMenu) +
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

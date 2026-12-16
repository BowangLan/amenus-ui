// Public roles are independent of the installed profiles. Keep the type map
// exhaustive so accidentally deleting a neutral default also fails validation.
export const contract = {
  color: [
    "--background",
    "--foreground",
    "--card",
    "--card-foreground",
    "--popover",
    "--popover-foreground",
    "--primary",
    "--primary-foreground",
    "--primary-hover",
    "--primary-active",
    "--secondary",
    "--secondary-foreground",
    "--muted",
    "--muted-foreground",
    "--accent",
    "--accent-foreground",
    "--destructive",
    "--danger-solid",
    "--success",
    "--success-solid",
    "--warning",
    "--warning-solid",
    "--border",
    "--input",
    "--ring",
    "--control-hover",
    "--selected",
    "--icon",
    "--chart-1",
    "--chart-2",
    "--chart-3",
    "--chart-4",
    "--chart-5",
    "--sidebar",
    "--sidebar-foreground",
    "--sidebar-primary",
    "--sidebar-primary-foreground",
    "--sidebar-accent",
    "--sidebar-accent-foreground",
    "--sidebar-border",
    "--sidebar-ring",
    "--ui-control-border",
    "--ui-action",
    "--ui-action-hover",
    "--ui-action-active",
    "--ui-action-fg",
    "--ui-ghost-fg",
    "--ui-link",
    "--ui-field",
    "--ui-field-hover",
    "--ui-field-focus",
    "--ui-placeholder",
    "--ui-combobox-chips-hover",
    "--ui-combobox-search-border",
    "--ui-choice-border",
    "--ui-choice-hover",
    "--ui-radio-selected",
    "--ui-radio-mark",
    "--ui-slider-track",
    "--ui-slider-range",
    "--ui-switch-thumb",
    "--ui-switch-thumb-checked",
    "--ui-control-thumb",
    "--ui-scrollbar",
    "--ui-scrollbar-hover",
    "--ui-scrollbar-active",
    "--ui-backdrop",
    "--ui-menu-surface",
    "--ui-tooltip",
    "--ui-tooltip-fg",
    "--ui-content-border",
    "--ui-row-hover",
    "--ui-sidebar-item-fg",
    "--ui-sidebar-hover",
    "--ui-sidebar-icon",
    "--ui-sidebar-label-fg",
    "--ui-message",
    "--ui-message-fg",
    "--ui-message-hover",
    "--ui-composer-surface",
  ],
  "box-shadow": [
    "--control-shadow",
    "--popup-shadow",
    "--ui-dialog-shadow",
    "--ui-menu-shadow",
    "--ui-tooltip-shadow",
    "--ui-sidebar-shadow",
  ],
  nonnegative: [
    "--radius",
    "--ui-radius-sm",
    "--ui-radius-md",
    "--ui-control-gutter",
    "--ui-control-gap",
    "--ui-control-radius",
    "--ui-action-radius",
    "--ui-picker-radius",
    "--ui-popup-trigger-radius",
    "--ui-toggle-radius",
    "--ui-tab-radius",
    "--ui-navigation-radius",
    "--ui-button-group-radius",
    "--ui-field-radius",
    "--ui-field-gutter",
    "--ui-field-gap",
    "--ui-picker-gutter",
    "--ui-picker-gap",
    "--ui-field-ring",
    "--ui-radio-gap",
    "--ui-check-radius",
    "--ui-alert-gap",
    "--ui-avatar-overlap",
    "--ui-avatar-ring",
    "--ui-panel-radius",
    "--ui-dialog-gutter",
    "--ui-dialog-radius",
    "--ui-popup-radius",
    "--ui-popup-ring",
    "--ui-menu-item-gutter",
    "--ui-menu-item-gap",
    "--ui-menu-padding",
    "--ui-menu-radius",
    "--ui-content-border-width",
    "--ui-sidebar-inset",
    "--ui-sidebar-border",
    "--ui-sidebar-radius",
    "--ui-sidebar-gutter",
    "--ui-sidebar-gap",
    "--ui-sidebar-start",
    "--ui-sidebar-end",
    "--ui-composer-radius",
    "--ui-composer-gutter",
  ],
  "font-family": ["--ui-sans", "--ui-mono"],
  positive: [
    "--ui-text-xs",
    "--ui-text",
    "--ui-body-text",
    "--ui-space-detail",
    "--ui-space-tight",
    "--ui-space-inline",
    "--ui-space-row",
    "--ui-space-group",
    "--ui-space-section",
    "--ui-space-display",
    "--ui-control-xs",
    "--ui-control-sm",
    "--ui-control",
    "--ui-control-lg",
    "--ui-control-text",
    "--ui-icon",
    "--ui-icon-sm",
    "--ui-icon-lg",
    "--ui-item-icon",
    "--ui-focus-width",
    "--ui-field-icon",
    "--ui-picker-caret-width",
    "--ui-radio",
    "--ui-radio-indicator",
    "--ui-check",
    "--ui-badge-icon",
    "--ui-avatar-text",
    "--ui-avatar-text-sm",
    "--ui-avatar-text-lg",
    "--ui-avatar-sm",
    "--ui-avatar",
    "--ui-avatar-lg",
    "--ui-badge",
    "--ui-key",
    "--ui-dialog-width",
    "--ui-menu-width",
    "--ui-menu-row",
    "--ui-menu-icon",
    "--ui-menu-indicator",
    "--ui-row-height",
    "--ui-section-height",
    "--ui-toolbar-height",
    "--ui-sidebar-width",
    "--ui-sidebar-row",
    "--ui-sidebar-icon-size",
    "--ui-sidebar-label",
    "--ui-reading-width",
    "--ui-chat-text",
  ],
  "line-height": [
    "--ui-text-xs-leading",
    "--ui-leading",
    "--ui-body-leading",
    "--ui-control-leading",
    "--ui-chat-leading",
  ],
  "font-weight": ["--ui-weight", "--ui-medium", "--ui-semibold", "--ui-sidebar-weight"],
  duration: ["--ui-feedback-duration", "--ui-overlay-duration", "--ui-row-hover-duration"],
  length: ["--ui-focus-offset"],
  cursor: ["--ui-cursor"],
  filter: ["--ui-menu-filter"],
  margin: ["--ui-menu-divider-margin"],
  width: ["--ui-message-width"],
}

// A size variant may reuse its neighbour's value. Compare computed lengths,
// not the numbers in the source, which may use different units or calc().
export const scales = [
  ["--ui-control-xs", "--ui-control-sm", "--ui-control", "--ui-control-lg"],
  ["--ui-icon-sm", "--ui-icon", "--ui-icon-lg"],
  ["--ui-avatar-sm", "--ui-avatar", "--ui-avatar-lg"],
  ["--ui-avatar-text-sm", "--ui-avatar-text", "--ui-avatar-text-lg"],
  ["--ui-text-xs", "--ui-text"],
  ["--ui-weight", "--ui-medium", "--ui-semibold"],
  ["--ui-radio-indicator", "--ui-radio"],
  [
    "--ui-space-detail",
    "--ui-space-tight",
    "--ui-space-inline",
    "--ui-space-row",
    "--ui-space-group",
    "--ui-space-section",
    "--ui-space-display",
  ],
]

// Runs inside a blank Chromium document. No recipes, component DOM, generated
// globals, other profiles or app styles can supply missing dependencies.
export function checkScheme({ id, scheme, contract, scales }) {
  const root = document.documentElement
  root.className = scheme
  if (id) root.dataset.designSystem = id
  else delete root.dataset.designSystem
  const style = getComputedStyle(root)
  const errors = []
  if (style.colorScheme !== scheme) errors.push(`expected color-scheme: ${scheme}`)

  // Resolve each custom property before testing the CSS grammar. CSS.supports
  // alone accepts var() even for cycles, missing references and type errors.
  const probe = document.createElement("div")
  document.body.append(probe)
  const computed = getComputedStyle(probe)
  const values = new Map()
  function measure(property, value) {
    probe.style.setProperty(property, value)
    return computed.getPropertyValue(property)
  }
  function valid(name, type, value) {
    if (/^(inherit|initial|unset|revert|revert-layer)$/i.test(value)) return false
    switch (type) {
      case "positive":
      case "nonnegative":
      case "length": {
        // outline-offset accepts a single signed length (no auto or %).
        // margin-left preserves fractional pixels and negative calc() results.
        if (!CSS.supports("outline-offset", value)) return false
        const px = parseFloat(measure("margin-left", value))
        values.set(name, px)
        return (
          Number.isFinite(px) && (type === "length" || (type === "positive" ? px > 0 : px >= 0))
        )
      }
      case "width":
        return CSS.supports("margin-left", value) && parseFloat(measure("margin-left", value)) > 0
      case "duration": {
        if (!CSS.supports("transition-duration", value)) return false
        const time = measure("transition-delay", value)
        return !time.includes(",") && parseFloat(time) >= 0
      }
      case "line-height":
        return (
          value === "normal" || (CSS.supports(type, value) && parseFloat(measure(type, value)) > 0)
        )
      case "font-weight":
        if (!CSS.supports(type, value)) return false
        values.set(name, Number(measure(type, value)))
        return true
      case "color":
        if (!CSS.supports("color", value)) return false
        values.set(name, measure("background-color", value))
        return true
      default:
        return CSS.supports(type, value)
    }
  }
  for (const [type, names] of Object.entries(contract)) {
    for (const name of names) {
      const value = style.getPropertyValue(name).trim()
      if (!value) errors.push(`${name} missing or unresolved`)
      else if (!valid(name, type, value)) errors.push(`${name} expected ${type}, got ${value}`)
    }
  }
  // Profile-private dependencies can be used only by component refinements.
  // Inspect active base rules so a dark-only or high-density alias is checked
  // where it is declared without requiring it in unrelated environments.
  const known = new Set(Object.values(contract).flat())
  function checkAliases(rules) {
    for (const rule of rules) {
      if (rule instanceof CSSLayerBlockRule && rule.name !== "base") continue
      if (rule instanceof CSSMediaRule && !matchMedia(rule.conditionText).matches) continue
      if (rule instanceof CSSSupportsRule && !CSS.supports(rule.conditionText)) continue
      if (rule instanceof CSSStyleRule) {
        if (!root.matches(rule.selectorText.replaceAll("&", ":root"))) continue
        for (const name of rule.style) {
          if (!name.startsWith("--") || known.has(name)) continue
          if (!style.getPropertyValue(name).trim()) errors.push(`${name} missing or unresolved`)
          known.add(name)
        }
      }
      if (rule.cssRules) checkAliases(rule.cssRules)
    }
  }
  checkAliases(document.styleSheets[0].cssRules)
  probe.remove()
  for (const scale of scales) {
    for (let i = 1; i < scale.length; i++) {
      const a = scale[i - 1]
      const b = scale[i]
      if (values.get(a) > values.get(b)) {
        errors.push(`expected ${a} (${values.get(a)}) <= ${b} (${values.get(b)})`)
      }
    }
  }

  // Let the browser convert modern color spaces to sRGB and composite alpha
  // over the actual surface before comparing relative luminance.
  const canvas = document.createElement("canvas")
  canvas.width = canvas.height = 1
  const ctx = canvas.getContext("2d", { willReadFrequently: true })
  function paint(color) {
    ctx.fillStyle = color
    ctx.fillRect(0, 0, 1, 1)
    const [r, g, b] = Array.from(ctx.getImageData(0, 0, 1, 1).data, (byte) => {
      const c = byte / 255
      return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
    })
    return 0.2126 * r + 0.7152 * g + 0.0722 * b
  }
  for (const [foreground, surface, minimum] of [
    ["--foreground", "--background", 4.5],
    ["--card-foreground", "--card", 4.5],
    ["--popover-foreground", "--popover", 4.5],
    ["--sidebar-foreground", "--sidebar", 4.5],
    // Regression floors for action and focus colors. These token-level
    // checks cannot certify contrast for rendered controls or focus states.
    ["--ring", "--background", 2],
    ["--primary-foreground", "--primary", 3],
    ["--ui-action-fg", "--ui-action", 3],
  ]) {
    if (!values.has(foreground) || !values.has(surface) || !values.has("--background")) continue
    paint(scheme === "light" ? "white" : "black")
    if (surface !== "--background") paint(values.get("--background"))
    const bg = paint(values.get(surface))
    const fg = paint(values.get(foreground))
    const ratio = (Math.max(bg, fg) + 0.05) / (Math.min(bg, fg) + 0.05)
    if (ratio < minimum)
      errors.push(`${foreground} on ${surface} contrast ${ratio.toFixed(2)}:1 below ${minimum}:1`)
  }
  for (const name of ["--ui-switch-thumb", "--ui-switch-thumb-checked", "--ui-control-thumb"]) {
    if (!values.has(name)) continue
    ctx.clearRect(0, 0, 1, 1)
    paint(values.get(name))
    if (!ctx.getImageData(0, 0, 1, 1).data[3]) errors.push(`${name} is fully transparent`)
  }
  return errors
}

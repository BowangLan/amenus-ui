import type { ResolvedTokens as Tokens } from "#system/resolve"
import { defineRecipe, token } from "#system/recipes/define"

const button = ".ui-button"
const inline = '[data-slot="inline-button"]'
const picker = '[data-slot="picker-button"]'
const swatch = '[data-slot="swatch-button"]'

export const buttonRecipe = defineRecipe({
  slots: {
    button: {
      selector: button,
      base: [
        ["display", "inline-flex"],
        ["flex-shrink", "0"],
        ["align-items", "center"],
        ["justify-content", "center"],
        ["font-weight", token("--ui-medium")],
        ["white-space", "nowrap"],
        ["user-select", "none"],
      ],
    },
    inline: {
      selector: inline,
      base: [
        ["cursor", token("--ui-cursor")],
        ["border-radius", token("--ui-radius-sm")],
        ["text-underline-offset", "4px"],
        ["outline-style", "none"],
      ],
    },
    picker: {
      selector: picker,
      base: [
        ["display", "flex"],
        ["width", "100%"],
        ["min-width", "0"],
        ["align-items", "center"],
        ["gap", token("--ui-field-gap")],
        ["text-align", "start"],
        ["white-space", "nowrap"],
        ["user-select", "none"],
      ],
    },
    swatch: {
      selector: swatch,
      base: [
        ["display", "flex"],
        ["flex", "1"],
        ["cursor", token("--ui-cursor")],
        ["flex-direction", "column"],
        ["align-items", "center"],
        ["justify-content", "space-between"],
        ["padding-block", "calc(var(--spacing) * 3)"],
        ["user-select", "none"],
      ],
    },
    swatchLabel: {
      selector: '[data-slot="swatch-button-label"]',
      base: [
        ["rotate", "180deg"],
        ["font-family", token("--ui-mono")],
        ["font-size", token("--ui-text-xs")],
        ["line-height", token("--ui-text-xs-leading")],
        ["font-weight", token("--ui-medium")],
        ["writing-mode", "vertical-rl"],
      ],
    },
    placeholder: {
      selector: '[data-slot="picker-button-placeholder"]',
      base: [["color", token("--ui-placeholder")]],
    },
  },
  variants: {},
  defaults: {},
  states: [
    { selector: `${button}:disabled`, declarations: [["pointer-events", "none"]] },
    {
      layer: "states",
      selector: `${button}[aria-invalid="true"]`,
      declarations: [["border-color", token("--destructive")]],
    },
    {
      selector: `${button} svg`,
      declarations: [
        ["pointer-events", "none"],
        ["flex-shrink", "0"],
      ],
    },
    {
      selector: `${inline}:focus-visible`,
      declarations: [["box-shadow", "0 0 0 var(--ui-focus-width) var(--ring)"]],
    },
    { selector: `${picker}:disabled`, declarations: [["cursor", "not-allowed"]] },
    {
      selector: `${picker} > svg`,
      declarations: [
        ["width", token("--ui-field-icon")],
        ["height", token("--ui-field-icon")],
        ["flex-shrink", "0"],
        ["color", token("--muted-foreground")],
      ],
    },
    {
      selector: `${swatch}:focus-visible`,
      declarations: [
        ["outline-style", "solid"],
        ["outline-width", "2px"],
        ["outline-offset", "-4px"],
      ],
    },
    {
      selector: `${swatch} > svg`,
      declarations: [
        ["width", "calc(var(--spacing) * 4)"],
        ["height", "calc(var(--spacing) * 4)"],
        ["opacity", "0"],
      ],
    },
    { selector: `${swatch}:is(:hover, :focus-visible) > svg`, declarations: [["opacity", "1"]] },
    {
      selector: `${swatch} > svg`,
      media: "(prefers-reduced-motion: no-preference)",
      declarations: [
        ["transition-property", "opacity"],
        ["transition-timing-function", "var(--default-transition-timing-function)"],
        ["transition-duration", "var(--default-transition-duration)"],
      ],
    },
  ],
})

export function renderProfileButton(b: Tokens["components"]["button"]) {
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

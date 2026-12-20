import { defineRecipe, token } from "#system/recipes/define"

const smallText = [
  ["font-size", token("--ui-text")],
  ["line-height", "1.5"],
] as const
const flex = [
  ["display", "flex"],
  ["align-items", "center"],
] as const
const row = '[data-slot="accordion-trigger"]'
const compact = '[data-slot="accordion"][data-compact]'
const chevron = '[data-slot="accordion-trigger-icon"]'
const panel = '[data-slot="accordion-content"]'
const body = '[data-slot="accordion-body"]'
const icon = '[data-slot="collapsible-chevron"]'
const heading = '[data-slot="collapsible-trigger"][data-collapse-heading]'
const motion = "(prefers-reduced-motion: no-preference)"
const step = (n: number) => `calc(var(--spacing) * ${n})`
const ring = "0 0 0 1px var(--ring)"
const border = "var(--ui-content-border-width) solid var(--ui-content-border)"

export const accordionRecipe = defineRecipe({
  slots: {
    root: {
      selector: '[data-slot="accordion"]',
      base: [
        ["display", "flex"],
        ["width", "100%"],
        ["flex-direction", "column"],
      ],
    },
    header: { selector: '[data-slot="accordion-header"]', base: [["display", "flex"]] },
    trigger: {
      selector: row,
      base: [
        ...flex,
        ...smallText,
        ["position", "relative"],
        ["flex", "1"],
        ["justify-content", "space-between"],
        ["min-height", step(9)],
        ["border-radius", token("--radius")],
        ["border", "1px solid transparent"],
        ["padding-inline", token("--ui-space-inline")],
        ["padding-block", token("--ui-space-tight")],
        ["text-align", "left"],
        ["font-weight", token("--ui-medium")],
        ["outline-style", "none"],
        [
          "transition-property",
          "color, background-color, border-color, outline-color, text-decoration-color, fill, stroke, --tw-gradient-from, --tw-gradient-via, --tw-gradient-to",
        ],
        ["transition-timing-function", "var(--tw-ease, var(--default-transition-timing-function))"],
        ["transition-duration", "var(--tw-duration, var(--default-transition-duration))"],
      ],
    },
    chevron: {
      selector: chevron,
      base: [
        ["pointer-events", "none"],
        ["flex-shrink", "0"],
        ["margin-left", "auto"],
        ["width", step(3.5)],
        ["height", step(3.5)],
        ["color", token("--muted-foreground")],
      ],
    },
    panel: {
      selector: panel,
      base: [...smallText, ["overflow", "hidden"], ["height", token("--accordion-panel-height")]],
    },
    body: {
      selector: body,
      base: [
        ["padding-inline", token("--ui-space-inline")],
        ["padding-top", token("--ui-space-detail")],
        ["padding-bottom", token("--ui-space-row")],
      ],
    },
  },
  variants: {},
  defaults: {},
  states: [
    {
      selector: '[data-slot="accordion-item"]:not(:last-child)',
      declarations: [["border-bottom", border]],
    },
    {
      selector: `${compact} ${row}`,
      declarations: [
        ["margin-inline", "calc(-1 * var(--ui-space-inline))"],
        ["gap", token("--ui-space-inline")],
        ["border-radius", token("--ui-navigation-radius")],
        ["padding-block", step(0.5)],
        ["text-align", "start"],
        ["min-height", token("--ui-menu-row")],
      ],
    },
    {
      selector: `${compact} ${row}`,
      media: "(pointer: coarse)",
      declarations: [["min-height", `max(var(--ui-menu-row), ${step(9)})`]],
    },
    {
      selector: `${row}:hover`,
      media: "(hover: hover)",
      declarations: [["background-color", token("--accent")]],
    },
    {
      selector: `${row}:focus-visible`,
      declarations: [
        ["border-color", token("--ring")],
        ["box-shadow", ring],
      ],
    },
    {
      selector: `${row}:focus-visible::after`,
      declarations: [
        ["content", '""'],
        ["border-color", token("--ring")],
      ],
    },
    {
      selector: `${row}[aria-disabled="true"]`,
      declarations: [
        ["pointer-events", "none"],
        ["opacity", ".5"],
      ],
    },
    { selector: `${row}[aria-expanded="true"] ${chevron}`, declarations: [["rotate", "180deg"]] },
    {
      selector: chevron,
      media: motion,
      declarations: [
        ["transition-property", "transform, translate, scale, rotate"],
        ["transition-duration", token("--ui-feedback-duration")],
      ],
    },
    {
      selector: `${panel}:is([data-ending-style], [data-starting-style])`,
      declarations: [["height", "0"]],
    },
    {
      selector: panel,
      media: motion,
      declarations: [
        ["transition-property", "height"],
        ["transition-duration", "200ms"],
        ["transition-timing-function", token("--ui-ease-overlay")],
      ],
    },
    {
      selector: `${compact} ${body}`,
      declarations: [
        ["padding-inline", "0"],
        ["padding-top", "0"],
        ["padding-bottom", token("--ui-space-group")],
        ["line-height", "1.625"],
        ["text-wrap", "pretty"],
        ["color", token("--muted-foreground")],
      ],
    },
    {
      selector: `${body} a`,
      declarations: [
        ["text-decoration-line", "underline"],
        ["text-decoration-color", "color-mix(in oklab, currentColor 40%, transparent)"],
        ["text-underline-offset", "4px"],
      ],
    },
    {
      selector: `${body} a:hover`,
      media: "(hover: hover)",
      declarations: [
        ["text-decoration-color", "currentColor"],
        ["color", token("--foreground")],
      ],
    },
    {
      selector: `${body} p:not(:last-child)`,
      declarations: [["margin-bottom", token("--ui-space-section")]],
    },
  ],
})

export const collapsibleRecipe = defineRecipe({
  slots: {
    chevron: {
      selector: icon,
      base: [
        ["margin-inline-start", "auto"],
        ["rotate", "-90deg"],
      ],
    },
    heading: {
      selector: heading,
      base: [
        ...flex,
        ["margin-bottom", step(0.5)],
        ["min-height", token("--ui-section-height")],
        ["width", "100%"],
        ["cursor", token("--ui-cursor")],
        ["justify-content", "space-between"],
        ["border-radius", token("--radius")],
        ["padding-inline", token("--ui-space-inline")],
        ["outline-style", "none"],
      ],
    },
  },
  variants: {},
  defaults: {},
  states: [
    { selector: `${icon}:where(:dir(rtl), [dir="rtl"] *)`, declarations: [["rotate", "90deg"]] },
    { selector: `[aria-expanded="true"] ${icon}`, declarations: [["rotate", "0deg"]] },
    {
      selector: icon,
      media: motion,
      declarations: [
        ["transition-property", "transform, translate, scale, rotate"],
        ["transition-duration", token("--ui-feedback-duration")],
      ],
    },
    { selector: `${heading}:focus-visible`, declarations: [["box-shadow", ring]] },
    {
      selector: `${heading} > ${icon}`,
      declarations: [
        ["width", step(4)],
        ["height", step(4)],
        ["color", token("--muted-foreground")],
      ],
    },
  ],
})

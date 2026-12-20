import { defineRecipe, token, type Declaration } from "#system/recipes/define"

const slot = (name: string) => `[data-slot="${name}"]`
const row = [
  ["display", "flex"],
  ["align-items", "center"],
] as const
const xs = [
  ["font-size", token("--ui-text-xs")],
  ["line-height", token("--ui-text-xs-leading")],
] as const
const muted = ["color", token("--muted-foreground")] as const
const size = (value: string): readonly Declaration[] => [
  ["width", value],
  ["height", value],
]
const kbd = slot("kbd")
const label = slot("label")
const marker = slot("marker")
const icon = 'svg:where(:not([class*="size-"]))'
const markerLine = [
  ["content", '""'],
  ["height", "1px"],
  ["min-width", "0"],
  ["flex", "1"],
  ["background-color", token("--border")],
] as const

export const contentPrimitivesRecipe = defineRecipe({
  slots: {
    kbd: {
      selector: kbd,
      base: [
        ["display", "inline-flex"],
        ["pointer-events", "none"],
        ["height", token("--ui-key")],
        ["width", "fit-content"],
        ["min-width", token("--ui-key")],
        ["align-items", "center"],
        ["justify-content", "center"],
        ["gap", token("--spacing")],
        ["border-radius", token("--ui-radius-sm")],
        ["border", "var(--ui-content-border-width) solid var(--input)"],
        ["background-color", token("--accent")],
        ["padding-inline", token("--spacing")],
        ["font-family", token("--ui-sans")],
        ["font-size", "11px"],
        ["line-height", "14px"],
        ["letter-spacing", ".01em"],
        ["font-weight", token("--ui-weight")],
        muted,
        ["user-select", "none"],
      ],
    },
    kbdGroup: {
      selector: slot("kbd-group"),
      base: [
        ["display", "inline-flex"],
        ["align-items", "center"],
        ["gap", token("--spacing")],
      ],
    },
    kbdHint: {
      selector: slot("kbd-hint"),
      base: [...row, ["justify-content", "center"], ["gap", token("--spacing")], ...xs, muted],
    },
    label: {
      selector: label,
      base: [
        ...row,
        ["gap", token("--ui-space-inline")],
        ["font-size", token("--ui-text")],
        ["line-height", "1.5"],
        ["font-weight", token("--ui-medium")],
        ["user-select", "none"],
      ],
    },
    marker: {
      selector: marker,
      base: [
        ...row,
        ["position", "relative"],
        ["min-height", "calc(var(--spacing) * 4)"],
        ["width", "100%"],
        ["gap", token("--ui-space-inline")],
        ["text-align", "left"],
        ["font-size", token("--ui-text")],
        ["line-height", token("--ui-leading")],
        muted,
      ],
    },
    markerIcon: {
      selector: slot("marker-icon"),
      base: [...size("calc(var(--spacing) * 4)"), ["flex-shrink", "0"]],
    },
    markerContent: {
      selector: slot("marker-content"),
      base: [
        ["min-width", "0"],
        ["overflow-wrap", "break-word"],
      ],
    },
  },
  variants: {
    variant: {
      slot: "marker",
      attribute: "data-variant",
      options: {
        default: [],
        separator: xs,
        border: [
          ["border-bottom", "1px solid var(--border)"],
          ["padding-bottom", "calc(var(--spacing) * 2)"],
        ],
      },
    },
  },
  defaults: { variant: "default" },
  states: [
    {
      selector: `${slot("tooltip-content")} ${kbd}`,
      declarations: [["color", token("--foreground")]],
    },
    { selector: `${kbd} ${icon}`, declarations: size("calc(var(--spacing) * 3)") },
    { selector: slot("kbd-hint"), media: "(pointer: coarse)", declarations: [["display", "none"]] },
    {
      selector: `.group[data-disabled="true"] ${label}`,
      declarations: [
        ["pointer-events", "none"],
        ["opacity", ".5"],
      ],
    },
    {
      selector: `.peer:disabled ~ ${label}`,
      declarations: [
        ["cursor", "not-allowed"],
        ["opacity", ".5"],
      ],
    },
    {
      selector: `${label}[data-variant="row"]`,
      declarations: [
        ["cursor", token("--ui-cursor")],
        ["gap", token("--ui-space-row")],
        ["border-radius", token("--ui-radius-md")],
      ],
    },
    {
      selector: `${label}[data-variant="choice"]`,
      declarations: [
        ["min-height", token("--ui-section-height")],
        ["cursor", token("--ui-cursor")],
        ["border-radius", token("--ui-field-radius")],
        ["border", "1px solid var(--border)"],
        ["padding-inline", token("--ui-space-group")],
      ],
    },
    {
      selector: `${label}[data-variant="choice"]:has([data-checked])`,
      declarations: [["border-color", token("--ui-radio-selected")]],
    },
    {
      selector: `${label}[data-variant="heading"]`,
      declarations: [
        ["font-size", "calc(var(--ui-text) + .125rem)"],
        ["font-weight", token("--ui-semibold")],
        ["line-height", "1.5"],
        ["letter-spacing", "-.015em"],
      ],
    },
    {
      selector: `${label}:is([data-variant="row"], [data-variant="heading"]) > svg`,
      declarations: [...size(token("--ui-item-icon")), muted],
    },
    {
      selector: `${label}[data-variant="row"] > ${slot("switch")}`,
      declarations: [["margin-inline-start", "auto"]],
    },
    {
      selector: `${marker} ${icon}, ${slot("marker-icon")} ${icon}`,
      declarations: size("calc(var(--spacing) * 4)"),
    },
    {
      selector: `a${marker}, ${slot("marker-content")} > a`,
      declarations: [
        ["text-decoration-line", "underline"],
        ["text-underline-offset", "calc(var(--spacing) * 3)"],
      ],
    },
    {
      selector: `a${marker}:hover, ${slot("marker-content")} > a:hover`,
      declarations: [["color", token("--foreground")]],
    },
    {
      selector: `${marker}[data-variant="separator"]::before`,
      declarations: [...markerLine, ["margin-right", token("--spacing")]],
    },
    {
      selector: `${marker}[data-variant="separator"]::after`,
      declarations: [...markerLine, ["margin-left", token("--spacing")]],
    },
    {
      selector: `${marker}[data-variant="separator"] ${slot("marker-content")}`,
      declarations: [
        ["flex", "none"],
        ["text-align", "center"],
      ],
    },
  ],
})

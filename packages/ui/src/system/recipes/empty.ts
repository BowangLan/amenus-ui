import { defineRecipe, token } from "#system/recipes/define"

const root = '[data-slot="empty"]'
const icon = '[data-slot="empty-icon"]'
const description = '[data-slot="empty-description"]'
const stack = [
  ["display", "flex"],
  ["flex-direction", "column"],
  ["align-items", "center"],
] as const
const smallText = [
  ["font-size", token("--ui-text")],
  ["line-height", token("--ui-leading")],
] as const
const step = (steps: number) => `calc(var(--spacing) * ${steps})`

export const emptyRecipe = defineRecipe({
  slots: {
    root: {
      selector: root,
      base: [
        ...stack,
        ["width", "100%"],
        ["min-width", "0"],
        ["flex", "1"],
        ["justify-content", "center"],
        ["gap", token("--ui-space-group")],
        ["border-radius", token("--ui-panel-radius")],
        ["border-style", "solid"],
        ["padding", token("--ui-space-display")],
        ["text-align", "center"],
        ["text-wrap", "balance"],
      ],
    },
    header: {
      selector: '[data-slot="empty-header"]',
      base: [
        ...stack,
        ["max-width", "var(--container-sm, 24rem)"],
        ["gap", token("--ui-space-inline")],
      ],
    },
    icon: {
      selector: icon,
      base: [
        ["display", "flex"],
        ["flex-shrink", "0"],
        ["margin-bottom", step(2)],
        ["align-items", "center"],
        ["justify-content", "center"],
      ],
    },
    title: {
      selector: '[data-slot="empty-title"]',
      base: [
        ...smallText,
        ["letter-spacing", "normal"],
        ["text-wrap", "balance"],
        ["font-weight", token("--ui-semibold")],
      ],
    },
    description: {
      selector: description,
      base: [...smallText, ["text-wrap", "pretty"], ["color", token("--muted-foreground")]],
    },
    content: {
      selector: '[data-slot="empty-content"]',
      base: [
        ...stack,
        ...smallText,
        ["width", "100%"],
        ["min-width", "0"],
        ["max-width", "var(--container-sm, 24rem)"],
        ["gap", token("--ui-space-row")],
        ["text-wrap", "balance"],
      ],
    },
  },
  variants: {
    variant: {
      slot: "icon",
      attribute: "data-variant",
      options: {
        default: [["background-color", "transparent"]],
        icon: [
          ["width", step(8)],
          ["height", step(8)],
          ["border-radius", token("--radius")],
          ["background-color", token("--muted")],
          ["color", token("--foreground")],
        ],
      },
    },
  },
  defaults: { variant: "default" },
  states: [
    {
      selector: `${root}[data-compact="true"]`,
      declarations: [
        ["gap", token("--ui-space-inline")],
        ["padding", token("--ui-space-inline")],
      ],
    },
    {
      selector: `${root}[data-compact="true"] > svg`,
      declarations: [
        ["width", step(5)],
        ["height", step(5)],
        ["color", token("--icon")],
      ],
    },
    {
      selector: `${icon} svg`,
      declarations: [
        ["pointer-events", "none"],
        ["flex-shrink", "0"],
      ],
    },
    {
      selector: `${icon}[data-variant="icon"] svg:not([class*="size-"])`,
      declarations: [
        ["width", step(4)],
        ["height", step(4)],
      ],
    },
    {
      selector: `${description} > a`,
      declarations: [
        ["text-decoration-line", "underline"],
        ["text-decoration-color", "color-mix(in oklab, currentColor 40%, transparent)"],
        ["text-underline-offset", "4px"],
      ],
    },
    {
      selector: `${description} > a:hover`,
      media: "(hover: hover)",
      declarations: [
        ["text-decoration-color", "currentColor"],
        ["color", token("--primary")],
      ],
    },
  ],
})

import { defineRecipe, token } from "#system/recipes/define"

const root = "[data-recipe-tabs]"
const list = '[data-slot="tabs-list"]'
const line = `${list}[data-variant="line"]`
const flush = `${list}[data-variant="flush"]`
const indicator = '[data-slot="tabs-indicator"]'
const trigger = '[data-slot="tabs-trigger"]'
const vertical = '[data-recipe-tabs="vertical"]'
const horizontal = '[data-recipe-tabs="horizontal"]'
const detail = token("--ui-space-detail")
const border = token("--ui-content-border-width")
const supportStroke = `${border} solid var(--ui-content-border)`

export const tabsRecipe = defineRecipe({
  slots: {
    root: {
      selector: root,
      base: [
        ["display", "flex"],
        ["gap", token("--ui-space-inline")],
      ],
    },
    list: {
      selector: list,
      base: [
        ["display", "inline-flex"],
        ["width", "fit-content"],
        ["height", "fit-content"],
        ["align-items", "center"],
        ["justify-content", "center"],
        ["gap", token("--ui-space-inline")],
        ["color", token("--muted-foreground")],
        ["background-color", "transparent"],
      ],
    },
    indicator: {
      selector: indicator,
      base: [
        ["pointer-events", "none"],
        ["position", "absolute"],
        ["background-color", token("--foreground")],
      ],
    },
    trigger: {
      selector: trigger,
      base: [
        ["position", "relative"],
        ["display", "inline-flex"],
        ["flex-shrink", "0"],
        ["align-items", "center"],
        ["justify-content", "center"],
        ["white-space", "nowrap"],
      ],
    },
    panel: {
      selector: '[data-slot="tabs-content"]',
      base: [
        ["flex", "1"],
        ["font-size", token("--ui-text")],
        ["line-height", token("--ui-leading")],
        ["outline-style", "none"],
      ],
    },
  },
  variants: {
    variant: {
      slot: "list",
      attribute: "data-variant",
      options: {
        default: [],
        line: [
          ["position", "relative"],
          ["z-index", "0"],
          ["gap", detail],
          ["border-radius", "0"],
        ],
        // A line strip whose labels sit flush: no inline padding, separated by the group gap.
        flush: [
          ["position", "relative"],
          ["z-index", "0"],
          ["gap", token("--ui-space-group")],
          ["border-radius", "0"],
        ],
      },
    },
  },
  defaults: { variant: "default" },
  states: [
    { selector: horizontal, declarations: [["flex-direction", "column"]] },
    { selector: `${vertical} ${list}`, declarations: [["flex-direction", "column"]] },
    { selector: `${list}[data-bordered]`, declarations: [["justify-content", "flex-start"]] },
    {
      selector: `${horizontal} ${list}[data-bordered]`,
      declarations: [
        ["width", "100%"],
        ["border-bottom", supportStroke],
        ["padding-bottom", detail],
      ],
    },
    {
      selector: `${vertical} ${list}[data-bordered]`,
      declarations: [
        ["border-inline-end", supportStroke],
        ["padding-inline-end", detail],
      ],
    },
    {
      selector: `${vertical} ${trigger}`,
      declarations: [
        ["width", "100%"],
        ["justify-content", "flex-start"],
      ],
    },
    {
      selector: `${trigger}:is(:disabled, [aria-disabled="true"]), ${trigger} svg`,
      declarations: [["pointer-events", "none"]],
    },
    { selector: `${trigger} svg`, declarations: [["flex-shrink", "0"]] },
    { selector: `${line} ${trigger}`, declarations: [["border-radius", token("--ui-radius-md")]] },
    {
      selector: `${line} ${trigger}[data-active]`,
      layer: "states",
      declarations: [
        ["border-color", "transparent"],
        ["background-color", "transparent"],
        ["box-shadow", "none"],
      ],
    },
    // Shared control padding and hover fills sit above the components layer.
    {
      selector: `${flush} ${trigger}`,
      layer: "states",
      declarations: [["padding-inline", "0"]],
    },
    {
      selector: `${flush} ${trigger}:is(:hover, [data-active])`,
      layer: "states",
      declarations: [
        ["border-color", "transparent"],
        ["background-color", "transparent"],
        ["box-shadow", "none"],
      ],
    },
    {
      selector: `${flush} ${trigger}:hover`,
      layer: "states",
      declarations: [["color", token("--foreground")]],
    },
    {
      selector: `${horizontal} ${indicator}`,
      declarations: [
        ["left", "0"],
        ["height", "calc(var(--spacing) * .5)"],
        ["width", token("--active-tab-width")],
        ["translate", "var(--active-tab-left) 0"],
        ["bottom", `calc(-1 * ${detail})`],
      ],
    },
    {
      selector: `${vertical} ${indicator}`,
      declarations: [
        ["top", "0"],
        ["width", "calc(var(--spacing) * .5)"],
        ["height", token("--active-tab-height")],
        ["translate", "0 var(--active-tab-top)"],
        ["inset-inline-end", `calc(-1 * ${detail})`],
      ],
    },
    {
      selector: `${horizontal} ${list}[data-bordered] ${indicator}`,
      declarations: [["bottom", `calc(-1 * ${border})`]],
    },
    {
      selector: `${vertical} ${list}[data-bordered] ${indicator}`,
      declarations: [["inset-inline-end", `calc(-1 * ${border})`]],
    },
    {
      selector: indicator,
      media: "(prefers-reduced-motion: no-preference)",
      declarations: [
        ["transition-property", "translate, width, height"],
        ["transition-duration", "200ms"],
        ["transition-timing-function", token("--ui-ease-overlay")],
      ],
    },
  ],
})

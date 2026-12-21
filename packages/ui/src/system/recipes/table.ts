import { defineRecipe, token, type Declaration } from "#system/recipes/define"

const head = '[data-slot="table-head"]'
const cell = '[data-slot="table-cell"]'
const cells = `:is(${head}, ${cell})`
const row = '[data-slot="table-row"]'
const flush = '[data-slot="table"][data-flush="true"]'
const smallText = [
  ["font-size", token("--ui-text")],
  ["line-height", token("--ui-leading")],
] as const
const extraSmallText = [
  ["font-size", token("--ui-text-xs")],
  ["line-height", token("--ui-text-xs-leading")],
] as const
const cellBase = [
  ["padding-inline", token("--ui-space-inline")],
  ["vertical-align", "middle"],
  ["white-space", "nowrap"],
] as const
const border = "var(--ui-content-border-width) solid var(--ui-content-border)"

export const tableRecipe = defineRecipe({
  slots: {
    container: {
      selector: '[data-slot="table-container"]',
      base: [
        ["position", "relative"],
        ["width", "100%"],
        ["overflow-x", "auto"],
        ["overscroll-behavior-x", "contain"],
      ],
    },
    table: {
      selector: '[data-slot="table"]',
      base: [
        ["width", "100%"],
        ["border-collapse", "separate"],
        ["border-spacing", "0"],
        ["caption-side", "bottom"],
        ...smallText,
      ],
    },
    footer: {
      selector: '[data-slot="table-footer"]',
      base: [
        ["background-color", "color-mix(in oklab, var(--muted) 50%, transparent)"],
        ["font-weight", token("--ui-medium")],
      ],
    },
    head: {
      selector: head,
      base: [
        ...cellBase,
        ["height", token("--ui-section-height")],
        ["text-align", "start"],
        ["font-weight", token("--ui-medium")],
        ["color", token("--foreground")],
      ],
    },
    cell: {
      selector: cell,
      base: [
        ...cellBase,
        ["height", token("--ui-row-height")],
        ["padding-block", token("--ui-space-detail")],
      ],
    },
    caption: {
      selector: '[data-slot="table-caption"]',
      base: [
        ...smallText,
        ["margin-top", "calc(var(--spacing) * 4)"],
        ["color", token("--muted-foreground")],
      ],
    },
    description: {
      selector: '[data-slot="table-cell-description"]',
      base: [...extraSmallText, ["color", token("--muted-foreground")]],
    },
    value: {
      selector: '[data-slot="table-value"]',
      base: [
        ["font-weight", token("--ui-medium")],
        ["font-variant-numeric", "tabular-nums"],
      ],
    },
  },
  variants: {},
  defaults: {},
  states: [
    {
      selector: `[data-slot="table"][data-compact] ${cells}`,
      declarations: [
        ["height", token("--ui-menu-row")],
        ["padding-block", token("--ui-space-tight")],
        ...extraSmallText,
      ],
    },
    {
      selector: '[data-slot="table-container"][data-sticky]',
      declarations: [
        ["height", "100%"],
        ["overflow-y", "auto"],
      ],
    },
    {
      selector: '[data-slot="table-container"][data-sticky] > table > thead',
      declarations: [
        ["position", "sticky"],
        ["top", "0"],
        ["z-index", "2"],
        ["background-color", token("--background")],
      ],
    },
    {
      selector: '[data-slot="table-header"] th',
      declarations: [["background-color", token("--muted")]],
    },
    {
      selector: '[data-slot="table-body"] tr:not(:last-child) > :is(td, th)',
      declarations: [["border-bottom", border]],
    },
    { selector: '[data-slot="table-footer"] td', declarations: [["border-top", border]] },
    {
      selector: `${head}:first-child`,
      declarations: [
        ["border-start-start-radius", token("--radius")],
        ["border-end-start-radius", token("--radius")],
      ],
    },
    {
      selector: `${head}:last-child`,
      declarations: [
        ["border-start-end-radius", token("--radius")],
        ["border-end-end-radius", token("--radius")],
      ],
    },
    {
      selector: `${row}:has([aria-expanded="true"])`,
      declarations: [["background-color", token("--ui-row-hover")]],
    },
    {
      selector: `${row}[data-state="selected"]`,
      declarations: [["background-color", token("--selected")]],
    },
    {
      selector: `th${cell}`,
      declarations: [
        ["text-align", "start"],
        ["font-weight", token("--ui-weight")],
      ],
    },
    {
      selector: `${cell}:has([data-slot="table-cell-description"])`,
      declarations: [["padding-block", token("--ui-space-row")]],
    },
    ...(["start", "end"] as const).flatMap((edge) => {
      const position = edge === "start" ? "first" : "last"
      const property = `padding-inline-${edge}` as const
      const selector = `${cells}:${position}-child`
      return [
        {
          selector,
          declarations: [[property, token("--ui-space-section")]] satisfies Declaration[],
        },
        {
          selector: `${flush} ${selector}`,
          declarations: [[property, token("--card-spacing")]] satisfies Declaration[],
        },
      ]
    }),
    { selector: `${flush} th`, declarations: [["border-radius", "0"]] },
    { selector: `${flush} thead`, declarations: extraSmallText },
    { selector: `${cells}:has([role="checkbox"])`, declarations: [["padding-right", "0"]] },
  ],
})

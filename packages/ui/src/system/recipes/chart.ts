import { defineRecipe, token } from "#system/recipes/define"

const chart = '[data-slot="chart"]'
const slot = (name: string) => `[data-slot="chart-${name}"]`
const selector = (part: string) => `${chart} ${part}`
const size = (n: number) => `calc(var(--spacing) * ${n})`
const muted = token("--muted-foreground")
const border = "color-mix(in oklab, var(--border) 50%, transparent)"
const grid = [
  ["display", "grid"],
  ["gap", token("--ui-space-tight")],
] as const
const flex = [
  ["display", "flex"],
  ["align-items", "center"],
] as const
const small = [
  ["font-size", token("--ui-text-xs")],
  ["line-height", token("--ui-text-xs-leading")],
] as const

export const chartRecipe = defineRecipe({
  slots: {
    chart: {
      selector: chart,
      base: [
        ["border-radius", token("--ui-radius-md")],
        ["display", "flex"],
        ["aspect-ratio", "16 / 9"],
        ["justify-content", "center"],
        ...small,
      ],
    },
    tooltip: {
      selector: slot("tooltip"),
      base: [
        ...grid,
        ["min-width", size(32)],
        ["align-items", "start"],
        ["border-radius", token("--radius")],
        ["border", `1px solid ${border}`],
        ["background-color", token("--popover")],
        ["padding-inline", token("--ui-space-row")],
        ["padding-block", token("--ui-space-tight")],
        ...small,
        ["box-shadow", token("--popup-shadow")],
      ],
    },
    tooltipGroup: { selector: slot("tooltip-group"), base: grid },
    tooltipLabel: {
      selector: slot("tooltip-label"),
      base: [["font-weight", token("--ui-medium")]],
    },
    tooltipRow: {
      selector: slot("tooltip-row"),
      base: [
        ["display", "flex"],
        ["width", "100%"],
        ["flex-wrap", "wrap"],
        ["align-items", "stretch"],
        ["gap", token("--ui-space-inline")],
      ],
    },
    indicator: {
      selector: slot("tooltip-indicator"),
      base: [
        ["flex-shrink", "0"],
        ["border-radius", "2px"],
        ["border-color", token("--color-border")],
        ["background-color", token("--color-bg")],
      ],
    },
    values: {
      selector: slot("tooltip-values"),
      base: [...flex, ["flex", "1"], ["justify-content", "space-between"], ["line-height", "1"]],
    },
    seriesLabel: { selector: slot("series-label"), base: [["color", muted]] },
    seriesValue: {
      selector: slot("series-value"),
      base: [
        ["font-family", token("--ui-mono")],
        ["font-weight", token("--ui-medium")],
        ["color", token("--foreground")],
        ["font-variant-numeric", "tabular-nums"],
      ],
    },
    legend: {
      selector: slot("legend"),
      base: [
        ...flex,
        ["justify-content", "center"],
        ["gap", token("--ui-space-section")],
        ["padding-top", token("--ui-space-group")],
      ],
    },
    legendItem: {
      selector: slot("legend-item"),
      base: [...flex, ["gap", token("--ui-space-tight")]],
    },
    legendIndicator: {
      selector: slot("legend-indicator"),
      base: [
        ["width", size(2)],
        ["height", size(2)],
        ["flex-shrink", "0"],
        ["border-radius", "2px"],
      ],
    },
  },
  variants: {
    indicator: {
      slot: "indicator",
      attribute: "data-kind",
      options: {
        dot: [
          ["width", size(2.5)],
          ["height", size(2.5)],
        ],
        line: [["width", size(1)]],
        dashed: [
          ["width", "0"],
          ["border-width", "1.5px"],
          ["border-style", "dashed"],
          ["background-color", "transparent"],
        ],
      },
    },
  },
  defaults: { indicator: "dot" },
  states: [
    {
      selector: `${chart}:has(:focus-visible)`,
      declarations: [["box-shadow", "0 0 0 2px var(--ring)"]],
    },
    {
      selector: selector(".recharts-cartesian-axis-tick text"),
      declarations: [
        ["font-variant-numeric", "tabular-nums"],
        ["fill", muted],
      ],
    },
    {
      selector: selector(".recharts-cartesian-grid line[stroke='#ccc']"),
      declarations: [["stroke", border]],
    },
    {
      selector: selector(
        ":is(.recharts-curve.recharts-tooltip-cursor, .recharts-polar-grid [stroke='#ccc'], .recharts-reference-line [stroke='#ccc'])",
      ),
      declarations: [["stroke", token("--border")]],
    },
    {
      selector: selector(":is(.recharts-dot, .recharts-sector)[stroke='#fff']"),
      declarations: [["stroke", "transparent"]],
    },
    {
      selector: selector(":is(.recharts-layer, .recharts-sector, .recharts-surface)"),
      declarations: [
        ["outline", "2px solid transparent"],
        ["outline-offset", "2px"],
      ],
    },
    {
      selector: selector(
        ":is(.recharts-radial-bar-background-sector, .recharts-rectangle.recharts-tooltip-cursor)",
      ),
      declarations: [["fill", token("--muted")]],
    },
    {
      selector: `${slot("tooltip-row")}[data-indicator="dot"]`,
      declarations: [["align-items", "center"]],
    },
    {
      selector: `${slot("tooltip-row")} > svg`,
      declarations: [
        ["width", size(2.5)],
        ["height", size(2.5)],
        ["color", muted],
      ],
    },
    {
      selector: `${slot("tooltip-indicator")}[data-kind="dashed"][data-nested]`,
      declarations: [["margin-block", size(0.5)]],
    },
    { selector: `${slot("tooltip-values")}[data-nested]`, declarations: [["align-items", "end"]] },
    {
      selector: `${slot("legend")}[data-align="top"]`,
      declarations: [
        ["padding-top", "0"],
        ["padding-bottom", token("--ui-space-group")],
      ],
    },
    {
      selector: `${slot("legend-item")} > svg`,
      declarations: [
        ["width", size(3)],
        ["height", size(3)],
        ["color", muted],
      ],
    },
  ],
})

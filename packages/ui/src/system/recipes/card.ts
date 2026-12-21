import { defineRecipe, renderRule, token, type Rule } from "#system/recipes/define"
import type { ResolvedTokens } from "../resolve.js"

const card = '[data-slot="card"]'
const header = '[data-slot="card-header"]'
const title = '[data-slot="card-title"]'
const description = '[data-slot="card-description"]'
const content = '[data-slot="card-content"]'
const footer = '[data-slot="card-footer"]'
const status = '[data-slot="card-status"]'
const meta = '[data-slot="card-meta"]'
const metrics = '[data-slot="card-metrics"]'
const metric = '[data-slot="card-metric"]'
const result = '[data-slot="card-result"]'
const group = '[data-slot="item-group"]'
const item = '[data-slot="item"]'
const flushList = `[data-flush="true"], :has(> ${group} > [data-slot="item-separator"])`
const smallText = [
  ["font-size", token("--ui-text")],
  ["line-height", token("--ui-leading")],
] as const
const xsText = [
  ["font-size", token("--ui-text-xs")],
  ["line-height", token("--ui-text-xs-leading")],
] as const
const iconSize = (size: number) =>
  [
    ["width", `calc(var(--spacing) * ${size})`],
    ["height", `calc(var(--spacing) * ${size})`],
  ] as const
const border = "var(--ui-content-border-width) solid var(--ui-content-border)"
const flexCenter = [
  ["display", "flex"],
  ["align-items", "center"],
] as const

export const cardRecipe = defineRecipe({
  slots: {
    root: {
      selector: card,
      base: [
        ["display", "flex"],
        ["flex-direction", "column"],
        ["min-width", "0"],
        ["overflow", "hidden"],
        ["gap", token("--card-spacing")],
        ["padding-block", token("--card-spacing")],
        ["--card-spacing", token("--ui-space-section")],
        ...smallText,
        ["border-radius", token("--ui-panel-radius")],
        ["--_ui-card-surface", token("--card")],
        ["background-color", token("--_ui-card-surface")],
        ["color", token("--card-foreground")],
        ["box-shadow", "0 0 0 var(--ui-content-border-width) var(--ui-content-border)"],
      ],
    },
    header: {
      selector: header,
      base: [
        ["container-type", "inline-size"],
        ["container-name", "card-header"],
        ["display", "grid"],
        ["min-width", "0"],
        ["grid-auto-rows", "min-content"],
        ["align-items", "start"],
        ["column-gap", token("--ui-space-group")],
        ["row-gap", token("--ui-space-detail")],
        ["border-top-left-radius", "inherit"],
        ["border-top-right-radius", "inherit"],
        ["padding-inline", token("--card-spacing")],
      ],
    },
    title: {
      selector: title,
      base: [
        ["min-width", "0"],
        ["font-size", "calc(var(--ui-text) + 0.125rem)"],
        ["line-height", "1.5"],
        ["letter-spacing", "-0.015em"],
        ["font-weight", token("--ui-semibold")],
        ["text-wrap", "balance"],
        ["overflow-wrap", "anywhere"],
      ],
    },
    description: {
      selector: description,
      base: [...smallText, ["text-wrap", "pretty"], ["color", token("--muted-foreground")]],
    },
    action: {
      selector: '[data-slot="card-action"]',
      base: [
        ["grid-column-start", "2"],
        ["grid-row", "1 / span 2"],
        ["align-self", "start"],
        ["justify-self", "end"],
      ],
    },
    content: {
      selector: content,
      base: [
        ["min-width", "0"],
        ["padding-inline", token("--card-spacing")],
      ],
    },
    footer: {
      selector: footer,
      base: [
        ...flexCenter,
        ["gap", token("--ui-space-inline")],
        ["border-bottom-left-radius", "inherit"],
        ["border-bottom-right-radius", "inherit"],
        ["border-top", border],
        ["background-color", "color-mix(in oklab, var(--muted) 50%, transparent)"],
        ["padding-inline", token("--card-spacing")],
        ["padding-block", token("--ui-space-group")],
      ],
    },
    meta: {
      selector: meta,
      base: [
        ...xsText,
        ["color", token("--muted-foreground")],
        ["font-variant-numeric", "tabular-nums"],
      ],
    },
    status: {
      selector: status,
      base: [
        ...flexCenter,
        ...xsText,
        ["gap", token("--ui-space-tight")],
        ["color", token("--muted-foreground")],
        ["font-variant-numeric", "tabular-nums"],
      ],
    },
    toolbar: {
      selector: '[data-slot="card-toolbar"]',
      base: [
        ...flexCenter,
        ["gap", token("--ui-space-inline")],
        ["border-bottom", border],
        ["padding-block", token("--ui-space-inline")],
        ["padding-inline", "var(--card-spacing) var(--ui-space-inline)"],
      ],
    },
    metrics: {
      selector: metrics,
      base: [
        ["display", "grid"],
        ["grid-auto-columns", "minmax(0, 1fr)"],
        ["grid-auto-flow", "column"],
        ["font-variant-numeric", "tabular-nums"],
      ],
    },
    metric: {
      selector: metric,
      base: [
        ["display", "grid"],
        ["gap", token("--ui-space-detail")],
      ],
    },
    result: {
      selector: result,
      base: [
        ["display", "grid"],
        ["justify-items", "center"],
        ["gap", token("--ui-space-section")],
        ["padding-block", token("--ui-space-group")],
        ["text-align", "center"],
      ],
    },
  },
  variants: {
    size: {
      slot: "root",
      attribute: "data-size",
      options: {
        default: [],
        sm: [["--card-spacing", token("--ui-space-group")]],
      },
    },
    variant: {
      slot: "root",
      attribute: "data-variant",
      options: {
        flush: [
          ["gap", "0"],
          ["padding-block", "0"],
        ],
        list: [
          ["gap", token("--ui-space-inline")],
          ["padding", token("--ui-space-inline")],
        ],
        centered: [
          ["align-items", "center"],
          ["padding-inline", token("--card-spacing")],
          ["padding-block", token("--ui-space-display")],
          ["text-align", "center"],
        ],
      },
    },
  },
  defaults: { size: "default" },
  states: [
    { selector: `${card}:has(${footer})`, declarations: [["padding-bottom", "0"]] },
    // The separator label masks its rule line, so it must match whatever the card paints.
    {
      selector: `${card} [data-slot="field-separator-content"]`,
      declarations: [["background-color", token("--_ui-card-surface")]],
    },
    { selector: `${card}:has(> img:first-child)`, declarations: [["padding-top", "0"]] },
    {
      selector: `${card} > img:first-child`,
      declarations: [
        ["border-top-left-radius", "inherit"],
        ["border-top-right-radius", "inherit"],
      ],
    },
    {
      selector: `${card} > img:last-child`,
      declarations: [
        ["border-bottom-left-radius", "inherit"],
        ["border-bottom-right-radius", "inherit"],
      ],
    },
    {
      selector: `${header}:has([data-slot="card-action"])`,
      declarations: [["grid-template-columns", "minmax(0, 1fr) auto"]],
    },
    {
      selector: `${header}:has(${description})`,
      declarations: [["grid-template-rows", "auto auto"]],
    },
    { selector: `${header}.border-b`, declarations: [["padding-bottom", token("--card-spacing")]] },
    {
      selector: `${card}[data-variant="flush"] ${header}`,
      declarations: [["padding", token("--card-spacing")]],
    },
    {
      selector: `${card}[data-variant="centered"] ${header}`,
      declarations: [
        ["width", "100%"],
        ["gap", token("--ui-space-tight")],
        ["padding-inline", "0"],
      ],
    },
    { selector: `${card}[data-size="sm"] ${title}`, declarations: smallText },
    {
      selector: `${card}[data-variant="centered"] ${title}`,
      declarations: [
        ["font-size", "var(--text-lg, 1.125rem)"],
        ["line-height", "var(--text-lg--line-height, calc(1.75 / 1.125))"],
      ],
    },
    {
      selector: `${card}[data-size="sm"] ${description}, ${description}[data-size="sm"]`,
      declarations: xsText,
    },
    {
      selector: `${card}[data-variant="centered"] ${description}`,
      declarations: [["text-wrap", "balance"]],
    },
    { selector: `${description} > svg, ${status} > svg`, declarations: iconSize(3.5) },
    {
      selector: `${card}[data-variant="list"] ${content}`,
      declarations: [
        ["padding-inline", token("--ui-space-inline")],
        ["padding-bottom", token("--ui-space-detail")],
      ],
    },
    // Flush content, and any separated item list, spans the card so separators run edge to edge;
    // its rows keep the card's inset so their content lines up with the header and other sections.
    { selector: `${content}:is(${flushList})`, declarations: [["padding-inline", "0"]] },
    {
      selector: `${content}:is(${flushList}) > ${group} > ${item}`,
      // Minus the row's 1px border, so content lands exactly on the card's inset.
      // Edge-to-edge rows are square so their hover and selected fills meet the separators.
      declarations: [
        ["padding-inline", "calc(var(--card-spacing) - 1px)"],
        ["border-radius", "0"],
      ],
    },
    // Flush rows also get list-row breathing room between their sections.
    {
      selector: `${content}[data-flush="true"] > ${group} > ${item}`,
      declarations: [
        ["padding-block", token("--ui-space-section")],
        ["--ui-item-content-gap", token("--ui-space-group")],
      ],
    },
    {
      selector: `${footer}[data-plain="true"]`,
      declarations: [
        ["background-color", "transparent"],
        ["padding-block", token("--ui-space-row")],
      ],
    },
    {
      selector: `${meta} strong`,
      declarations: [
        ["font-weight", token("--ui-medium")],
        ["color", token("--foreground")],
      ],
    },
    { selector: `${meta} [role="alert"]`, declarations: [["color", token("--destructive")]] },
    {
      selector: `${status}[data-success="true"] > svg`,
      declarations: [...iconSize(4), ["color", token("--success")]],
    },
    { selector: `${metrics} > :not(:last-child)`, declarations: [["border-inline-end", border]] },
    {
      selector: `${metric}:not(:first-child)`,
      declarations: [["padding-inline-start", "var(--card-spacing, var(--ui-space-section))"]],
    },
    {
      selector: `${metric} > dt`,
      declarations: [...xsText, ["color", token("--muted-foreground")]],
    },
    {
      selector: `${metric} > dd`,
      declarations: [
        ["font-size", "1.25rem"],
        ["line-height", "1.4"],
        ["letter-spacing", "-0.025em"],
        ["font-weight", token("--ui-semibold")],
        ["font-variant-numeric", "tabular-nums"],
      ],
    },
    {
      selector: `${result} > svg`,
      declarations: [...iconSize(9), ["stroke-width", "1.5"], ["color", token("--success")]],
    },
  ],
})

export function renderCardProfile({ frame }: ResolvedTokens["components"]["card"]) {
  const declarations: Rule["declarations"] =
    frame.mode === "ring"
      ? [
          ["--_ui-card-surface", token("--card")],
          ["background-color", token("--_ui-card-surface")],
          ["color", token("--card-foreground")],
          ["outline", "none"],
          ["outline-offset", "0"],
          ["box-shadow", token("--_card-ring")],
        ]
      : [
          ["--_ui-card-surface", frame.background],
          ["background-color", token("--_ui-card-surface")],
          ["color", frame.foreground],
          ["outline", `${frame.strokeWidth} solid ${frame.strokeColor}`],
          ["outline-offset", `calc(-1 * ${frame.strokeWidth})`],
          ["box-shadow", frame.shadow],
        ]
  // Keep .ui-card as a stable class for existing selectors and the Studio inspector.
  return renderRule({ selector: ".ui-card", declarations })
}

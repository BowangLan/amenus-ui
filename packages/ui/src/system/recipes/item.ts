import { defineRecipe, token } from "#system/recipes/define"

const row = '[data-slot="item"]'
const group = '[data-slot="item-group"]'
const media = '[data-slot="item-media"]'
const content = '[data-slot="item-content"]'
const title = '[data-slot="item-title"]'
const description = '[data-slot="item-description"]'
const button = "[data-recipe-item-button]"
const actions = '[data-slot="item-actions"]'
const timeline = '[data-slot="timeline-item"]'
const label = '[data-slot="item-task-label"]'
const indicator = '[data-slot="item-indicator"]'
const quote = '[data-slot="item-quote"]'
const step = (n: number) => `calc(var(--spacing) * ${n})`
const small = [
  ["font-size", token("--ui-text")],
  ["line-height", "1.5"],
] as const
const flex = [
  ["display", "flex"],
  ["align-items", "center"],
  ["gap", token("--ui-space-inline")],
] as const
const flexStack = [
  ["display", "flex"],
  ["flex-direction", "column"],
] as const
const edge = [...flex, ["flex-basis", "100%"], ["justify-content", "space-between"]] as const
const icon = [
  ["width", step(4)],
  ["height", step(4)],
] as const
const focusRing = [["box-shadow", "0 0 0 1px var(--ring)"]] as const
const toneOptions = {
  neutral: [["color", token("--icon")]],
  success: [["color", token("--success")]],
  warning: [["color", token("--warning")]],
  danger: [["color", token("--destructive")]],
  primary: [["color", token("--chart-1")]],
  secondary: [["color", token("--chart-2")]],
} as const

export const itemRecipe = defineRecipe({
  slots: {
    row: {
      selector: row,
      base: [
        ["display", "flex"],
        ["width", "100%"],
        ["flex-wrap", "wrap"],
        ["align-items", "center"],
        ["border-radius", token("--radius")],
        ["border", "1px solid"],
        ["outline-style", "none"],
        ...small,
      ],
    },
    group: { selector: group, base: [...flexStack, ["width", "100%"], ["gap", step(0.5)]] },
    separator: { selector: '[data-slot="item-separator"]', base: [["margin-block", "0"]] },
    media: {
      selector: media,
      base: [...flex, ["justify-content", "center"], ["flex-shrink", "0"]],
    },
    content: {
      selector: content,
      base: [
        ...flexStack,
        ["min-width", "0"],
        ["flex", "1"],
        ["gap", "var(--ui-item-content-gap, var(--ui-space-detail))"],
      ],
    },
    title: {
      selector: title,
      base: [
        ["font-size", token("--ui-text")],
        ["line-height", token("--ui-leading")],
        ["display", "var(--ui-item-title-display, flex)"],
        ["width", "fit-content"],
        ["align-items", "center"],
        ["gap", token("--ui-space-inline")],
        ["overflow", "hidden"],
        ["font-weight", "var(--ui-item-title-weight, var(--ui-medium))"],
        ["text-underline-offset", "4px"],
        ["-webkit-box-orient", "vertical"],
        ["-webkit-line-clamp", "1"],
      ],
    },
    description: {
      selector: description,
      base: [
        ["display", "-webkit-box"],
        ["-webkit-box-orient", "vertical"],
        ["-webkit-line-clamp", "var(--ui-item-description-lines, 2)"],
        ["overflow", "hidden"],
        ["text-align", "left"],
        ["font-size", token("--ui-text-xs")],
        ["line-height", token("--ui-text-xs-leading")],
        ["font-weight", token("--ui-weight")],
        ["color", token("--muted-foreground")],
      ],
    },
    actions: { selector: actions, base: flex },
    header: { selector: '[data-slot="item-header"]', base: edge },
    footer: { selector: '[data-slot="item-footer"]', base: edge },
    // Unread dot in the row's leading gutter, centered on the media beside it.
    indicator: {
      selector: indicator,
      base: [
        ["position", "absolute"],
        ["inset-inline-end", `calc(100% + ${step(2)})`],
        ["top", "50%"],
        ["translate", "0 -50%"],
        ["width", step(1.5)],
        ["height", step(1.5)],
        ["border-radius", "9999px"],
        ["background-color", token("--primary")],
      ],
    },
    quote: {
      selector: quote,
      base: [
        ...flex,
        ["padding-inline-start", token("--ui-space-group")],
        ["border-inline-start", `${step(0.75)} solid ${token("--warning")}`],
        ["font-weight", token("--ui-medium")],
        ["color", token("--foreground")],
      ],
    },
    mention: {
      selector: '[data-slot="item-mention"]',
      base: [
        ["border-radius", token("--ui-radius-sm")],
        ["padding-inline", step(0.5)],
        ["background-color", "color-mix(in oklab, var(--warning) 16%, transparent)"],
        ["color", "color-mix(in oklab, var(--warning) 60%, var(--foreground))"],
      ],
    },
    taskLabel: {
      selector: label,
      base: [
        ["text-decoration-color", "color-mix(in oklab, var(--muted-foreground) 60%, transparent)"],
      ],
    },
    timelineItem: {
      selector: timeline,
      base: [
        ["position", "relative"],
        ["display", "flex"],
        ["gap", token("--ui-space-group")],
        ["padding-bottom", token("--ui-space-section")],
      ],
    },
    button: {
      selector: button,
      base: [
        ...small,
        ...flex,
        ["min-width", "0"],
        ["flex", "1"],
        ["cursor", token("--ui-cursor")],
        ["border-radius", token("--ui-radius-md")],
        ["text-align", "start"],
        ["outline-style", "none"],
      ],
    },
    timeline: {
      selector: '[data-slot="timeline"]',
      base: [
        ["overflow-y", "auto"],
        ["overscroll-behavior", "contain"],
        ["padding", token("--ui-space-section")],
      ],
    },
  },
  variants: {
    variant: {
      slot: "row",
      attribute: "data-variant",
      options: {
        default: [["border-color", "transparent"]],
        outline: [["border-color", token("--border")]],
        muted: [
          ["border-color", "transparent"],
          ["background-color", "color-mix(in oklab, var(--muted) 50%, transparent)"],
        ],
      },
    },
    size: {
      slot: "row",
      attribute: "data-size",
      options: {
        flush: [
          ["min-width", "0"],
          ["flex-wrap", "nowrap"],
          ["gap", "0"],
          ["border-radius", token("--ui-radius-md")],
          ["border-width", "0"],
          ["padding", "0"],
        ],
        compact: [
          ["flex-wrap", "nowrap"],
          ["gap", token("--ui-space-row")],
          ["padding-block", step(0.5)],
        ],
        default: [
          ["min-height", token("--ui-row-height")],
          ["gap", token("--ui-space-inline")],
          ["padding-inline", token("--ui-space-section")],
          ["padding-block", token("--ui-space-tight")],
        ],
        sm: [
          ["min-height", token("--ui-section-height")],
          ["gap", token("--ui-space-inline")],
          ["padding-inline", token("--ui-space-group")],
          ["padding-block", token("--ui-space-detail")],
          ["--ui-item-media-size", step(8)],
        ],
        xs: [
          ["min-height", token("--ui-control")],
          ["gap", token("--ui-space-tight")],
          ["padding-inline", token("--ui-space-row")],
          ["padding-block", step(0.5)],
          ["--ui-item-content-gap", "0px"],
          ["--ui-item-media-size", step(6)],
        ],
      },
    },
    mediaVariant: {
      slot: "media",
      attribute: "data-variant",
      options: {
        default: [["background-color", "transparent"]],
        icon: [],
        glyph: [
          ["font-size", "1.125rem"],
          ["line-height", "calc(1.75 / 1.125)"],
        ],
        image: [
          ["width", "var(--ui-item-media-size, calc(var(--spacing) * 10))"],
          ["height", "var(--ui-item-media-size, calc(var(--spacing) * 10))"],
          ["overflow", "hidden"],
          ["border-radius", token("--ui-radius-sm")],
        ],
      },
    },
    tone: { slot: "button", attribute: "data-tone", options: toneOptions },
  },
  defaults: { variant: "default", size: "default", mediaVariant: "default" },
  states: [
    {
      selector: `${row}:focus-visible`,
      declarations: [["border-color", token("--ring")], ...focusRing],
    },
    {
      selector: `${row}[data-selected="true"]`,
      declarations: [["background-color", token("--selected")]],
    },
    // A selected full-size row also marks its leading edge, which reads in long lists.
    {
      selector: `${row}[data-selected="true"]:not([data-size="flush"])`,
      declarations: [["box-shadow", `inset ${step(0.5)} 0 0 ${token("--primary")}`]],
    },
    // Columns: every row is a subgrid of the group's tracks, so cells align across rows.
    // Rows keep the group's column gap; their own size gap would shift the tracks.
    {
      selector: `${group}[data-columns]`,
      declarations: [
        ["display", "grid"],
        ["grid-template-columns", "var(--ui-item-columns)"],
        ["column-gap", token("--ui-space-group")],
      ],
    },
    { selector: `${group}[data-columns] > *`, declarations: [["grid-column", "1 / -1"]] },
    {
      selector: `${group}[data-columns] > ${row}`,
      declarations: [
        ["display", "grid"],
        ["grid-template-columns", "subgrid"],
        ["column-gap", "inherit"],
      ],
    },
    {
      selector: `${group}[data-columns] > ${row} > *`,
      declarations: [
        ["min-width", "0"],
        ["font-variant-numeric", "tabular-nums"],
      ],
    },
    // The first column carries the row's label; later columns are metadata, with <strong> for key values.
    {
      selector: `${group}[data-columns] > ${row} > * + *`,
      declarations: [["color", token("--muted-foreground")]],
    },
    {
      selector: `${group}[data-columns] > ${row} > * + strong, ${group}[data-columns] > ${row} > * + * strong`,
      declarations: [
        ["font-weight", token("--ui-medium")],
        ["color", token("--foreground")],
      ],
    },
    {
      selector: `${group}[data-columns] > ${row} > * + * svg:not([class*="size-"])`,
      declarations: [...icon, ["flex-shrink", "0"]],
    },
    {
      selector: `label${row}[data-size="compact"]`,
      declarations: [
        ["cursor", token("--ui-cursor")],
        ["user-select", "none"],
      ],
    },
    {
      selector: `:is([data-slot="dropdown-menu-content"], [data-slot="menu-content"]) ${row}[data-size="xs"]`,
      declarations: [["padding", "0"]],
    },
    {
      selector: `${group}[data-inset]:not([data-inset="false"])`,
      declarations: [["padding", token("--ui-space-tight")]],
    },
    {
      selector: `:has(${description}) > ${media}`,
      declarations: [
        ["translate", `0 ${step(0.5)}`],
        ["align-self", "start"],
      ],
    },
    // An avatar stands for the whole row, so it centers on a title/description pair
    // instead of pinning to the first line like an icon.
    {
      selector: `${row}:has(> ${content} > ${description}:last-child) > ${media}:has(> [data-slot="avatar"])`,
      declarations: [
        ["translate", "none"],
        ["align-self", "center"],
      ],
    },
    { selector: `${media} svg`, declarations: [["pointer-events", "none"]] },
    { selector: `${media}:has(> ${indicator})`, declarations: [["position", "relative"]] },
    {
      selector: `${quote} > svg`,
      declarations: [...icon, ["flex-shrink", "0"], ["color", token("--muted-foreground")]],
    },
    { selector: `${media}[data-variant="icon"] svg:not([class*="size-"])`, declarations: icon },
    {
      selector: `${media}[data-variant="image"] img`,
      declarations: [
        ["width", "100%"],
        ["height", "100%"],
        ["object-fit", "cover"],
      ],
    },
    { selector: `${content} + ${content}`, declarations: [["flex", "none"]] },
    // A title and its description read as one label, so the content gap stays out from between them.
    {
      selector: `${content} > ${title} + ${description}`,
      declarations: [
        ["margin-block-start", "calc(-1 * var(--ui-item-content-gap, var(--ui-space-detail)))"],
      ],
    },
    {
      selector: `${content}:has(> ${title} + ${description}) > :is(${title}, ${description})`,
      declarations: [["line-height", "var(--leading-tight, 1.25)"]],
    },
    {
      selector: `${description} > a`,
      declarations: [
        ["text-decoration-line", "underline"],
        ["text-underline-offset", "4px"],
      ],
    },
    {
      selector: `${description} > a:hover`,
      media: "(hover: hover)",
      declarations: [["color", token("--primary")]],
    },
    {
      selector: `${actions}[data-reveal="true"]`,
      declarations: [["margin-inline-end", step(0.5)]],
    },
    {
      selector: `${actions}[data-reveal="true"]`,
      media: "(hover: hover)",
      declarations: [["opacity", "0"]],
    },
    {
      selector: `${row}:hover ${actions}[data-reveal="true"]`,
      media: "(hover: hover)",
      declarations: [["opacity", "1"]],
    },
    {
      selector: `${row}:focus-within ${actions}[data-reveal="true"], ${actions}[data-reveal="true"]:has([aria-pressed="true"])`,
      declarations: [["opacity", "1"]],
    },
    {
      selector: `[class~="peer"][data-checked] ~ ${label}`,
      declarations: [
        ["color", token("--muted-foreground")],
        ["text-decoration-line", "line-through"],
      ],
    },
    { selector: `${timeline}:last-child`, declarations: [["padding-bottom", "0"]] },
    {
      selector: `${timeline}:not(:last-child)::before`,
      declarations: [
        ["content", '""'],
        ["position", "absolute"],
        ["inset-inline-start", step(2)],
        ["top", step(6)],
        ["bottom", step(1)],
        ["border-inline-start", "1px dashed currentColor"],
      ],
    },
    {
      selector: `${timeline} > svg`,
      declarations: [
        ...icon,
        ["margin-top", step(0.5)],
        ["flex-shrink", "0"],
        ["color", token("--muted-foreground")],
      ],
    },
    { selector: `${row} ${button}`, declarations: [["padding-inline-end", "0"]] },
    // A padded row already insets its content; only flush rows rely on the button's padding.
    {
      selector: `${row}:not([data-size="flush"]) ${button}`,
      declarations: [["padding-inline-start", "0"]],
    },
    {
      selector: `${button}:not(${row} *):hover`,
      media: "(hover: hover)",
      declarations: [["background-color", token("--ui-row-hover")]],
    },
    {
      selector: `${button}[aria-pressed="true"]`,
      declarations: [["font-weight", token("--ui-medium")]],
    },
    {
      selector: `${button}[aria-current="page"]`,
      declarations: [
        ["background-color", token("--sidebar-accent")],
        ["color", token("--sidebar-accent-foreground")],
      ],
    },
    { selector: `${button}:focus-visible`, declarations: focusRing },
    { selector: `${button} > svg`, declarations: [...icon, ["flex-shrink", "0"]] },
    {
      selector: `${button} > span`,
      declarations: [
        ["overflow", "hidden"],
        ["text-overflow", "ellipsis"],
        ["white-space", "nowrap"],
      ],
    },
    { selector: `${button}[data-tone] > span`, declarations: [["color", token("--foreground")]] },
  ],
})

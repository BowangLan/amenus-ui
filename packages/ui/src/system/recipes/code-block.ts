import { defineRecipe, token, type Declaration } from "#system/recipes/define"

const slot = (part = "") => `[data-slot="code-block${part ? `-${part}` : ""}"]`
const block = slot()
const header = slot("header")
const footer = slot("footer")
const title = slot("title")
const actions = slot("actions")
const content = slot("content")
const code = slot("code")
const line = slot("line")
const directActions = `${block} > ${actions}`
const small = `${block}[data-size="sm"]`
const danger = `${block}[data-variant="destructive"]`
const spacing = token("--code-spacing")
const muted = token("--muted-foreground")
const destructive = token("--destructive")
const size = (n: number) => `calc(var(--spacing) * ${n})`
const mix = (name: string, percent: number) =>
  `color-mix(in oklab, var(--${name}) ${percent}%, transparent)`
const typography = (small = false): Declaration[] => [
  ["font-size", small ? token("--ui-text-xs") : token("--ui-text")],
  ["line-height", small ? token("--ui-text-xs-leading") : token("--ui-leading")],
]
const frame = [
  ["display", "flex"],
  ["min-width", "0"],
  ["flex-shrink", "0"],
  ["align-items", "center"],
  ["gap", token("--ui-space-inline")],
  ["padding-inline", spacing],
  ["color", muted],
] as const

export const codeBlockRecipe = defineRecipe({
  slots: {
    root: {
      selector: block,
      base: [
        ["--code-spacing", token("--ui-space-group")],
        ["position", "relative"],
        ["display", "flex"],
        ["width", "100%"],
        ["min-width", "0"],
        ["flex-direction", "column"],
        ["overflow", "hidden"],
        ["border-radius", token("--radius")],
        ...typography(),
      ],
    },
    header: { selector: header, base: [...frame, ["padding-top", spacing]] },
    footer: { selector: footer, base: [...frame, ["padding-bottom", spacing]] },
    title: {
      selector: title,
      base: [
        ["min-width", "0"],
        ["overflow", "hidden"],
        ["text-overflow", "ellipsis"],
        ["white-space", "nowrap"],
        ["font-family", token("--ui-sans")],
        ...typography(),
        ["font-weight", token("--ui-medium")],
        ["color", token("--foreground")],
      ],
    },
    actions: {
      selector: actions,
      base: [
        ["margin-block", size(-1)],
        ["margin-inline-start", "auto"],
        ["margin-inline-end", size(-1.5)],
        ["display", "flex"],
        ["flex-shrink", "0"],
        ["align-items", "center"],
        ["gap", token("--ui-space-detail")],
      ],
    },
    content: {
      selector: content,
      base: [
        ["min-height", "0"],
        ["min-width", "0"],
        ["scrollbar-width", "thin"],
        ["overflow", "auto"],
        ["overscroll-behavior-x", "contain"],
        ["padding", spacing],
        ["text-align", "start"],
        ["font-family", token("--ui-mono")],
        ["line-height", "1.625"],
        ["outline-style", "none"],
      ],
    },
    code: {
      selector: code,
      base: [
        ["display", "grid"],
        ["min-height", "1lh"],
        ["min-width", "max-content"],
        ["align-content", "start"],
      ],
    },
    live: {
      selector: slot("copy-feedback"),
      base: [
        ["position", "absolute"],
        ["width", "1px"],
        ["height", "1px"],
        ["padding", "0"],
        ["margin", "-1px"],
        ["overflow", "hidden"],
        ["clip-path", "inset(50%)"],
        ["white-space", "nowrap"],
        ["border-width", "0"],
      ],
    },
  },
  variants: {
    variant: {
      slot: "root",
      attribute: "data-variant",
      options: {
        default: [
          ["border", "1px solid var(--input)"],
          ["color", token("--foreground")],
          ["background-color", `light-dark(transparent, ${mix("input", 30)})`],
        ],
        destructive: [
          ["border", `1px solid ${mix("destructive", 30)}`],
          ["color", destructive],
        ],
      },
    },
  },
  defaults: { variant: "default" },
  states: [
    {
      selector: small,
      declarations: [["--code-spacing", token("--ui-space-row")], ...typography(true)],
    },
    { selector: `${small} ${title}`, declarations: typography(true) },
    { selector: `${danger} :is(${header}, ${title})`, declarations: [["color", destructive]] },
    {
      selector: `${block}:has(> ${content}:focus-visible)`,
      declarations: [["box-shadow", `0 0 0 1px ${mix("ring", 50)}`]],
    },
    {
      selector: `${block}[data-variant="default"]:has(> ${content}:focus-visible)`,
      declarations: [["border-color", token("--ring")]],
    },
    { selector: `${header} > :has(> ${title})`, declarations: [["min-width", "0"]] },
    {
      selector: `${title} svg`,
      declarations: [
        ["pointer-events", "none"],
        ["display", "inline-block"],
        ["vertical-align", "middle"],
      ],
    },
    {
      selector: `${title} svg:not([class*="size-"])`,
      declarations: [
        ["width", size(3.5)],
        ["height", size(3.5)],
      ],
    },
    { selector: `${title} > svg`, declarations: [["margin-inline-end", size(1.5)]] },
    {
      selector: directActions,
      declarations: [
        ["position", "absolute"],
        ["inset-inline-end", size(2)],
        ["top", size(2)],
        ["z-index", "10"],
        ["margin", "0"],
        ["opacity", "0"],
        [
          "transition",
          "opacity var(--default-transition-duration) var(--default-transition-timing-function)",
        ],
      ],
    },
    {
      selector: `${small} > ${actions}`,
      declarations: [
        ["inset-inline-end", size(1.5)],
        ["top", size(1.5)],
      ],
    },
    {
      selector: `${block}:is(:hover, :focus-within) > ${actions}`,
      declarations: [["opacity", "1"]],
    },
    { selector: directActions, media: "(pointer: coarse)", declarations: [["opacity", "1"]] },
    {
      selector: `${directActions} > button`,
      layer: "states",
      declarations: [
        ["background-color", token("--background")],
        ["box-shadow", `0 0 0 1px ${mix("foreground", 10)}`],
      ],
    },
    {
      selector: `${block}:has(${footer}) ${content}`,
      declarations: [["padding-bottom", token("--ui-space-inline")]],
    },
    {
      selector: `${block}:has(${header}) ${content}`,
      declarations: [["padding-top", token("--ui-space-inline")]],
    },
    {
      selector: `${small}:has(${header}) ${content}`,
      declarations: [["padding-top", token("--ui-space-tight")]],
    },
    {
      selector: `${content}[data-wrap]`,
      declarations: [
        ["overflow-wrap", "break-word"],
        ["white-space", "pre-wrap"],
      ],
    },
    { selector: `${content}[data-wrap] ${code}`, declarations: [["min-width", "0"]] },
    {
      selector: `${content}[data-numbered] ${code}`,
      declarations: [["grid-template-columns", "auto 1fr"]],
    },
  ],
})

export const codeBlockLineRecipe = defineRecipe({
  slots: {
    line: {
      selector: line,
      base: [
        ["position", "relative"],
        ["margin-inline", `calc(-1 * ${spacing})`],
        ["display", "block"],
        ["min-height", "1lh"],
        ["padding-inline", spacing],
      ],
    },
    text: { selector: slot("line-content"), base: [["min-width", "0"]] },
  },
  variants: {
    variant: {
      slot: "line",
      attribute: "data-variant",
      options: {
        default: [],
        added: [["background-color", mix("success", 10)]],
        removed: [["background-color", mix("destructive", 10)]],
        highlighted: [["background-color", token("--muted")]],
      },
    },
  },
  defaults: { variant: "default" },
  states: [
    {
      selector: `${line}::before`,
      declarations: [
        ["min-width", size(6)],
        ["text-align", "end"],
        ["color", muted],
      ],
    },
    {
      selector: `${line}::after`,
      declarations: [
        ["position", "absolute"],
        ["inset-inline-start", size(1)],
        ["top", "0"],
        ["color", muted],
        ["user-select", "none"],
      ],
    },
    {
      selector: `${line}[data-variant="added"]::after`,
      declarations: [
        ["content", '"+"'],
        ["color", token("--success")],
      ],
    },
    {
      selector: `${line}[data-variant="removed"]::after`,
      declarations: [
        ["content", '"−"'],
        ["color", destructive],
      ],
    },
    {
      selector: `${content}[data-numbered] ${line}`,
      declarations: [
        ["grid-column", "span 2 / span 2"],
        ["display", "grid"],
        ["grid-template-columns", "subgrid"],
        ["column-gap", token("--ui-space-group")],
        ["counter-increment", "line"],
      ],
    },
    {
      selector: `${content}[data-numbered] ${line}::before`,
      declarations: [
        ["content", "counter(line)"],
        ["content", 'counter(line) / ""'],
        ["user-select", "none"],
      ],
    },
  ],
})

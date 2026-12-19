import { defineRecipe, token, type Rule } from "#system/recipes/define"

const trace = '[data-slot="trace"]'
const slot = (name: string) => `[data-slot="trace-${name}"]`
const line = slot("line")
const icon = slot("icon")
const title = slot("title")
const trigger = slot("collapsible-trigger")
const inner = slot("collapsible-content-inner")
const collapsibleContent = slot("collapsible-content")
const steps = `${trace}.ui-steps`
const s = (i: number) => `calc(var(--spacing) * ${i})`
const muted = token("--muted-foreground")
const ink = token("--foreground")
const error = token("--destructive")
const gap = ["gap", token("--ui-space-inline")] as const
const narrow = [
  ["width", "fit-content"],
  ["max-width", "100%"],
  ["min-width", "0"],
] as const
const col = [
  ["display", "flex"],
  ["flex-direction", "column"],
  ["width", "100%"],
  ["min-width", "0"],
] as const
const flex = [
  ["display", "flex"],
  ["align-items", "center"],
] as const
const control = [
  ["border-radius", token("--ui-radius-md")],
  ["text-align", "left"],
  ["outline", "none"],
] as const
const type = [
  ["font-size", token("--ui-text")],
  ["line-height", token("--ui-leading")],
] as const
const rule = (selector: string, declarations: Rule["declarations"], media?: string): Rule => ({
  selector,
  declarations,
  media,
})

export const traceRecipe = defineRecipe({
  slots: {
    root: { selector: trace, base: [...col, gap] },
    line: {
      selector: line,
      base: [
        ...flex,
        ...narrow,
        gap,
        ...type,
        ["color", muted],
        ["transition-property", "color, background-color, border-color"],
        ["transition-duration", "150ms"],
      ],
    },
    icon: {
      selector: icon,
      base: [
        ...flex,
        ["width", s(4)],
        ["height", s(4)],
        ["flex-shrink", "0"],
        ["justify-content", "center"],
      ],
    },
    title: {
      selector: title,
      base: [
        ["min-width", "0"],
        ["overflow", "hidden"],
        ["text-overflow", "ellipsis"],
        ["white-space", "nowrap"],
      ],
    },
    description: {
      selector: slot("description"),
      base: [
        ["flex-shrink", "0"],
        ["color", "color-mix(in oklab,var(--muted-foreground) 70%,transparent)"],
        ["font-variant-numeric", "tabular-nums"],
      ],
    },
    collapsible: { selector: slot("collapsible"), base: col },
    trigger: {
      selector: trigger,
      base: [
        ...flex,
        ...narrow,
        ...control,
        ["cursor", token("--ui-cursor")],
        ["gap", token("--ui-space-detail")],
        ["color", muted],
        ["transition-property", "color, background-color, border-color"],
        ["transition-duration", "150ms"],
      ],
    },
    content: {
      selector: collapsibleContent,
      base: [
        ["height", token("--collapsible-panel-height")],
        ["min-width", "0"],
        ["overflow", "hidden"],
        ["transition-property", "height"],
        ["transition-duration", "200ms"],
      ],
    },
    inner: {
      selector: inner,
      base: [
        ["margin-top", s(2)],
        ["margin-bottom", s(1)],
        ["margin-inline-start", "calc(var(--spacing) * 2 - 1px)"],
        ["min-width", "0"],
        ["border-inline-start-width", "1px"],
        ["padding-inline-end", s(1)],
        ["padding-inline-start", s(4)],
        ["line-height", "1.625"],
        ["overflow-wrap", "break-word"],
        ["color", muted],
      ],
    },
    row: { selector: slot("row"), base: [...flex, gap, ["padding-inline-end", s(8)]] },
  },
  defaults: {},
  variants: {},
  states: [
    rule(`${trace} > :has(> ${line})`, [["display", "flex"], ...narrow, ...control]),
    rule(`${trace} > :has(> ${line}):focus-visible, ${trigger}:focus-visible`, [
      ["box-shadow", "0 0 0 1px var(--ring)"],
    ]),
    rule(steps, [
      ["gap", "0"],
      ["margin-inline", "calc(var(--ui-space-inline) * -1)"],
      ["width", "auto"],
    ]),
    rule(`:is(a, button) ${line}`, [["cursor", token("--ui-cursor")]]),
    rule(`:is(a, button):hover ${line}, ${line}[data-status="success"], ${trigger}:hover`, [
      ["color", ink],
    ]),
    rule(
      `${line}[data-status="error"], :is(a, button):hover ${line}[data-status="error"], ${trigger}:has([data-status="error"])`,
      [["color", error]],
    ),
    rule(`${line}[data-status="success"] > ${icon}`, [["color", token("--success")]]),
    rule(`${line}[data-status="pending"]`, [["opacity", ".6"]]),
    rule(
      `${line}[data-status="running"] > ${title}`,
      [
        [
          "background-image",
          "linear-gradient(110deg,currentColor 35%,color-mix(in oklab,currentColor 20%,transparent) 50%,currentColor 65%)",
        ],
        ["background-size", "250% 100%"],
        ["background-clip", "text"],
        ["-webkit-text-fill-color", "transparent"],
        ["animation", "amenus-trace-shimmer 2s linear infinite"],
      ],
      "(prefers-reduced-motion: no-preference)",
    ),
    rule(`${icon} svg`, [["pointer-events", "none"]]),
    rule(`${icon} svg:not([class*="size-"])`, [
      ["width", s(4)],
      ["height", s(4)],
    ]),
    rule(`${title} ~ ${icon}`, [["margin-left", s(-1)]]),
    rule(`${steps} ${slot("description")}`, [
      ["margin-inline-start", "auto"],
      ["font-family", token("--ui-mono")],
      ["font-size", token("--ui-text-xs")],
      ["line-height", token("--ui-text-xs-leading")],
      ["color", muted],
    ]),
    rule(`${steps} ${trigger}`, [["width", "100%"], gap]),
    rule(`${trigger} > ${icon}:last-child`, [
      ["transition-property", "rotate"],
      ["transition-duration", "150ms"],
    ]),
    rule(`${trigger}[aria-expanded="true"] > ${icon}:last-child`, [["rotate", "90deg"]]),
    rule(`${collapsibleContent}:is([data-ending-style],[data-starting-style])`, [["height", "0"]]),
    rule(`${steps} ${inner}`, [
      ["margin-top", "0"],
      ["margin-bottom", s(2)],
      ["margin-inline-start", s(4)],
      ["font-size", token("--ui-text-xs")],
    ]),
  ],
  keyframes: [
    {
      name: "amenus-trace-shimmer",
      frames: [
        { selector: "from", declarations: [["background-position", "100% 0"]] },
        { selector: "to", declarations: [["background-position", "0 0"]] },
      ],
    },
  ],
})

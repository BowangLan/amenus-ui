import { defineRecipe, renderRule, token } from "#system/recipes/define"
import type { ResolvedTokens } from "../resolve.js"

const group = (name: string) => `[data-slot="${name}-group"]`
const message = '[data-slot="message"]'
const avatar = '[data-slot="message-avatar"]'
const content = '[data-slot="message-content"]'
const header = '[data-slot="message-header"]'
const footer = '[data-slot="message-footer"]'
const bubble = '[data-slot="bubble"]'
const text = '[data-slot="bubble-content"]'
const reactions = '[data-slot="bubble-reactions"]'
const end = `${message}[data-align="end"]`
const joined = `${content}[data-grouped="true"]`
const joins = ':is(.ui-bubble, [data-slot="attachment"])'
const joinParts = ':is(.ui-bubble-content, [data-slot="attachment"])'
const step = (n: number) => `calc(var(--spacing) * ${n})`
const chatType = [
  ["font-size", token("--ui-chat-text")],
  ["line-height", token("--ui-chat-leading")],
] as const
const smallType = [
  ["font-size", token("--ui-text")],
  ["line-height", token("--ui-leading")],
] as const
const groupLayout = [
  ["display", "flex"],
  ["min-width", "0"],
  ["flex-direction", "column"],
  ["gap", token("--ui-space-inline")],
] as const
const messageMeta = [
  ["display", "flex"],
  ["max-width", "100%"],
  ["min-width", "0"],
  ["align-items", "center"],
  ["padding-inline", token("--ui-space-group")],
  ["font-size", token("--ui-text-xs")],
  ["line-height", token("--ui-text-xs-leading")],
  ["font-weight", token("--ui-medium")],
  ["color", token("--muted-foreground")],
] as const

export const messageRecipe = defineRecipe({
  slots: {
    group: { selector: group("message"), base: groupLayout },
    root: {
      selector: message,
      base: [
        ["position", "relative"],
        ["display", "flex"],
        ["width", "100%"],
        ["min-width", "0"],
        ["gap", token("--ui-space-inline")],
        ...chatType,
      ],
    },
    avatar: {
      selector: avatar,
      base: [
        ["display", "flex"],
        ["width", "fit-content"],
        ["min-width", step(6)],
        ["flex-shrink", "0"],
        ["align-items", "center"],
        ["justify-content", "center"],
        ["align-self", "end"],
        ["overflow", "hidden"],
        ["border-radius", "9999px"],
        ["background-color", token("--muted")],
      ],
    },
    content: {
      selector: content,
      base: [
        ...groupLayout,
        ["width", "100%"],
        ["gap", token("--ui-space-tight")],
        ["overflow-wrap", "break-word"],
      ],
    },
    header: { selector: header, base: messageMeta },
    footer: { selector: footer, base: [...messageMeta, ["gap", token("--ui-space-detail")]] },
  },
  variants: {
    align: {
      slot: "root",
      attribute: "data-align",
      options: {
        start: [],
        end: [["flex-direction", "row-reverse"]],
      },
    },
  },
  defaults: { align: "start" },
  states: [
    {
      selector: `${message}:has(${footer}) ${avatar}`,
      declarations: [["translate", `0 calc(-1 * ${step(8)})`]],
    },
    { selector: `${end} ${content} > [data-slot]`, declarations: [["align-self", "end"]] },
    { selector: joined, declarations: [["gap", token("--ui-space-detail")]] },
    { selector: `${end} ${joined}`, declarations: [["align-items", "end"]] },
    {
      selector: `${message}:has([data-variant="ghost"]) :is(${header}, ${footer})`,
      declarations: [["padding-inline", "0"]],
    },
    { selector: `${end} ${footer}`, declarations: [["justify-content", "end"]] },
    {
      selector: `${footer} > svg`,
      declarations: [
        ["width", step(3.5)],
        ["height", step(3.5)],
      ],
    },
    {
      selector: `${joined} > [data-slot="attachment"]`,
      declarations: [
        ["--ui-bubble-radius", token("--ui-panel-radius")],
        ["border-radius", token("--ui-panel-radius")],
      ],
    },
    {
      selector: `${joined} > ${joins}:has(+ ${joins})`,
      declarations: [["--join-bottom", token("--ui-radius-sm")]],
    },
    {
      selector: `${joined} > ${joins} + ${joins}`,
      declarations: [["--join-top", token("--ui-radius-sm")]],
    },
    {
      selector: `[data-align="start"] > ${joined} ${joinParts}`,
      declarations: [
        ["border-start-start-radius", "var(--join-top, var(--ui-bubble-radius))"],
        ["border-end-start-radius", "var(--join-bottom, var(--ui-bubble-radius))"],
      ],
    },
    {
      selector: `[data-align="end"] > ${joined} ${joinParts}`,
      declarations: [
        ["border-start-end-radius", "var(--join-top, var(--ui-bubble-radius))"],
        ["border-end-end-radius", "var(--join-bottom, var(--ui-bubble-radius))"],
      ],
    },
  ],
})

const contentSelector = (variant: string) => `${bubble}[data-variant="${variant}"] > ${text}`
const mutedHover = [
  ["background-color", token("--muted")],
  ["color", token("--foreground")],
] as const
const outgoing = `:is(${contentSelector("default")}, ${contentSelector("outgoing")})`

export const bubbleRecipe = defineRecipe({
  slots: {
    group: { selector: group("bubble"), base: groupLayout },
    root: {
      selector: bubble,
      base: [
        ["position", "relative"],
        ["display", "flex"],
        ["min-width", "0"],
        ["flex-direction", "column"],
        ["gap", token("--ui-space-detail")],
        ["width", "fit-content"],
        ["max-width", token("--ui-message-width")],
      ],
    },
    content: {
      selector: text,
      base: [
        ...chatType,
        ["--ui-bubble-radius", "12px"],
        ["width", "fit-content"],
        ["max-width", "100%"],
        ["min-width", "0"],
        ["overflow", "hidden"],
        ["overflow-wrap", "anywhere"],
        ["padding", "var(--ui-space-inline) var(--ui-space-group)"],
        ["border", "1px solid transparent"],
        ["border-radius", token("--ui-bubble-radius")],
      ],
    },
    reactions: {
      selector: reactions,
      base: [
        ...smallType,
        ["position", "absolute"],
        ["z-index", "10"],
        ["display", "flex"],
        ["width", "fit-content"],
        ["flex-shrink", "0"],
        ["align-items", "center"],
        ["justify-content", "center"],
        ["gap", token("--ui-space-detail")],
        ["border-radius", "9999px"],
        ["background-color", token("--muted")],
        ["padding-inline", step(1.5)],
        ["padding-block", step(0.5)],
        ["box-shadow", "0 0 0 3px var(--card)"],
      ],
    },
  },
  variants: {
    variant: {
      slot: "root",
      attribute: "data-variant",
      options: {
        default: [],
        outgoing: [],
        incoming: [],
        secondary: [],
        muted: [],
        tinted: [],
        outline: [],
        ghost: [
          ["max-width", "100%"],
          ["border-style", "none"],
        ],
        destructive: [],
      },
    },
    side: {
      slot: "reactions",
      attribute: "data-side",
      options: {
        top: [
          ["top", "0"],
          ["translate", "0 -75%"],
        ],
        bottom: [
          ["bottom", "0"],
          ["translate", "0 75%"],
        ],
      },
    },
    reactionAlign: {
      slot: "reactions",
      attribute: "data-align",
      options: {
        start: [["left", step(3)]],
        end: [["right", step(3)]],
      },
    },
  },
  defaults: { variant: "default", side: "bottom", reactionAlign: "end" },
  states: [
    {
      selector: `${end} ${bubble}, ${bubble}[data-align="end"], ${bubble}[data-align="end"] ${text}`,
      declarations: [["align-self", "end"]],
    },
    { selector: `button${text}`, declarations: [["text-align", "left"]] },
    {
      selector: `:is(button, a)${text}`,
      declarations: [
        ["outline-style", "none"],
        [
          "transition-property",
          "color, background-color, border-color, outline-color, text-decoration-color, fill, stroke",
        ],
        ["transition-duration", "var(--tw-duration, var(--default-transition-duration))"],
        ["transition-timing-function", "var(--tw-ease, var(--default-transition-timing-function))"],
      ],
    },
    {
      selector: `:is(button, a)${text}:focus-visible`,
      declarations: [
        ["border-color", token("--ring")],
        ["box-shadow", "0 0 0 1px var(--ring)"],
      ],
    },
    {
      selector: outgoing,
      declarations: [
        ["color", token("--ui-message-fg")],
        ["background-color", token("--ui-message")],
      ],
    },
    {
      selector: `${outgoing}:is(button, a):hover`,
      declarations: [["background-color", token("--ui-message-hover")]],
    },
    {
      selector: contentSelector("incoming"),
      declarations: [["background-color", token("--muted")]],
    },
    {
      selector: contentSelector("secondary"),
      declarations: [
        ["background-color", token("--secondary")],
        ["color", token("--secondary-foreground")],
      ],
    },
    {
      selector: `${contentSelector("secondary")}:is(button, a):hover`,
      media: "(hover: hover)",
      declarations: [
        ["background-color", "color-mix(in oklch, var(--secondary), var(--foreground) 5%)"],
      ],
    },
    { selector: contentSelector("muted"), declarations: [["background-color", token("--muted")]] },
    {
      selector: `${contentSelector("muted")}:is(button, a):hover`,
      media: "(hover: hover)",
      declarations: [
        ["background-color", "color-mix(in oklch, var(--muted), var(--foreground) 5%)"],
      ],
    },
    {
      selector: contentSelector("tinted"),
      declarations: [
        ["color", token("--foreground")],
        ["background-color", "color-mix(in oklab, var(--primary) 12%, var(--background))"],
      ],
    },
    {
      selector: `${contentSelector("tinted")}:is(button, a):hover`,
      declarations: [
        ["background-color", "color-mix(in oklab, var(--primary) 18%, var(--background))"],
      ],
    },
    {
      selector: contentSelector("outline"),
      declarations: [
        ["border-color", token("--border")],
        ["background-color", token("--background")],
      ],
    },
    {
      selector: contentSelector("ghost"),
      declarations: [
        ["border-radius", "0"],
        ["background-color", "transparent"],
        ["padding", "0"],
      ],
    },
    {
      selector: `:is(${contentSelector("outline")}, ${contentSelector("ghost")}):is(button, a):hover`,
      media: "(hover: hover)",
      declarations: mutedHover,
    },
    {
      selector: contentSelector("destructive"),
      declarations: [
        ["color", token("--destructive")],
        ["background-color", token("--danger-tint")],
      ],
    },
    {
      selector: `${contentSelector("destructive")}:is(button, a):hover`,
      declarations: [["background-color", token("--danger-highlight")]],
    },
    { selector: `${reactions}:has(button)`, declarations: [["padding", "0"]] },
  ],
})

export function renderMessageProfile(
  msg: NonNullable<ResolvedTokens["components"]["detailAppearance"]>["message"],
) {
  if (!msg) return ""
  const rules = []
  const incoming = ".ui-incoming > .ui-bubble-content"
  if (msg.bubble)
    rules.push(
      renderRule({
        selector: ".ui-bubble-content",
        declarations: [
          ["--ui-bubble-radius", msg.bubble.radius],
          ["border-width", msg.bubble.borderWidth],
        ],
      }),
    )
  if (msg.incoming?.mode === "prose")
    rules.push(
      renderRule({
        selector: ".ui-incoming",
        declarations: [
          ["width", "100%"],
          ["max-width", "100%"],
        ],
      }),
      renderRule({
        selector: incoming,
        declarations: [
          ["width", "100%"],
          ["padding", "0"],
          ["background", "transparent"],
          ["border-width", "0"],
          ["border-radius", "0"],
        ],
      }),
    )
  if (msg.incoming?.mode === "flush")
    rules.push(
      renderRule({
        selector: incoming,
        declarations: [
          ["padding-inline", "0"],
          ["background", "transparent"],
        ],
      }),
    )
  if (msg.outgoing)
    rules.push(
      renderRule({
        selector: ".ui-outgoing > .ui-bubble-content",
        declarations: [
          ["--ui-bubble-radius", msg.outgoing.radius],
          ["border-width", msg.outgoing.borderWidth],
        ],
      }),
    )
  if (msg.footerButton) {
    const b = msg.footerButton
    const selector = `${footer} .ui-button`
    rules.push(
      renderRule({
        selector,
        declarations: [
          ["--control-size", b.size],
          ["--control-icon", b.iconSize],
          ["border-radius", b.radius],
          ["color", b.ink],
        ],
      }),
      renderRule({ selector: `${selector}:hover`, declarations: [["color", b.hoverInk]] }),
    )
  }
  return rules.join("\n")
}

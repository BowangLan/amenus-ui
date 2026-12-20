import { defineRecipe, token } from "#system/recipes/define"

const viewport = '[data-slot="message-scroller-viewport"]'
const button = '[data-slot="message-scroller-button"]'
export const messageScrollerRecipe = defineRecipe({
  slots: {
    root: {
      selector: '[data-slot="message-scroller"]',
      base: [
        ["position", "relative"],
        ["display", "flex"],
        ["width", "100%"],
        ["height", "100%"],
        ["min-height", "0"],
        ["flex-direction", "column"],
        ["overflow", "hidden"],
      ],
    },
    viewport: {
      selector: viewport,
      base: [
        ["width", "100%"],
        ["height", "100%"],
        ["min-height", "0"],
        ["min-width", "0"],
        ["scrollbar-width", "thin"],
        ["scrollbar-gutter", "stable"],
        ["overflow-y", "auto"],
        ["overscroll-behavior", "contain"],
        ["contain", "content"],
      ],
    },
    content: {
      selector: '[data-slot="message-scroller-content"]',
      base: [
        ["display", "flex"],
        ["height", "max-content"],
        ["min-height", "100%"],
        ["flex-direction", "column"],
        ["gap", token("--ui-space-display")],
      ],
    },
    item: {
      selector: '[data-slot="message-scroller-item"]',
      base: [
        ["min-width", "0"],
        ["flex-shrink", "0"],
        ["contain-intrinsic-size", "auto 10rem"],
        ["content-visibility", "auto"],
      ],
    },
  },
  variants: {},
  defaults: {},
  states: [
    {
      selector: `${viewport}[data-autoscrolling]`,
      declarations: [["scrollbar-color", "transparent transparent"]],
    },
    { selector: `${viewport}[data-pending-scroll]`, declarations: [["visibility", "hidden"]] },
  ],
})

export const messageScrollerButtonRecipe = defineRecipe({
  slots: {
    root: {
      selector: button,
      base: [
        ["position", "absolute"],
        ["inset-inline-start", "50%"],
        ["--ui-scroll-button-x", "-50%"],
        ["--ui-scroll-button-y", "0px"],
        ["translate", "var(--ui-scroll-button-x) var(--ui-scroll-button-y)"],
        ["border-color", token("--border")],
        ["background-color", token("--background")],
        ["color", token("--foreground")],
        ["transition-property", "translate, scale, opacity"],
        ["transition-duration", "200ms"],
        ["transition-timing-function", token("--default-transition-timing-function")],
      ],
    },
    label: {
      selector: '[data-slot="message-scroller-button-label"]',
      base: [
        ["position", "absolute"],
        ["width", "1px"],
        ["height", "1px"],
        ["padding", "0"],
        ["margin", "-1px"],
        ["overflow", "hidden"],
        ["clip", "rect(0, 0, 0, 0)"],
        ["white-space", "nowrap"],
        ["border-width", "0"],
      ],
    },
  },
  variants: {
    direction: {
      slot: "root",
      attribute: "data-direction",
      options: {
        start: [["top", "calc(var(--spacing) * 4)"]],
        end: [["bottom", "calc(var(--spacing) * 4)"]],
      },
    },
  },
  defaults: { direction: "end" },
  states: [
    {
      selector: `${button}:hover`,
      media: "(hover: hover)",
      declarations: [
        ["background-color", token("--muted")],
        ["color", token("--foreground")],
      ],
    },
    {
      selector: `${button}[data-active="false"]`,
      declarations: [
        ["pointer-events", "none"],
        ["scale", ".95"],
        ["opacity", "0"],
        ["transition-duration", "400ms"],
        ["transition-timing-function", "cubic-bezier(.7, 0, .84, 0)"],
      ],
    },
    {
      selector: `${button}[data-active="true"]`,
      declarations: [
        ["--ui-scroll-button-y", "0px"],
        ["scale", "1"],
        ["opacity", "1"],
        ["transition-timing-function", "cubic-bezier(.23, 1, .32, 1)"],
      ],
    },
    {
      selector: `${button}[data-direction="end"][data-active="false"]`,
      declarations: [["--ui-scroll-button-y", "100%"]],
    },
    {
      selector: `${button}[data-direction="start"][data-active="false"]`,
      declarations: [["--ui-scroll-button-y", "-100%"]],
    },
    {
      selector: `${button}:where(:dir(rtl), [dir="rtl"] *)`,
      declarations: [["--ui-scroll-button-x", "50%"]],
    },
    { selector: `${button}[data-direction="start"] svg`, declarations: [["rotate", "180deg"]] },
  ],
})

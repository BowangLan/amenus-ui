import { defineRecipe, token, type Declaration, type Rule } from "#system/recipes/define"

const slot = (name: string) => `[data-slot="drawer-${name}"]`
const popup = slot("popup")
const overlay = slot("overlay")
const handle = slot("swipe-handle")
const content = slot("content")
const overlayZ = token("--ui-z-overlay")
const section = token("--ui-space-section")
const finishDuration: Declaration = [
  "transition-duration",
  "calc(var(--drawer-swipe-strength) * 400ms)",
]
const durationZero: Declaration = ["transition-duration", "0s"]
const axis = (value: "x" | "y") => `${popup}[data-swipe-axis="${value}"]`
const dir = (value: "down" | "up" | "left" | "right") => `${popup}[data-swipe-direction="${value}"]`
const phase = ":is([data-starting-style], [data-ending-style])"
const motion = "(prefers-reduced-motion: no-preference)"
const font: Declaration[] = [
  ["font-size", token("--ui-text")],
  ["line-height", token("--ui-leading")],
]
const flexCol: Declaration[] = [
  ["display", "flex"],
  ["flex-direction", "column"],
]
const safeTransition = (selector: string, prop: string): Rule => ({
  selector,
  media: motion,
  declarations: [["transition-property", prop]],
})

export const drawerRecipe = defineRecipe({
  slots: {
    viewport: {
      selector: slot("viewport"),
      base: [
        ["position", "fixed"],
        ["inset", "0"],
        ["z-index", overlayZ],
        ["pointer-events", "none"],
        ["user-select", "none"],
      ],
    },
    overlay: {
      selector: overlay,
      base: [
        ["position", "fixed"],
        ["inset", "0"],
        ["z-index", overlayZ],
        ["min-height", "100dvh"],
        ["background-color", token("--ui-backdrop")],
        [
          "opacity",
          "max(var(--drawer-overlay-min-opacity, 0), calc(1 - var(--drawer-swipe-progress)))",
        ],
        ["transition-duration", "450ms"],
        ["transition-timing-function", "cubic-bezier(0.32, 0.72, 0, 1)"],
        ["user-select", "none"],
      ],
    },
    popup: {
      selector: popup,
      base: [
        ["pointer-events", "auto"],
        ["position", "fixed"],
        ["z-index", overlayZ],
        ["margin", "var(--drawer-inset, 0px)"],
        ...flexCol,
        ["height", token("--drawer-content-height")],
        ["max-height", "var(--drawer-content-max-height, none)"],
        ["min-height", "0"],
        ["width", "var(--drawer-content-width, auto)"],
        [
          "transform",
          "translate3d(var(--translate-x, 0px), var(--translate-y, 0px), 0) scale(var(--stack-scale))",
        ],
        ["background-color", token("--popover")],
        ["color", token("--popover-foreground")],
        ...font,
        ["transition-duration", "450ms"],
        ["transition-timing-function", "cubic-bezier(0.22, 1, 0.36, 1)"],
        ["will-change", "transform"],
        ["outline", "none"],
        ["user-select", "none"],
        ["interpolate-size", "allow-keywords"],
        ["--drawer-content-height", "var(--drawer-height, auto)"],
        ["--bleed", "3rem"],
        ["--peek", "1rem"],
        ["--stack-height", "var(--drawer-frontmost-height, var(--drawer-height, 0px))"],
        [
          "--stack-peek-offset",
          "max(0px, calc((var(--nested-drawers) - var(--stack-progress)) * var(--peek)))",
        ],
        ["--stack-progress", "clamp(0, var(--drawer-swipe-progress), 1)"],
        ["--stack-scale-base", "max(0, calc(1 - (var(--nested-drawers) * var(--stack-step))))"],
        [
          "--stack-scale",
          "clamp(0, calc(var(--stack-scale-base) + (var(--stack-step) * var(--stack-progress))), 1)",
        ],
        ["--stack-shrink", "calc(1 - var(--stack-scale))"],
        ["--stack-step", ".05"],
      ],
    },
    handle: {
      selector: handle,
      base: [
        ["position", "relative"],
        ["z-index", "10"],
        ["display", "flex"],
        ["flex-shrink", "0"],
        ["cursor", "grab"],
        ["transition-duration", "200ms"],
      ],
    },
    content: {
      selector: content,
      base: [
        ...flexCol,
        ["min-height", "0"],
        ["flex", "1"],
        ["overflow", "hidden"],
        ["overscroll-behavior", "contain"],
        ["border-radius", "inherit"],
        ["transition-duration", "300ms"],
        ["transition-timing-function", "cubic-bezier(0.45, 1.005, 0, 1.005)"],
        ["user-select", "text"],
      ],
    },
    header: {
      selector: slot("header"),
      base: [
        ...flexCol,
        ["flex-shrink", "0"],
        ["gap", "calc(var(--spacing) * .5)"],
        ["padding", section],
        ["padding-bottom", "0"],
      ],
    },
    footer: {
      selector: slot("footer"),
      base: [
        ...flexCol,
        ["flex-shrink", "0"],
        ["margin-top", "auto"],
        ["gap", token("--ui-space-inline")],
        ["padding", section],
        ["padding-top", "0"],
      ],
    },
    title: {
      selector: slot("title"),
      base: [
        ...font,
        ["text-wrap", "balance"],
        ["font-weight", token("--ui-semibold")],
        ["color", token("--foreground")],
      ],
    },
    description: {
      selector: slot("description"),
      base: [...font, ["text-wrap", "pretty"], ["color", token("--muted-foreground")]],
    },
  },
  variants: {},
  defaults: {},
  states: [
    {
      selector: overlay,
      supports: "(-webkit-touch-callout: none)",
      declarations: [["position", "absolute"]],
    },
    {
      selector: `${slot("viewport")}[data-modal="true"]`,
      declarations: [["pointer-events", "auto"]],
    },
    safeTransition(overlay, "opacity"),
    safeTransition(popup, "transform, height, opacity, filter"),
    safeTransition(handle, "opacity"),
    safeTransition(content, "opacity"),
    {
      selector: `${overlay}[data-snap-points]`,
      declarations: [["--drawer-overlay-min-opacity", ".5"]],
    },
    { selector: `${overlay}${phase}`, declarations: [["opacity", "0"]] },
    {
      selector: `${overlay}[data-ending-style]`,
      declarations: [["pointer-events", "none"], finishDuration],
    },
    { selector: `${overlay}[data-swiping]`, declarations: [durationZero] },
    {
      selector: `${popup}[data-nested-drawer-open]`,
      declarations: [
        ["overflow", "hidden"],
        ["filter", "brightness(.95)"],
      ],
    },
    {
      selector: `${popup}${phase}`,
      media: motion,
      declarations: [["transform", token("--closed-transform")]],
    },
    {
      selector: `${popup}[data-ending-style]`,
      declarations: [["opacity", ".9999"], finishDuration],
    },
    {
      selector: `${popup}:is([data-nested-drawer-swiping], [data-swiping])`,
      declarations: [durationZero],
    },
    {
      selector: `${popup}[data-ending-style]:is([data-nested-drawer-swiping], [data-swiping])`,
      declarations: [finishDuration],
    },
    {
      selector: `${popup}::after`,
      declarations: [
        ["content", '""'],
        ["pointer-events", "none"],
        ["position", "absolute"],
        ["background-color", "var(--drawer-bleed-background, var(--popover))"],
      ],
    },
    {
      selector: axis("x"),
      declarations: [
        ["--drawer-content-width", "75%"],
        ["inset-block", "0"],
        ["flex-direction", "row"],
      ],
    },
    {
      selector: axis("x"),
      media: "(width >= 40rem)",
      declarations: [["--drawer-content-width", "24rem"]],
    },
    {
      selector: axis("y"),
      declarations: [
        ["--drawer-content-max-height", "calc(100dvh - 6rem)"],
        ["inset-inline", "0"],
      ],
    },
    {
      selector: `${axis("y")}[data-snap-points]`,
      declarations: [["--drawer-content-height", "100dvh"]],
    },
    {
      selector: `${axis("y")}[data-nested-drawer-open]`,
      declarations: [["height", token("--stack-height")]],
    },
    {
      selector: `${axis("x")}::after`,
      declarations: [
        ["inset-block", "0"],
        ["width", token("--bleed")],
      ],
    },
    {
      selector: `${axis("y")}::after`,
      declarations: [
        ["inset-inline", "0"],
        ["height", token("--bleed")],
      ],
    },
    {
      selector: dir("down"),
      declarations: [
        ["bottom", "0"],
        ["transform-origin", "bottom"],
        ["border-top", "1px solid"],
        ["border-top-left-radius", token("--ui-panel-radius")],
        ["border-top-right-radius", token("--ui-panel-radius")],
        ["--closed-transform", "translate3d(0, calc(100% + var(--drawer-inset, 0px) + 2px), 0)"],
        [
          "--translate-y",
          "calc(var(--drawer-snap-point-offset, 0px) + var(--drawer-swipe-movement-y) - var(--stack-peek-offset) - (var(--stack-shrink) * var(--stack-height)))",
        ],
      ],
    },
    {
      selector: dir("up"),
      declarations: [
        ["top", "0"],
        ["transform-origin", "top"],
        ["border-bottom", "1px solid"],
        ["border-bottom-left-radius", token("--ui-panel-radius")],
        ["border-bottom-right-radius", token("--ui-panel-radius")],
        ["--closed-transform", "translate3d(0, calc(-100% - var(--drawer-inset, 0px) - 2px), 0)"],
        [
          "--translate-y",
          "calc(var(--drawer-snap-point-offset, 0px) + var(--drawer-swipe-movement-y) + var(--stack-peek-offset) + (var(--stack-shrink) * var(--stack-height)))",
        ],
      ],
    },
    {
      selector: dir("left"),
      declarations: [
        ["left", "0"],
        ["transform-origin", "left"],
        ["border-right", "1px solid"],
        ["border-top-right-radius", token("--ui-panel-radius")],
        ["border-bottom-right-radius", token("--ui-panel-radius")],
        ["--closed-transform", "translate3d(calc(-100% - var(--drawer-inset, 0px) - 2px), 0, 0)"],
        [
          "--translate-x",
          "calc(var(--drawer-swipe-movement-x) + var(--stack-peek-offset) + (var(--stack-shrink) * 100%))",
        ],
      ],
    },
    {
      selector: dir("right"),
      declarations: [
        ["right", "0"],
        ["transform-origin", "right"],
        ["border-left", "1px solid"],
        ["border-top-left-radius", token("--ui-panel-radius")],
        ["border-bottom-left-radius", token("--ui-panel-radius")],
        ["--closed-transform", "translate3d(calc(100% + var(--drawer-inset, 0px) + 2px), 0, 0)"],
        [
          "--translate-x",
          "calc(var(--drawer-swipe-movement-x) - var(--stack-peek-offset) - (var(--stack-shrink) * 100%))",
        ],
      ],
    },
    ...(
      [
        ["down", "top"],
        ["up", "bottom"],
        ["left", "right"],
        ["right", "left"],
      ] as const
    ).map(([direction, edge]): Rule => ({
      selector: `${dir(direction)}::after`,
      declarations: [[edge, "100%"]],
    })),
    {
      selector: `${popup}[data-nested-drawer-open] :is(${handle},${content})`,
      declarations: [["opacity", "0"]],
    },
    {
      selector: `${popup}[data-nested-drawer-swiping] :is(${handle},${content})`,
      declarations: [["opacity", "1"]],
    },
    { selector: `${popup}[data-swiping] ${content}`, declarations: [["user-select", "none"]] },
    {
      selector: `${axis("x")} ${handle}`,
      declarations: [
        ["height", "100%"],
        ["width", "calc(var(--spacing) * 3)"],
        ["align-items", "center"],
      ],
    },
    {
      selector: `${axis("y")} ${handle}`,
      declarations: [
        ["height", "calc(var(--spacing) * 3)"],
        ["width", "100%"],
        ["justify-content", "center"],
      ],
    },
    { selector: `${dir("down")} ${handle}`, declarations: [["align-items", "end"]] },
    {
      selector: `${dir("up")} ${handle}`,
      declarations: [
        ["order", "9999"],
        ["align-items", "start"],
      ],
    },
    {
      selector: `${dir("left")} ${handle}`,
      declarations: [
        ["order", "9999"],
        ["justify-content", "start"],
      ],
    },
    { selector: `${dir("right")} ${handle}`, declarations: [["justify-content", "end"]] },
    { selector: `${handle}:active`, declarations: [["cursor", "grabbing"]] },
    {
      selector: `${handle}::after`,
      declarations: [
        ["content", '""'],
        ["display", "block"],
        ["flex-shrink", "0"],
        ["border-radius", "9999px"],
        ["background-color", token("--muted")],
      ],
    },
    {
      selector: `${axis("x")} ${handle}::after`,
      declarations: [
        ["height", "calc(var(--spacing) * 24)"],
        ["width", token("--spacing")],
      ],
    },
    {
      selector: `${axis("y")} ${handle}::after`,
      declarations: [
        ["height", token("--spacing")],
        ["width", "calc(var(--spacing) * 24)"],
      ],
    },
    { selector: `${axis("y")} ${slot("header")}`, declarations: [["text-align", "center"]] },
    {
      selector: `${popup} ${slot("header")}`,
      media: "(width >= 48rem)",
      declarations: [["text-align", "left"]],
    },
  ],
})

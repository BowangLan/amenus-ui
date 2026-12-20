import { defineRecipe, token, type Rule } from "#system/recipes/define"

const slot = (name: string) => (name ? `[data-slot="toast-${name}"]` : '[data-slot="toast"]')
const root = slot("")
const motion = "(prefers-reduced-motion: no-preference)"
const end = (direction: string) => `${root}[data-ending-style][data-swipe-direction="${direction}"]`
const inset = "calc(var(--spacing) * 4)"

export const toastRecipe = defineRecipe({
  slots: {
    viewport: {
      selector: slot("viewport"),
      base: [
        ["pointer-events", "none"],
        ["position", "fixed"],
        ["inset-inline", inset],
        ["bottom", inset],
        ["z-index", token("--ui-z-toast")],
        ["margin-inline", "auto"],
        ["width", "auto"],
        ["max-width", "24rem"],
        ["outline", "none"],
      ],
    },
    root: {
      selector: root,
      base: [
        ["pointer-events", "auto"],
        ["position", "absolute"],
        ["right", "0"],
        ["bottom", "0"],
        ["z-index", "calc(1000 - var(--toast-index))"],
        ["width", "100%"],
        ["transform-origin", "bottom"],
        ["border-radius", token("--ui-panel-radius")],
        ["border", "var(--ui-popup-ring) solid var(--ui-overlay-border)"],
        ["background-color", token("--popover")],
        ["color", token("--popover-foreground")],
        ["box-shadow", token("--popup-shadow")],
        ["will-change", "transform"],
        ["outline", "none"],
        ["user-select", "none"],
        ["--gap", ".75rem"],
        ["--height", "var(--toast-frontmost-height, var(--toast-height))"],
        [
          "--offset-y",
          "calc(var(--toast-offset-y) * -1 + var(--toast-index) * var(--gap) * -1 + var(--toast-swipe-movement-y))",
        ],
        ["--peek", ".75rem"],
        ["--scale", "calc(max(0, 1 - (var(--toast-index) * 0.1)))"],
        ["--shrink", "calc(1 - var(--scale))"],
        ["height", token("--height")],
        [
          "transform",
          "translateX(var(--toast-swipe-movement-x)) translateY(calc(var(--toast-swipe-movement-y) - (var(--toast-index) * var(--peek)) - (var(--shrink) * var(--height)))) scale(var(--scale))",
        ],
      ],
    },
    content: {
      selector: slot("content"),
      base: [
        ["display", "flex"],
        ["height", "100%"],
        ["align-items", "center"],
        ["gap", token("--ui-space-row")],
        ["overflow", "hidden"],
        ["padding", token("--ui-space-group")],
      ],
    },
    copy: {
      selector: slot("copy"),
      base: [
        ["display", "flex"],
        ["min-width", "0"],
        ["flex", "1"],
        ["flex-direction", "column"],
        ["gap", token("--ui-space-detail")],
      ],
    },
    title: {
      selector: slot("title"),
      base: [
        ["font-size", token("--ui-text")],
        ["line-height", token("--ui-leading")],
        ["font-weight", token("--ui-medium")],
      ],
    },
    description: {
      selector: slot("description"),
      base: [
        ["font-size", token("--ui-text-xs")],
        ["line-height", token("--ui-text-xs-leading")],
        ["color", token("--muted-foreground")],
      ],
    },
    action: { selector: slot("action"), base: [["flex-shrink", "0"]] },
    close: {
      selector: slot("close"),
      base: [
        ["position", "relative"],
        ["flex-shrink", "0"],
        ["color", token("--muted-foreground")],
      ],
    },
    icon: { selector: slot("icon"), base: [["flex-shrink", "0"]] },
  },
  variants: {
    type: {
      slot: "icon",
      attribute: "data-type",
      options: {
        success: [["color", token("--success")]],
        warning: [["color", token("--warning")]],
        error: [["color", token("--destructive")]],
      },
    },
  },
  defaults: {},
  keyframes: [
    {
      name: "amenus-toast-spin",
      frames: [{ selector: "to", declarations: [["transform", "rotate(360deg)"]] }],
    },
  ],
  states: [
    {
      selector: slot("viewport"),
      media: "(width >= 40rem)",
      declarations: [
        ["right", inset],
        ["left", "auto"],
        ["margin-inline", "0"],
        ["width", "100%"],
      ],
    },
    {
      selector: `${root}:focus-visible`,
      declarations: [
        ["border-color", token("--ring")],
        ["box-shadow", "0 0 0 1px var(--ring), var(--popup-shadow, 0 0 #0000)"],
      ],
    },
    {
      selector: root,
      media: motion,
      declarations: [
        [
          "transition",
          "transform 500ms cubic-bezier(0.22, 1, 0.36, 1), opacity 500ms, height 150ms",
        ],
      ],
    },
    {
      selector: `${root}::after`,
      declarations: [
        ["content", '""'],
        ["position", "absolute"],
        ["top", "100%"],
        ["left", "0"],
        ["height", "calc(var(--gap) + 1px)"],
        ["width", "100%"],
      ],
    },
    {
      selector: `${root}[data-expanded]`,
      declarations: [
        ["height", token("--toast-height")],
        ["transform", "translateX(var(--toast-swipe-movement-x)) translateY(var(--offset-y))"],
      ],
    },
    { selector: `${root}[data-limited]`, declarations: [["opacity", "0"]] },
    {
      selector: `${root}[data-starting-style], ${root}[data-ending-style]:not([data-limited]):not([data-swipe-direction])`,
      media: motion,
      declarations: [["transform", "translateY(150%)"]],
    },
    ...Object.entries({
      down: "translateY(calc(var(--toast-swipe-movement-y) + 150%))",
      left: "translateX(calc(var(--toast-swipe-movement-x) - 150%)) translateY(var(--offset-y))",
      right: "translateX(calc(var(--toast-swipe-movement-x) + 150%)) translateY(var(--offset-y))",
      up: "translateY(calc(var(--toast-swipe-movement-y) - 150%))",
    }).map(([direction, value]): Rule => ({
      selector: end(direction),
      media: motion,
      declarations: [["transform", value]],
    })),
    {
      selector: slot("content"),
      media: motion,
      declarations: [["transition", "opacity 250ms cubic-bezier(0.22, 1, 0.36, 1)"]],
    },
    { selector: `${slot("content")}[data-behind]`, declarations: [["opacity", "0"]] },
    { selector: `${slot("content")}[data-expanded]`, declarations: [["opacity", "1"]] },
    {
      selector: `${slot("close")}::after`,
      declarations: [
        ["content", '""'],
        ["position", "absolute"],
        ["inset", "calc(var(--spacing) * -2)"],
      ],
    },
    { selector: `${slot("close")}:hover`, declarations: [["color", token("--foreground")]] },
    { selector: `${slot("icon")} svg`, declarations: [["pointer-events", "none"]] },
    {
      selector: `${slot("icon")} svg:not([class*="size-"])`,
      declarations: [
        ["width", inset],
        ["height", inset],
      ],
    },
    {
      selector: `${slot("icon")}[data-type="loading"] > svg`,
      media: motion,
      declarations: [["animation", "amenus-toast-spin 1s linear infinite"]],
    },
  ],
})

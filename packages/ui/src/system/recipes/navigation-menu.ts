import { defineRecipe, token, type Declaration, type Rule } from "#system/recipes/define"

const slot = (name: string) => `[data-slot="navigation-menu${name ? `-${name}` : ""}"]`
const list: Declaration[] = [
  ["display", "flex"],
  ["align-items", "center"],
  ["justify-content", "center"],
]
const surface: Declaration[] = [
  ["border-radius", token("--radius")],
  ["background-color", token("--popover")],
  ["color", token("--popover-foreground")],
  [
    "box-shadow",
    "0 0 0 1px var(--ui-overlay-border), 0 1px 3px 0 rgb(0 0 0 / .1), 0 1px 2px -1px rgb(0 0 0 / .1)",
  ],
]
const motion = "(prefers-reduced-motion: no-preference)"
const transition = (value: string): Declaration[] => [
  ["transition-property", value],
  ["transition-duration", token("--ui-overlay-duration")],
  ["transition-timing-function", token("--ui-ease-overlay")],
]
const active: Rule[] = []
for (const [name, state] of [
  ["trigger", ":is([data-popup-open],[data-open])"],
  ["link", "[data-active]"],
] as const) {
  active.push(
    {
      selector: slot(name) + state,
      declarations: [["background-color", "color-mix(in oklab, var(--muted) 50%, transparent)"]],
    },
    {
      selector: `${slot(name)}:focus, ${slot(name)}${state}:focus`,
      declarations: [["background-color", token("--accent")]],
    },
    {
      selector: `${slot(name)}:hover, ${slot(name)}${state}:hover`,
      media: "(hover: hover)",
      declarations: [["background-color", token("--accent")]],
    },
  )
}

export const navigationMenuRecipe = defineRecipe({
  slots: {
    root: {
      selector: slot(""),
      base: [...list, ["position", "relative"], ["max-width", "max-content"], ["flex", "1"]],
    },
    list: {
      selector: slot("list"),
      base: [...list, ["flex", "1"], ["list-style", "none"], ["gap", "0"]],
    },
    item: {
      selector: slot("item"),
      base: [
        ["position", "relative"],
        ["display", "flex"],
        ["align-items", "center"],
      ],
    },
    trigger: {
      selector: `${slot("trigger")}, .ui-navigation-menu-trigger`,
      base: [
        ["display", "inline-flex"],
        ["width", "max-content"],
        ["align-items", "center"],
        ["justify-content", "center"],
        ["font-weight", token("--ui-medium")],
      ],
    },
    triggerIcon: { selector: slot("trigger-icon"), base: [["flex-shrink", "0"]] },
    content: {
      selector: slot("content"),
      base: [
        ["height", "100%"],
        ["width", "auto"],
        ["padding", token("--spacing")],
      ],
    },
    positioner: {
      selector: slot("positioner"),
      base: [
        ["isolation", "isolate"],
        ["z-index", token("--ui-z-overlay")],
        ["height", token("--positioner-height")],
        ["width", token("--positioner-width")],
        ["max-width", token("--available-width")],
      ],
    },
    popup: {
      selector: slot("popup"),
      base: [
        ...surface,
        ["position", "relative"],
        ["height", token("--popup-height")],
        ["width", token("--popup-width")],
        ["transform-origin", token("--transform-origin")],
        ["outline-style", "none"],
      ],
    },
    viewport: {
      selector: slot("viewport"),
      base: [
        ["position", "relative"],
        ["width", "100%"],
        ["height", "100%"],
        ["overflow", "hidden"],
      ],
    },
    link: {
      selector: slot("link"),
      base: [
        ["display", "flex"],
        ["align-items", "center"],
      ],
    },
    indicator: {
      selector: slot("indicator"),
      base: [
        ["top", "100%"],
        ["z-index", "1"],
        ["display", "flex"],
        ["height", "calc(var(--spacing) * 1.5)"],
        ["align-items", "end"],
        ["justify-content", "center"],
        ["overflow", "hidden"],
      ],
    },
    indicatorArrow: {
      selector: slot("indicator-arrow"),
      base: [
        ["position", "relative"],
        ["top", "60%"],
        ["width", "calc(var(--spacing) * 2)"],
        ["height", "calc(var(--spacing) * 2)"],
        ["rotate", "45deg"],
        ["border-top-left-radius", token("--ui-radius-sm")],
        ["background-color", token("--border")],
        ["box-shadow", token("--popup-shadow")],
      ],
    },
  },
  variants: {},
  defaults: {},
  states: [
    ...active,
    {
      selector: `${slot("trigger")}:disabled`,
      declarations: [
        ["pointer-events", "none"],
        ["opacity", ".5"],
      ],
    },
    {
      selector: `${slot("trigger")}:is([data-popup-open],[data-open]) > ${slot("trigger-icon")}`,
      declarations: [["rotate", "180deg"]],
    },
    {
      selector: slot("trigger-icon"),
      media: motion,
      declarations: [["transition", "transform .3s, rotate .3s"]],
    },
    {
      selector: `${slot("")}[data-viewport="false"] ${slot("content")}`,
      declarations: [...surface, ["transition-duration", "300ms"]],
    },
    {
      selector: slot("content"),
      media: motion,
      declarations: transition("opacity, transform, translate"),
    },
    {
      selector: `${slot("content")}:is([data-ending-style],[data-starting-style])`,
      declarations: [["opacity", "0"]],
    },
    {
      selector: `${slot("content")}:is([data-ending-style][data-activation-direction="left"],[data-starting-style][data-activation-direction="right"])`,
      declarations: [["translate", "50%"]],
    },
    {
      selector: `${slot("content")}:is([data-ending-style][data-activation-direction="right"],[data-starting-style][data-activation-direction="left"])`,
      declarations: [["translate", "-50%"]],
    },
    {
      selector: slot("positioner"),
      media: motion,
      declarations: transition("top, left, right, bottom"),
    },
    { selector: `${slot("positioner")}[data-instant]`, declarations: [["transition", "none"]] },
    {
      selector: `${slot("positioner")}[data-side="bottom"]::before`,
      declarations: [
        ["top", "-10px"],
        ["right", "0"],
        ["left", "0"],
      ],
    },
    {
      selector: slot("popup"),
      media: motion,
      declarations: transition("opacity, transform, width, height, scale, translate"),
    },
    {
      selector: `${slot("popup")}:is([data-ending-style],[data-starting-style])`,
      declarations: [
        ["scale", ".9"],
        ["opacity", "0"],
      ],
    },
    {
      selector: `${slot("popup")}[data-ending-style]`,
      declarations: [["transition-duration", "150ms"]],
    },
  ],
})

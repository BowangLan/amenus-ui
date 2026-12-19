import { defineRecipe, token } from "#system/recipes/define"

const root = ".ui-badge"

export const badgeRecipe = defineRecipe({
  slots: {
    root: {
      selector: root,
      base: [
        ["font-variant-numeric", "tabular-nums"],
        ["display", "inline-flex"],
        ["height", token("--ui-badge")],
        ["width", "fit-content"],
        ["flex-shrink", "0"],
        ["align-items", "center"],
        ["justify-content", "center"],
        ["overflow", "hidden"],
        ["white-space", "nowrap"],
        ["border-radius", "9999px"],
        ["gap", "6px"],
        ["padding-inline", "8px"],
        ["font-size", token("--ui-text-xs")],
        ["font-weight", token("--ui-weight")],
        [
          "transition-property",
          "color, background-color, border-color, outline-color, text-decoration-color, fill, stroke, --tw-gradient-from, --tw-gradient-via, --tw-gradient-to",
        ],
        ["transition-duration", "var(--default-transition-duration, 150ms)"],
        [
          "transition-timing-function",
          "var(--default-transition-timing-function, cubic-bezier(0.4, 0, 0.2, 1))",
        ],
      ],
    },
  },
  variants: {},
  defaults: {},
  states: [
    {
      selector: `${root}.ui-outline`,
      declarations: [["color", "var(--intent-ink, var(--muted-foreground))"]],
    },
    {
      selector: `${root}:has([data-icon="inline-end"])`,
      declarations: [["padding-inline-end", "calc(var(--spacing) * 1.5)"]],
    },
    {
      selector: `${root}:has([data-icon="inline-start"])`,
      declarations: [["padding-inline-start", "calc(var(--spacing) * 1.5)"]],
    },
    {
      layer: "states",
      selector: `${root}:focus-visible`,
      declarations: [
        ["border-color", token("--ring")],
        ["box-shadow", "0 0 0 1px var(--ring)"],
      ],
    },
    {
      layer: "states",
      selector: `${root}[aria-invalid="true"]`,
      declarations: [
        ["border-color", token("--destructive")],
        ["--badge-focus-ring", "color-mix(in oklab, var(--destructive) 20%, transparent)"],
      ],
    },
    {
      layer: "states",
      selector: `${root}[aria-invalid="true"]:focus-visible`,
      declarations: [["box-shadow", "0 0 0 1px var(--badge-focus-ring)"]],
    },
    {
      selector: `${root} > svg`,
      declarations: [
        ["pointer-events", "none"],
        ["width", "var(--ui-badge-icon) !important"],
        ["height", "var(--ui-badge-icon) !important"],
      ],
    },
  ],
})

import { defineRecipe, token } from "#system/recipes/define"

const root = '[data-slot="status-badge"]'

export const statusBadgeRecipe = defineRecipe({
  slots: {
    root: {
      selector: root,
      base: [
        ["display", "inline-flex"],
        ["align-items", "center"],
        ["gap", "calc(var(--spacing) * 1.5)"],
        ["border-radius", "2147483647px"],
        ["padding-inline", "calc(var(--spacing) * 2.5)"],
        ["padding-block", "var(--spacing)"],
        ["font-size", token("--ui-text-xs")],
        ["line-height", "1.5"],
        ["font-weight", token("--ui-medium")],
      ],
    },
    dot: {
      selector: `${root} > [data-slot="status-badge-dot"]`,
      base: [
        ["width", "calc(var(--spacing) * 1.5)"],
        ["height", "calc(var(--spacing) * 1.5)"],
        ["flex-shrink", "0"],
        ["border-radius", "2147483647px"],
        ["background-color", "currentColor"],
      ],
    },
  },
  variants: {
    tone: {
      slot: "root",
      attribute: "data-tone",
      options: {
        neutral: [
          ["background-color", token("--muted")],
          ["color", token("--muted-foreground")],
        ],
        success: [
          ["background-color", token("--success-tint")],
          ["color", token("--success")],
        ],
        warning: [
          ["background-color", token("--warning-tint")],
          ["color", token("--warning")],
        ],
      },
    },
  },
  defaults: { tone: "neutral" },
  states: [
    {
      selector: `[data-slot="table-cell"] ${root}`,
      declarations: [
        ["padding-inline", "calc(var(--spacing) * 2)"],
        ["padding-block", "calc(var(--spacing) * .5)"],
      ],
    },
  ],
})

import { defineRecipe, token } from "#system/recipes/define"

// The chip's box, type, surface and icon size come from the badge recipe (`.ui-badge`).
const root = '[data-slot="attachment"]'
const action = '[data-slot="attachment-action"]'
const ink = "var(--intent-ink, var(--muted-foreground))"
const tinted = `${root}:not(.ui-solid)`

export const attachmentRecipe = defineRecipe({
  slots: {
    root: {
      selector: root,
      base: [
        ["max-width", "100%"],
        ["min-width", "0"],
      ],
    },
    title: {
      selector: '[data-slot="attachment-title"]',
      base: [
        ["min-width", "0"],
        ["overflow", "hidden"],
        ["text-overflow", "ellipsis"],
      ],
    },
    action: {
      selector: action,
      base: [
        ["display", "inline-flex"],
        ["flex-shrink", "0"],
        ["align-items", "center"],
        ["justify-content", "center"],
        ["border-radius", "9999px"],
        ["color", "inherit"],
        ["cursor", token("--ui-cursor")],
        ["outline-style", "none"],
      ],
    },
    group: {
      selector: '[data-slot="attachment-group"]',
      base: [
        ["display", "flex"],
        ["min-width", "0"],
        ["scroll-snap-type", "x mandatory"],
        ["scroll-padding-inline", "calc(var(--spacing) * 1)"],
        ["scrollbar-width", "none"],
        ["gap", token("--ui-space-inline")],
        ["overflow-x", "auto"],
        ["overscroll-behavior-x", "contain"],
        ["padding-block", token("--ui-space-detail")],
      ],
    },
  },
  variants: {},
  defaults: {},
  states: [
    // Solid chips keep their text color for icons and actions.
    {
      selector: `${tinted} > svg, ${tinted} > ${action}`,
      declarations: [["color", ink]],
    },
    {
      selector: `${root}:has(> svg:first-child)`,
      declarations: [["padding-inline-start", "calc(var(--spacing) * 1.5)"]],
    },
    {
      selector: `${tinted} > ${action}:hover`,
      media: "(hover: hover)",
      declarations: [["color", "var(--intent-ink, var(--foreground))"]],
    },
    {
      selector: `${action}:focus-visible`,
      declarations: [["box-shadow", "0 0 0 1px var(--ring)"]],
    },
    {
      selector: `${action} > svg`,
      declarations: [
        ["pointer-events", "none"],
        ["width", token("--ui-badge-icon")],
        ["height", token("--ui-badge-icon")],
      ],
    },
    {
      selector: '[data-slot="attachment-group"] > [data-slot="attachment"]',
      declarations: [["scroll-snap-align", "start"]],
    },
  ],
})

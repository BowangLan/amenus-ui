import { defineRecipe, token } from "#system/recipes/define"

export const breadcrumbRecipe = defineRecipe({
  slots: {
    list: {
      selector: '[data-slot="breadcrumb-list"]',
      base: [
        ["display", "flex"],
        ["flex-wrap", "wrap"],
        ["align-items", "center"],
        ["gap", "calc(var(--spacing) * 1.5)"],
        ["font-size", token("--ui-text")],
        ["line-height", token("--ui-leading")],
        ["overflow-wrap", "break-word"],
        ["color", token("--muted-foreground")],
      ],
    },
    item: {
      selector: '[data-slot="breadcrumb-item"]',
      base: [
        ["display", "inline-flex"],
        ["align-items", "center"],
        ["gap", token("--spacing")],
      ],
    },
    link: {
      selector: '[data-slot="breadcrumb-link"]',
      base: [
        [
          "transition-property",
          "color, background-color, border-color, outline-color, text-decoration-color, fill, stroke, --tw-gradient-from, --tw-gradient-via, --tw-gradient-to",
        ],
        ["transition-timing-function", "var(--default-transition-timing-function)"],
        ["transition-duration", "var(--default-transition-duration)"],
      ],
    },
    page: {
      selector: '[data-slot="breadcrumb-page"]',
      base: [
        ["font-weight", token("--ui-medium")],
        ["color", token("--foreground")],
      ],
    },
    separator: {
      selector: '[data-slot="breadcrumb-separator"]',
      base: [["color", token("--icon")]],
    },
    ellipsis: {
      selector: '[data-slot="breadcrumb-ellipsis"]',
      base: [
        ["display", "flex"],
        ["align-items", "center"],
        ["justify-content", "center"],
        ["width", "calc(var(--spacing) * 5)"],
        ["height", "calc(var(--spacing) * 5)"],
      ],
    },
  },
  variants: {},
  defaults: {},
  states: [
    {
      selector: '[data-slot="breadcrumb-link"]:hover',
      media: "(hover: hover)",
      declarations: [["color", token("--foreground")]],
    },
    {
      selector: '[data-slot="breadcrumb-separator"] > svg',
      declarations: [
        ["width", "calc(var(--spacing) * 3)"],
        ["height", "calc(var(--spacing) * 3)"],
      ],
    },
    {
      selector: '[data-slot="breadcrumb-ellipsis"] > svg',
      declarations: [
        ["width", "calc(var(--spacing) * 4)"],
        ["height", "calc(var(--spacing) * 4)"],
      ],
    },
  ],
})

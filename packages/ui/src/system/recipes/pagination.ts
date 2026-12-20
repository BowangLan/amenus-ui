import { defineRecipe, token } from "#system/recipes/define"

export const paginationRecipe = defineRecipe({
  slots: {
    root: {
      selector: '[data-slot="pagination"]',
      base: [
        ["margin-inline", "auto"],
        ["display", "flex"],
        ["width", "100%"],
        ["justify-content", "center"],
      ],
    },
    list: {
      selector: '[data-slot="pagination-content"]',
      base: [
        ["display", "flex"],
        ["align-items", "center"],
        ["gap", "calc(var(--spacing) * .5)"],
      ],
    },
    ellipsis: {
      selector: '[data-slot="pagination-ellipsis"]',
      base: [
        ["display", "flex"],
        ["align-items", "center"],
        ["justify-content", "center"],
      ],
    },
    label: { selector: '[data-slot="pagination-step-label"]', base: [["display", "none"]] },
  },
  variants: {},
  defaults: {},
  states: [
    {
      selector: '[data-slot="pagination-link"][data-pagination-step]',
      media: "(width < 40rem)",
      layer: "states",
      declarations: [
        ["width", token("--control-height")],
        ["padding-inline", "0"],
      ],
    },
    {
      selector: '[data-slot="pagination-step-label"]',
      media: "(width >= 40rem)",
      declarations: [["display", "block"]],
    },
    {
      selector: "[data-pagination-step] > [data-icon]:dir(rtl)",
      declarations: [["rotate", "180deg"]],
    },
  ],
})

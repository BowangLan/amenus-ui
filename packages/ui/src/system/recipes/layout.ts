import { defineRecipe, token } from "#system/recipes/define"

export const aspectRatioRecipe = defineRecipe({
  slots: {
    root: {
      selector: '[data-slot="aspect-ratio"]',
      base: [
        ["position", "relative"],
        ["aspect-ratio", token("--ratio")],
      ],
    },
  },
  variants: {},
  defaults: {},
})

const scrollbar = '[data-slot="scroll-area-scrollbar"]'
const viewport = '[data-slot="scroll-area-viewport"]'
const thumb = '[data-slot="scroll-area-thumb"]'

export const scrollAreaRecipe = defineRecipe({
  slots: {
    root: { selector: '[data-slot="scroll-area"]', base: [["position", "relative"]] },
    viewport: {
      selector: viewport,
      base: [
        ["width", "100%"],
        ["height", "100%"],
        ["border-radius", "inherit"],
        ["outline-style", "none"],
      ],
    },
    scrollbar: {
      selector: scrollbar,
      base: [
        ["display", "flex"],
        ["touch-action", "none"],
        ["padding", "1px"],
        [
          "transition-property",
          "color, background-color, border-color, outline-color, text-decoration-color, fill, stroke, --tw-gradient-from, --tw-gradient-via, --tw-gradient-to",
        ],
        ["transition-timing-function", "var(--tw-ease, var(--default-transition-timing-function))"],
        ["transition-duration", "var(--tw-duration, var(--default-transition-duration))"],
        ["user-select", "none"],
      ],
    },
    thumb: {
      selector: thumb,
      base: [
        ["position", "relative"],
        ["flex", "1"],
        ["border-radius", "9999px"],
        ["background-color", token("--ui-scrollbar")],
      ],
    },
  },
  variants: {
    orientation: {
      slot: "scrollbar",
      attribute: "data-orientation",
      options: {
        horizontal: [
          ["height", "calc(var(--spacing) * 2)"],
          ["flex-direction", "column"],
          ["border-top", "1px solid transparent"],
        ],
        vertical: [
          ["height", "100%"],
          ["width", "calc(var(--spacing) * 2)"],
          ["border-left", "1px solid transparent"],
        ],
      },
    },
  },
  defaults: { orientation: "vertical" },
  states: [
    {
      selector: `${viewport}:focus-visible`,
      declarations: [
        ["outline", "var(--ui-focus-width) solid var(--ring)"],
        ["outline-offset", "calc(-1 * var(--ui-focus-width))"],
      ],
    },
    {
      selector: `${thumb}:hover`,
      media: "(hover: hover)",
      declarations: [["background-color", token("--ui-scrollbar-hover")]],
    },
    {
      selector: `${thumb}:active`,
      declarations: [["background-color", token("--ui-scrollbar-active")]],
    },
  ],
})

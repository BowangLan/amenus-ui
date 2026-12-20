import { defineRecipe, token } from "#system/recipes/define"

const panel = '[data-slot="resizable-panel"]'
const group = '[data-slot="resizable-panel-group"]'
const handle = '[data-slot="resizable-handle"]'
const grip = '[data-slot="resizable-grip"]'
const horizontal = `${handle}[aria-orientation="horizontal"]`
const border = token("--ui-content-border-width")
const rail = token("--ui-content-border")

export const resizableRecipe = defineRecipe({
  slots: {
    group: {
      selector: group,
      base: [
        ["display", "flex"],
        ["width", "100%"],
        ["height", "100%"],
      ],
    },
    panel: { selector: panel, base: [] },
    handle: {
      selector: handle,
      base: [
        ["position", "relative"],
        ["display", "flex"],
        ["width", border],
        ["align-items", "center"],
        ["justify-content", "center"],
        ["background-color", rail],
      ],
    },
    grip: {
      selector: grip,
      base: [
        ["z-index", "10"],
        ["display", "flex"],
        ["height", "calc(var(--spacing) * 6)"],
        ["width", "var(--spacing)"],
        ["flex-shrink", "0"],
        ["border-radius", "var(--radius)"],
        ["background-color", "color-mix(in oklab, var(--icon) 40%, transparent)"],
      ],
    },
  },
  variants: {
    layout: {
      slot: "panel",
      attribute: "data-layout",
      options: {
        sidebar: [
          ["background-color", token("--sidebar")],
          ["color", token("--sidebar-foreground")],
        ],
      },
    },
  },
  defaults: {},
  states: [
    {
      selector: `${group}[aria-orientation="vertical"]`,
      declarations: [["flex-direction", "column"]],
    },
    {
      selector: `${handle}:is(:hover, :focus-visible)`,
      declarations: [["background-color", token("--ring")]],
    },
    {
      selector: `${handle}:focus-visible`,
      declarations: [
        ["box-shadow", "0 0 0 1px var(--ring)"],
        ["outline", "2px solid transparent"],
        ["outline-offset", "2px"],
      ],
    },
    {
      selector: `${handle}::after`,
      declarations: [
        ["content", '""'],
        ["position", "absolute"],
        ["inset-block", "0"],
        ["left", "50%"],
        ["width", "calc(var(--spacing) * 2)"],
        ["translate", "-50% 0"],
      ],
    },
    {
      selector: horizontal,
      declarations: [
        ["height", border],
        ["width", "100%"],
      ],
    },
    {
      selector: `${horizontal}::after`,
      declarations: [
        ["left", "0"],
        ["top", "50%"],
        ["height", "calc(var(--spacing) * 2)"],
        ["width", "100%"],
        ["translate", "0 -50%"],
      ],
    },
    { selector: `${horizontal} > ${grip}`, declarations: [["rotate", "90deg"]] },
  ],
})

const track = '[data-slot="carousel-track"]'
const item = '[data-slot="carousel-item"]'
const previous = '[data-slot="carousel-previous"]'
const next = '[data-slot="carousel-next"]'
const nav = `:is(${previous}, ${next})`
const vertical = '[data-orientation="vertical"]'
const section = token("--ui-space-section")
const navOffset = "calc(var(--spacing) * -12)"

export const carouselRecipe = defineRecipe({
  slots: {
    root: { selector: '[data-slot="carousel"]', base: [["position", "relative"]] },
    content: { selector: '[data-slot="carousel-content"]', base: [["overflow", "hidden"]] },
    track: {
      selector: track,
      base: [
        ["display", "flex"],
        ["margin-left", `calc(-1 * ${section})`],
      ],
    },
    item: {
      selector: item,
      base: [
        ["min-width", "0"],
        ["flex", "0 0 100%"],
        ["padding-left", section],
      ],
    },
    nav: {
      selector: nav,
      base: [
        ["position", "absolute"],
        ["touch-action", "manipulation"],
        ["inset-block", "0"],
        ["margin-block", "auto"],
      ],
    },
    label: {
      selector: '[data-slot="carousel-accessible-label"]',
      base: [
        ["position", "absolute"],
        ["width", "1px"],
        ["height", "1px"],
        ["padding", "0"],
        ["margin", "-1px"],
        ["overflow", "hidden"],
        ["clip-path", "inset(50%)"],
        ["white-space", "nowrap"],
        ["border-width", "0"],
      ],
    },
  },
  variants: {},
  defaults: {},
  states: [
    {
      selector: `${track}${vertical}`,
      declarations: [
        ["margin-left", "0"],
        ["margin-top", `calc(-1 * ${section})`],
        ["flex-direction", "column"],
      ],
    },
    {
      selector: `${item}${vertical}`,
      declarations: [
        ["padding-left", "0"],
        ["padding-top", section],
      ],
    },
    { selector: `${nav}`, layer: "states", declarations: [["border-radius", "9999px"]] },
    { selector: `${previous}:not(${vertical})`, declarations: [["left", navOffset]] },
    { selector: `${next}:not(${vertical})`, declarations: [["right", navOffset]] },
    {
      selector: `${nav}${vertical}`,
      declarations: [
        ["inset-block", "auto"],
        ["margin-block", "0"],
        ["left", "50%"],
        ["translate", "-50% 0"],
        ["rotate", "90deg"],
      ],
    },
    { selector: `${previous}${vertical}`, declarations: [["top", navOffset]] },
    { selector: `${next}${vertical}`, declarations: [["bottom", navOffset]] },
  ],
})

import { defineRecipe, token } from "#system/recipes/define"

const slot = (name: string) => `[data-slot="${name}"]`
const space = (n: number) => `calc(var(--spacing) * ${n})`

export const skeletonRecipe = defineRecipe({
  slots: {
    root: {
      selector: slot("skeleton"),
      base: [
        ["border-radius", token("--ui-radius-md")],
        ["background-color", token("--muted")],
      ],
    },
  },
  variants: {
    variant: {
      slot: "root",
      attribute: "data-variant",
      options: {
        default: [],
        value: [
          ["height", space(3)],
          ["width", space(6)],
        ],
      },
    },
  },
  defaults: { variant: "default" },
  keyframes: [
    {
      name: "amenus-skeleton-pulse",
      frames: [{ selector: "50%", declarations: [["opacity", ".5"]] }],
    },
  ],
  states: [
    {
      media: "(prefers-reduced-motion: no-preference)",
      selector: slot("skeleton"),
      declarations: [
        ["animation", "amenus-skeleton-pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite"],
      ],
    },
  ],
})

const separator =
  ":is([data-slot=separator], [data-slot=item-separator], [data-slot=button-group-separator], [data-slot=select-separator])"

export const separatorRecipe = defineRecipe({
  slots: {
    root: {
      selector: separator,
      base: [
        ["flex-shrink", "0"],
        ["background-color", token("--ui-content-border")],
      ],
    },
  },
  variants: {},
  defaults: {},
  states: [
    {
      selector: `${separator}:is([data-horizontal], [data-orientation="horizontal"])`,
      declarations: [
        ["height", token("--ui-content-border-width")],
        ["width", "100%"],
      ],
    },
    {
      selector: `${separator}:is([data-vertical], [data-orientation="vertical"])`,
      declarations: [
        ["width", token("--ui-content-border-width")],
        ["align-self", "stretch"],
      ],
    },
  ],
})

export const spinnerRecipe = defineRecipe({
  slots: {
    root: {
      selector: slot("spinner"),
      base: [
        ["width", space(4)],
        ["height", space(4)],
      ],
    },
  },
  variants: {},
  defaults: {},
  keyframes: [
    {
      name: "amenus-spinner-spin",
      frames: [{ selector: "to", declarations: [["transform", "rotate(360deg)"]] }],
    },
  ],
  states: [
    {
      media: "(prefers-reduced-motion: no-preference)",
      selector: slot("spinner"),
      declarations: [["animation", "amenus-spinner-spin 1s linear infinite"]],
    },
  ],
})

export const progressRecipe = defineRecipe({
  slots: {
    root: {
      selector: slot("progress"),
      base: [
        ["display", "flex"],
        ["flex-wrap", "wrap"],
        ["gap", token("--ui-space-inline")],
      ],
    },
    track: {
      selector: slot("progress-track"),
      base: [
        ["position", "relative"],
        ["display", "flex"],
        ["height", space(1)],
        ["width", "100%"],
        ["align-items", "center"],
        ["overflow-x", "hidden"],
        ["border-radius", "9999px"],
        ["background-color", token("--input")],
      ],
    },
    indicator: {
      selector: slot("progress-indicator"),
      base: [
        ["height", "100%"],
        ["background-color", token("--primary")],
      ],
    },
    label: {
      selector: slot("progress-label"),
      base: [
        ["font-size", token("--ui-text")],
        ["line-height", token("--ui-leading")],
        ["font-weight", token("--ui-medium")],
      ],
    },
    value: {
      selector: slot("progress-value"),
      base: [
        ["margin-left", "auto"],
        ["font-size", token("--ui-text-xs")],
        ["line-height", token("--ui-text-xs-leading")],
        ["color", token("--muted-foreground")],
        ["font-variant-numeric", "tabular-nums"],
      ],
    },
  },
  variants: {},
  defaults: {},
  states: [
    {
      selector: `${slot("progress")}[data-inset]`,
      declarations: [
        ["display", "grid"],
        ["isolation", "isolate"],
        ["gap", "0"],
      ],
    },
    {
      selector: `${slot("progress")}[data-inset] > ${slot("progress-track")}`,
      declarations: [
        ["grid-area", "1 / 1"],
        ["min-height", token("--ui-text-xs-leading")],
        ["height", "100%"],
        ["border-radius", token("--ui-radius-sm")],
      ],
    },
    {
      selector: `${slot("progress")}[data-inset] > ${slot("progress-value")}`,
      declarations: [
        ["grid-area", "1 / 1"],
        ["margin", "auto"],
        ["z-index", "1"],
        ["color", token("--foreground")],
        ["font-weight", token("--ui-medium")],
      ],
    },
    {
      selector: `${slot("progress")}[data-inset] ${slot("progress-indicator")}`,
      declarations: [["opacity", "0.32"]],
    },
    {
      selector: `${slot("progress")}[data-highlight-complete][data-complete] ${slot("progress-indicator")}`,
      declarations: [["background-color", token("--success")]],
    },
    {
      media: "(prefers-reduced-motion: no-preference)",
      selector: slot("progress-indicator"),
      declarations: [
        [
          "transition",
          "all var(--default-transition-duration, 150ms) var(--default-transition-timing-function, cubic-bezier(0.4, 0, 0.2, 1))",
        ],
      ],
    },
  ],
})

export const segmentMapRecipe = defineRecipe({
  slots: {
    root: {
      selector: slot("segment-map"),
      base: [
        ["display", "flex"],
        ["height", space(2)],
        ["overflow", "hidden"],
        ["background-color", token("--input")],
      ],
    },
    segment: {
      selector: slot("segment"),
      base: [
        ["flex", "1 1 0%"],
        ["background-color", token("--primary")],
      ],
    },
  },
  variants: {},
  defaults: {},
  states: [
    {
      selector: `${slot("segment-map")}[data-variant="intensity"] > ${slot("segment")}`,
      declarations: [["background-color", token("--success")]],
    },
    {
      selector: `${slot("segment-map")}[data-variant="spaced"]`,
      declarations: [
        ["height", space(3)],
        ["gap", token("--ui-space-detail")],
        ["background-color", "transparent"],
      ],
    },
    {
      selector: `${slot("segment-map")}[data-variant="spaced"] > ${slot("segment")}`,
      declarations: [["border-radius", token("--ui-radius-sm")]],
    },
  ],
})

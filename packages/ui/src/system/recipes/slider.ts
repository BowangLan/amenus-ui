import { defineRecipe, token, type Rule } from "#system/recipes/define"

const control = '[data-slot="slider-control"]'
const track = '[data-slot="slider-track"]'
const range = '[data-slot="slider-range"]'
const thumb = '[data-slot="slider-thumb"]'
const root = '[data-slot="slider"]'
const s = (n: number) => `calc(var(--spacing) * ${n})`
const rule = (selector: string, declarations: Rule["declarations"], media?: string): Rule => ({
  selector,
  declarations,
  media,
})

export const sliderRecipe = defineRecipe({
  slots: {
    root: { selector: root, base: [] },
    control: {
      selector: control,
      base: [
        ["position", "relative"],
        ["display", "flex"],
        ["width", "100%"],
        ["touch-action", "none"],
        ["align-items", "center"],
        ["user-select", "none"],
      ],
    },
    track: {
      selector: track,
      base: [
        ["position", "relative"],
        ["flex-grow", "1"],
        ["overflow", "hidden"],
        ["border-radius", "9999px"],
        ["background-color", token("--ui-slider-track")],
        ["user-select", "none"],
      ],
    },
    range: {
      selector: range,
      base: [
        ["background-color", token("--ui-slider-range")],
        ["user-select", "none"],
      ],
    },
    thumb: {
      selector: thumb,
      base: [
        ["position", "relative"],
        ["display", "block"],
        ["width", s(3.5)],
        ["height", s(3.5)],
        ["flex-shrink", "0"],
        ["border-radius", "9999px"],
        ["border", "1px solid var(--input)"],
        ["background-color", token("--ui-switch-thumb")],
        ["box-shadow", token("--control-shadow")],
        ["transition-duration", token("--ui-feedback-duration")],
        ["user-select", "none"],
      ],
    },
  },
  variants: {},
  defaults: {},
  states: [
    rule(
      `${root}:is([data-horizontal], [data-orientation="horizontal"]), ${track}:is([data-horizontal], [data-orientation="horizontal"]), ${range}:is([data-vertical], [data-orientation="vertical"])`,
      [["width", "100%"]],
    ),
    rule(
      `${root}:is([data-vertical], [data-orientation="vertical"]), ${control}:is([data-vertical], [data-orientation="vertical"]), ${track}:is([data-vertical], [data-orientation="vertical"]), ${range}:is([data-horizontal], [data-orientation="horizontal"])`,
      [["height", "100%"]],
    ),
    rule(`${control}:is([data-vertical], [data-orientation="vertical"])`, [
      ["min-height", s(40)],
      ["width", "auto"],
      ["flex-direction", "column"],
    ]),
    rule(`${control}[data-disabled], ${thumb}:disabled`, [["opacity", ".5"]]),
    rule(`${track}:is([data-horizontal], [data-orientation="horizontal"])`, [["height", s(1)]]),
    rule(`${track}:is([data-vertical], [data-orientation="vertical"])`, [["width", s(1)]]),
    rule(`${thumb}:disabled`, [["pointer-events", "none"]]),
    rule(`${thumb}::after`, [
      ["content", '""'],
      ["position", "absolute"],
      ["inset", s(-1)],
    ]),
    rule(`${thumb}::after`, [["inset", s(-2)]], "(pointer: coarse)"),
    rule(`${thumb}:is(:hover, :active, :focus-visible)`, [
      [
        "box-shadow",
        "0 0 0 1px color-mix(in oklab,var(--ring) 50%,transparent), var(--control-shadow)",
      ],
    ]),
    rule(`${thumb}:focus-visible`, [
      ["outline", "2px solid transparent"],
      ["outline-offset", "2px"],
    ]),
    rule(
      thumb,
      [["transition-property", "color, scale"]],
      "(prefers-reduced-motion: no-preference)",
    ),
    rule(
      `${thumb}.ui-slider-active-thumb`,
      [["scale", "1.1"]],
      "(prefers-reduced-motion: no-preference)",
    ),
  ],
})

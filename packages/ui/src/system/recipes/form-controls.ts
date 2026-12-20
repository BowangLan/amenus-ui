import { defineRecipe, token, type Rule } from "#system/recipes/define"

const input = ':is([data-slot="input"], input[data-slot="input-group-control"])'
const textarea = ':is([data-slot="textarea"], textarea[data-slot="input-group-control"])'
const check = '[data-slot="checkbox"]'
const radio = '[data-slot="radio-group-item"]'
const toggle = '[data-slot="switch"]'
const control = `:is(${check}, ${radio}, ${toggle})`
const choice = `:is(${check}, ${radio})`
const s = (n: number) => `calc(var(--spacing) * ${n})`
const rule = (selector: string, declarations: Rule["declarations"], media?: string): Rule => ({
  selector,
  declarations,
  media,
})
const checkIndicator = '[data-slot="checkbox-indicator"]'
const radioIndicator = '[data-slot="radio-group-indicator"]'
const indicators = `:is(${checkIndicator}, ${radioIndicator})`

export const formControlsRecipe = defineRecipe({
  slots: {
    input: {
      selector: input,
      base: [
        ["width", "100%"],
        ["min-width", "0"],
      ],
    },
    textarea: {
      selector: textarea,
      base: [
        ["display", "flex"],
        ["field-sizing", "content"],
        ["min-height", s(16)],
        ["width", "100%"],
        ["padding-block", s(2)],
      ],
    },
    checkbox: {
      selector: check,
      base: [
        ["display", "flex"],
        ["width", token("--ui-check")],
        ["height", token("--ui-check")],
        ["align-items", "center"],
        ["justify-content", "center"],
        ["border-radius", token("--ui-check-radius")],
      ],
    },
    radio: {
      selector: radio,
      base: [
        ["display", "flex"],
        ["width", token("--ui-radio")],
        ["height", token("--ui-radio")],
        ["aspect-ratio", "1"],
        ["border-radius", "9999px"],
      ],
    },
    radioGroup: {
      selector: '[data-slot="radio-group"]',
      base: [
        ["display", "grid"],
        ["width", "100%"],
        ["gap", token("--ui-space-inline")],
      ],
    },
    switch: {
      selector: toggle,
      base: [
        ["display", "inline-flex"],
        ["align-items", "center"],
        ["border-radius", "9999px"],
      ],
    },
    switchThumb: {
      selector: '[data-slot="switch-thumb"]',
      base: [
        ["pointer-events", "none"],
        ["display", "block"],
        ["border-radius", "9999px"],
      ],
    },
    checkIndicator: {
      selector: checkIndicator,
      base: [
        ["display", "grid"],
        ["place-content", "center"],
        ["color", "currentColor"],
      ],
    },
    radioIndicator: {
      selector: radioIndicator,
      base: [
        ["display", "flex"],
        ["width", "100%"],
        ["height", "100%"],
        ["align-items", "center"],
        ["justify-content", "center"],
      ],
    },
    radioMark: {
      selector: '[data-slot="radio-group-mark"]',
      base: [
        ["position", "absolute"],
        ["top", "50%"],
        ["left", "50%"],
        ["width", token("--ui-radio-indicator")],
        ["height", token("--ui-radio-indicator")],
        ["translate", "-50% -50%"],
        ["border-radius", "9999px"],
        ["background-color", token("--ui-radio-mark")],
      ],
    },
  },
  variants: {
    variant: {
      slot: "textarea",
      attribute: "data-variant",
      options: {
        default: [],
        editor: [
          ["max-height", s(64)],
          ["min-width", "0"],
          ["resize", "vertical"],
          ["line-height", "1.5"],
          ["text-underline-offset", "2px"],
        ],
      },
    },
  },
  defaults: {},
  states: [
    {
      selector: `${textarea}[data-variant="editor"]`,
      layer: "states",
      declarations: [["padding-inline", s(2)]],
    },
    rule(`${input}:is([type="number"], [inputmode="decimal"], [inputmode="numeric"])`, [
      ["font-variant-numeric", "tabular-nums"],
    ]),
    rule(`${input}::file-selector-button`, [
      ["display", "inline-flex"],
      ["height", "100%"],
      ["border", "0"],
      ["background-color", "transparent"],
      ["font-size", token("--ui-text")],
      ["line-height", token("--ui-leading")],
      ["font-weight", token("--ui-medium")],
      ["color", token("--foreground")],
    ]),
    rule(`${input}:disabled`, [
      ["pointer-events", "none"],
      ["cursor", "not-allowed"],
    ]),
    rule(`${textarea}:disabled`, [["cursor", "not-allowed"]]),
    rule(control, [
      ["position", "relative"],
      ["flex-shrink", "0"],
      ["outline", "none"],
    ]),
    rule(choice, [
      ["border", `1px solid ${token("--ui-choice-border")}`],
      [
        "transition-property",
        "color, background-color, border-color, outline-color, text-decoration-color, fill, stroke",
      ],
      ["transition-duration", token("--ui-feedback-duration")],
    ]),
    rule(`${choice}:hover`, [["border-color", token("--ui-choice-hover")]]),
    rule(`${control}::after`, [
      ["content", '""'],
      ["position", "absolute"],
      ["inset", s(-1)],
    ]),
    rule(
      `${control}::after`,
      [
        ["inset-inline", s(-3)],
        ["inset-block", s(-2)],
      ],
      "(pointer: coarse)",
    ),
    rule(`${control}:focus-visible`, [
      ["border-color", token("--ring")],
      ["box-shadow", `0 0 0 1px ${token("--ring")}`],
    ]),
    rule(`${control}[aria-invalid="true"]`, [
      ["border-color", token("--destructive")],
      ["box-shadow", "0 0 0 1px color-mix(in oklab, var(--destructive) 20%, transparent)"],
    ]),
    rule(`${control}[data-disabled]`, [["cursor", "not-allowed"]]),
    rule(`${choice}[data-disabled], :where(.group\\/field):has(:disabled) ${check}`, [
      ["opacity", ".5"],
    ]),
    rule(`${check}:is([data-checked], [data-indeterminate])`, [
      ["border-color", token("--primary")],
      ["background-color", token("--primary")],
      ["color", token("--primary-foreground")],
    ]),
    rule(`${radio}[data-checked]`, [
      ["border-color", token("--ui-radio-selected")],
      ["background-color", token("--ui-radio-selected")],
      ["color", token("--ui-radio-mark")],
    ]),
    rule(`:where(.group\\/field-label):has(:focus-visible) ${control}`, [["box-shadow", "none"]]),
    rule(`:where(.group\\/field-label):has(:focus-visible) ${choice}:not([data-checked])`, [
      ["border-color", token("--input")],
    ]),
    rule(`:where(.group\\/field-label):has(:focus-visible) ${toggle}`, [
      ["border-color", "transparent"],
    ]),
    rule(`:where(.group\\/field-label):has(:focus-visible) ${check}[data-checked]`, [
      ["border-color", token("--primary")],
    ]),
    rule(`:where(.group\\/field-label):has(:focus-visible) ${radio}[data-checked]`, [
      ["border-color", token("--ui-radio-selected")],
    ]),
    rule(indicators, [
      ["transition-duration", token("--ui-feedback-duration")],
      ["transition-timing-function", token("--ui-ease-feedback")],
    ]),
    rule(
      indicators,
      [["transition-property", "opacity, scale"]],
      "(prefers-reduced-motion: no-preference)",
    ),
    rule(`${indicators}:is([data-starting-style], [data-ending-style])`, [
      ["scale", ".75"],
      ["opacity", "0"],
    ]),
    rule(`${checkIndicator} > svg`, [
      ["width", "calc(var(--ui-check) - 2px)"],
      ["height", "calc(var(--ui-check) - 2px)"],
    ]),
  ],
})

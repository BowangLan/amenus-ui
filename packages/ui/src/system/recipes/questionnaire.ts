import { defineRecipe, token, type Rule } from "#system/recipes/define"

const root = '[data-slot="questionnaire"]'
const slot = (name: string) => `[data-slot="questionnaire-${name}"]`
const choice = slot("choice")
const iconChoice = `${choice}[data-has-icon]`
const indicator = slot("choice-indicator")
const shortcut = slot("choice-shortcut")
const actions = slot("actions")
const input = slot("input")
const navigation = `:is(${slot("previous")}, ${slot("skip")}, ${slot("next")}, ${slot("submit")})`
const s = (size: number) => `calc(var(--spacing) * ${size})`
const ink = token("--muted-foreground")
const invalid = token("--destructive")
const normal = token("--ui-weight")
const medium = token("--ui-medium")
const narrow = ["min-width", "0"] as const
const full = ["width", "100%"] as const
const flexColumn = [["display", "flex"], ["flex-direction", "column"], narrow] as const
const section = ["gap", token("--ui-space-section")] as const
const inline = ["gap", token("--ui-space-inline")] as const
const small = [
  ["font-size", token("--ui-text")],
  ["line-height", token("--ui-leading")],
] as const
const xs = [
  ["font-size", token("--ui-text-xs")],
  ["line-height", token("--ui-text-xs-leading")],
] as const
const rule = (selector: string, declarations: Rule["declarations"], media?: string): Rule => ({
  selector,
  declarations,
  media,
})

export const questionnaireRecipe = defineRecipe({
  slots: {
    root: { selector: root, base: [...flexColumn, full, section] },
    progress: {
      selector: slot("progress"),
      base: [
        ["min-height", "1lh"],
        ["width", "fit-content"],
        ["min-width", "14ch"],
        ...xs,
        ["font-weight", medium],
        ["color", ink],
        ["font-variant-numeric", "tabular-nums"],
      ],
    },
    item: {
      selector: slot("item"),
      base: [...flexColumn, section, ["border", "0"], ["padding", "0"], ["outline", "none"]],
    },
    title: {
      selector: slot("title"),
      base: [
        ["font-size", "var(--text-base, 1rem)"],
        ["line-height", "1.375"],
        ["font-weight", medium],
        ["text-wrap", "pretty"],
      ],
    },
    description: {
      selector: slot("description"),
      base: [...small, ["text-wrap", "pretty"], ["color", ink]],
    },
    choices: { selector: slot("choices"), base: [["display", "grid"], narrow, inline] },
    choice: {
      selector: choice,
      base: [
        ["position", "relative"],
        ["display", "flex"],
        ["min-height", s(11)],
        ["cursor", token("--ui-cursor")],
        ["align-items", "flex-start"],
        ["gap", token("--ui-space-row")],
        ["border-radius", token("--radius")],
        ["border", "1px solid var(--input)"],
        ["background-color", token("--ui-field")],
        ["padding-inline", token("--ui-space-group")],
        ["padding-block", token("--ui-space-row")],
        ["text-align", "start"],
        ...small,
        ["line-height", "1.5"],
        ["transition-property", "color, background-color, border-color"],
        ["transition-duration", "150ms"],
        ["outline", "none"],
        ["user-select", "none"],
      ],
    },
    choiceInput: {
      selector: slot("choice-input"),
      base: [
        ["position", "absolute"],
        ["inset", "0"],
        ["z-index", "10"],
        full,
        ["height", "100%"],
        ["cursor", token("--ui-cursor")],
        ["opacity", "0"],
      ],
    },
    indicator: {
      selector: indicator,
      base: [
        ["pointer-events", "none"],
        ["position", "relative"],
        ["display", "flex"],
        ["flex-shrink", "0"],
        ["align-items", "center"],
        ["justify-content", "center"],
        ["border", "1px solid var(--input)"],
        ["line-height", "1.5"],
        ["--choice-size", token("--ui-check")],
        ["--choice-fill", token("--primary")],
        ["--choice-mark", token("--primary-foreground")],
        ["width", "var(--choice-size)"],
        ["height", "var(--choice-size)"],
        ["margin-block-start", "calc((1lh - var(--choice-size)) / 2)"],
        ["border-radius", token("--ui-check-radius")],
      ],
    },
    dot: {
      selector: slot("choice-indicator-dot"),
      base: [
        ["display", "none"],
        ["width", token("--ui-radio-indicator")],
        ["height", token("--ui-radio-indicator")],
        ["border-radius", "9999px"],
        ["background-color", "currentColor"],
      ],
    },
    check: {
      selector: slot("choice-indicator-check"),
      base: [
        ["display", "none"],
        ["width", "calc(var(--ui-check) - 2px)"],
        ["height", "calc(var(--ui-check) - 2px)"],
      ],
    },
    label: {
      selector: slot("choice-label"),
      base: [...flexColumn, ["flex", "1"], ["gap", s(0.5)], ["line-height", "1.5"]],
    },
    iconGroup: {
      selector: slot("choice-icon-group"),
      base: [
        ["display", "flex"],
        ["align-items", "center"],
        ["gap", token("--ui-space-group")],
      ],
    },
    icon: {
      selector: slot("choice-icon"),
      base: [
        ["flex-shrink", "0"],
        ["color", ink],
      ],
    },
    iconText: {
      selector: slot("choice-icon-text"),
      base: [
        ["display", "grid"],
        ["gap", s(0.5)],
        ["font-weight", medium],
      ],
    },
    shortcut: {
      selector: shortcut,
      base: [
        ["pointer-events", "none"],
        ["margin-inline-start", "auto"],
        ["display", "none"],
        ["width", s(5)],
        ["height", s(5)],
        ["flex-shrink", "0"],
        ["translate", `0 ${s(0.45)}`],
        ["align-items", "center"],
        ["justify-content", "center"],
        ["border-radius", token("--ui-radius-md")],
        ["border", "1px solid var(--input)"],
        ["background-color", token("--background")],
        ["font-family", token("--ui-mono")],
        ["font-size", "var(--text-micro, 11px)"],
        ["line-height", "var(--text-micro--line-height, 14px)"],
        ["letter-spacing", "var(--text-micro--letter-spacing, .01em)"],
        ["font-weight", medium],
        ["color", ink],
      ],
    },
    choiceDescription: { selector: slot("choice-description"), base: [["color", ink]] },
    inputWrapper: {
      selector: slot("input-wrapper"),
      base: [["position", "relative"], narrow, full],
    },
    input: { selector: input, base: [["min-height", s(11)], narrow, full] },
    error: { selector: slot("error"), base: [["margin-top", s(2)], ...small, ["color", invalid]] },
    actions: {
      selector: actions,
      base: [
        ["display", "grid"],
        ["min-height", s(11)],
        full,
        ["grid-template-columns", "minmax(0,1fr) auto auto"],
        ["align-items", "center"],
        inline,
      ],
    },
    navigation: {
      selector: navigation,
      base: [
        ["grid-row-start", "1"],
        ["min-height", s(11)],
        ["justify-self", "end"],
      ],
    },
  },
  variants: {},
  defaults: {},
  states: [
    rule(`${slot("title")}:not(:has(~ ${slot("description")}))`, [["margin-bottom", s(4)]]),
    rule(`${choice}:hover`, [
      ["background-color", "color-mix(in oklab,var(--muted) 50%,transparent)"],
    ]),
    rule(`${choice}:has(> input:focus-visible)`, [
      ["border-color", token("--ring")],
      ["box-shadow", "0 0 0 1px color-mix(in oklab,var(--ring) 50%,transparent)"],
    ]),
    rule(`${choice}[data-invalid]`, [["border-color", invalid]]),
    rule(`${choice}[data-checked]`, [
      ["border-color", "color-mix(in oklab,var(--primary) 40%,transparent)"],
      ["background-color", token("--muted")],
    ]),
    rule(`${choice}[data-disabled]`, [
      ["pointer-events", "none"],
      ["cursor", "not-allowed"],
      ["opacity", ".5"],
    ]),
    rule(iconChoice, [
      ["flex-direction", "row-reverse"],
      ["align-items", "center"],
      ["padding-block", token("--ui-space-inline")],
    ]),
    rule(`${iconChoice}[data-checked]`, [
      ["border-color", "color-mix(in oklab,var(--ring) 70%,transparent)"],
      ["background-color", "color-mix(in oklab,var(--ring) 5%,transparent)"],
    ]),
    rule(`${iconChoice} > ${indicator}`, [["margin-block-start", "0"]]),
    rule(`${choice}[data-type="radio"] > ${indicator}`, [
      ["--choice-size", token("--ui-radio")],
      ["--choice-fill", token("--ui-radio-selected")],
      ["--choice-mark", token("--ui-radio-mark")],
      ["border-radius", "50%"],
    ]),
    rule(`${choice}[data-checked] > ${indicator}`, [
      ["border-color", "var(--choice-fill)"],
      ["background-color", "var(--choice-fill)"],
      ["color", "var(--choice-mark)"],
    ]),
    rule(
      `${choice}[data-type="radio"][data-checked] ${slot("choice-indicator-dot")}, ${choice}[data-type="checkbox"][data-checked] ${slot("choice-indicator-check")}`,
      [["display", "block"]],
    ),
    rule(`${choice}[data-checked] ${slot("choice-icon")}`, [["color", token("--ring")]]),
    rule(`${slot("choice-icon")} > svg`, [
      ["width", s(5)],
      ["height", s(5)],
      ["stroke-width", "1.75"],
    ]),
    rule(`${slot("choice-icon-text")} > ${slot("choice-description")}`, [
      ...xs,
      ["font-weight", normal],
    ]),
    rule(`${choice}:has(${slot("choice-description")}) ${shortcut}`, [
      ["translate", `0 ${s(0.5)}`],
    ]),
    rule(`${choice}[data-shortcut] ${shortcut}`, [["display", "inline-flex"]]),
    rule(`${input}:disabled`, [["cursor", "not-allowed"]]),
    rule(`${input}::placeholder`, [["color", ink]]),
    rule(`${actions}, ${input}, ${navigation}`, [["min-height", "0"]], "(width >= 40rem)"),
    rule(slot("previous"), [
      ["grid-column-start", "1"],
      ["justify-self", "start"],
    ]),
    rule(slot("skip"), [["grid-column-start", "2"]]),
    rule(`:is(${slot("next")}, ${slot("submit")})`, [["grid-column-start", "3"]]),
  ],
})

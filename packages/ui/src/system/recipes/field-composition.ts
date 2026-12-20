import { defineRecipe, token, type Rule } from "#system/recipes/define"

const sel = (name: string) => `[data-slot="${name}"]`
const field = sel("field")
const label = sel("field-label")
const title = `div${label}`
const description = sel("field-description")
const group = ".group\\/field-group"
const fieldSeparator = sel("field-separator")
const native = sel("native-select")
const s = (size: number) => `calc(var(--spacing) * ${size})`
const rule = (selector: string, declarations: Rule["declarations"]): Rule => ({
  selector,
  declarations,
})
const flexCol = [
  ["display", "flex"],
  ["flex-direction", "column"],
] as const
const typeSm = [
  ["font-size", token("--ui-text")],
  ["line-height", token("--ui-leading")],
] as const
const typeXs = [
  ["font-size", token("--ui-text-xs")],
  ["line-height", token("--ui-text-xs-leading")],
] as const
const inlineGap = ["gap", token("--ui-space-inline")] as const
const row = ["padding", token("--ui-space-row")] as const

const responsiveRules = [
  rule(`${field}[data-orientation="responsive"]`, [
    ["flex-direction", "row"],
    ["align-items", "center"],
  ]),
  rule(`${field}[data-orientation="responsive"] > *`, [["width", "auto"]]),
  rule(`${field}[data-orientation="responsive"]:has(> ${sel("field-content")})`, [
    ["align-items", "flex-start"],
  ]),
  rule(`${field}[data-orientation="responsive"] > ${label}`, [["flex", "auto"]]),
  rule(
    `${field}[data-orientation="responsive"]:has(> ${sel("field-content")}) > :is([role="checkbox"],[role="radio"])`,
    [["margin-top", "1px"]],
  ),
].map((r) => ({ ...r, container: "field-group (width >= 28rem)" }))

export const fieldCompositionRecipe = defineRecipe({
  slots: {
    field: {
      selector: field,
      base: [["display", "flex"], ["min-width", "0"], ["width", "100%"], inlineGap],
    },
    set: { selector: sel("field-set"), base: [...flexCol, ["gap", token("--ui-space-section")]] },
    legend: {
      selector: sel("field-legend"),
      base: [["margin-bottom", s(1.5)], ["font-weight", token("--ui-medium")], ...typeSm],
    },
    group: {
      selector: group,
      base: [
        ...flexCol,
        ["width", "100%"],
        ["container", "field-group / inline-size"],
        ["gap", token("--ui-space-section")],
      ],
    },
    content: {
      selector: sel("field-content"),
      base: [...flexCol, ["flex", "1"], ["gap", s(0.5)], ["line-height", "1.5"]],
    },
    label: {
      selector: label,
      base: [["display", "flex"], ["width", "fit-content"], inlineGap, ["line-height", "1.5"]],
    },
    title: {
      selector: title,
      base: [["align-items", "center"], ...typeSm, ["font-weight", token("--ui-medium")]],
    },
    description: {
      selector: description,
      base: [
        ["text-align", "left"],
        ...typeXs,
        ["line-height", "1.5"],
        ["font-weight", token("--ui-weight")],
        ["color", token("--muted-foreground")],
      ],
    },
    separator: {
      selector: fieldSeparator,
      base: [
        ["position", "relative"],
        ["margin-block", "calc(var(--ui-space-section) / -2)"],
        ["height", s(5)],
        ...typeSm,
      ],
    },
    separatorContent: {
      selector: sel("field-separator-content"),
      base: [
        ["position", "relative"],
        ["margin-inline", "auto"],
        ["display", "block"],
        ["width", "fit-content"],
        ["background-color", token("--background")],
        ["padding-inline", token("--ui-space-inline")],
        ["color", token("--muted-foreground")],
      ],
    },
    error: {
      selector: sel("field-error"),
      base: [...typeXs, ["font-weight", token("--ui-weight")], ["color", token("--destructive")]],
    },
    errorList: {
      selector: `${sel("field-error")} > ul`,
      base: [
        ...flexCol,
        ["margin-left", s(4)],
        ["list-style-type", "disc"],
        ["gap", token("--ui-space-detail")],
      ],
    },
    nativeWrapper: {
      selector: sel("native-select-wrapper"),
      base: [
        ["position", "relative"],
        ["width", "fit-content"],
      ],
    },
    native: {
      selector: native,
      base: [
        ["display", "block"],
        ["width", "100%"],
        ["min-width", "0"],
        ["appearance", "none"],
        ["user-select", "none"],
      ],
    },
    nativeIcon: {
      selector: sel("native-select-icon"),
      base: [
        ["position", "absolute"],
        ["top", "50%"],
        ["translate", "0 -50%"],
        ["user-select", "none"],
      ],
    },
    nativeOptions: {
      selector: `${sel("native-select-option")}, ${sel("native-select-optgroup")}`,
      base: [
        ["background-color", "Canvas"],
        ["color", "CanvasText"],
      ],
    },
  },
  defaults: { orientation: "vertical" },
  variants: {
    orientation: {
      slot: "field",
      attribute: "data-orientation",
      options: {
        vertical: [["flex-direction", "column"]],
        horizontal: [
          ["flex-direction", "row"],
          ["align-items", "center"],
        ],
        responsive: [["flex-direction", "column"]],
      },
    },
  },
  states: [
    rule(`${sel("field-set")}:has(> :is(${sel("checkbox-group")}, ${sel("radio-group")}))`, [
      ["gap", token("--ui-space-group")],
    ]),
    rule(`${group}${sel("checkbox-group")}`, [["gap", token("--ui-choice-gap")]]),
    rule(`${group} > ${sel("field-group")}`, [["gap", token("--ui-space-section")]]),
    rule(`${field}[data-invalid="true"]`, [["color", token("--destructive")]]),
    rule(`${field}:is([data-orientation="vertical"],[data-orientation="responsive"]) > *`, [
      ["width", "100%"],
    ]),
    rule(`${field} > .sr-only`, [["width", "auto"]]),
    rule(`${field}[data-orientation="horizontal"]:has(> ${sel("field-content")})`, [
      ["align-items", "flex-start"],
    ]),
    rule(`${field}[data-orientation="horizontal"] > ${label}`, [["flex", "auto"]]),
    rule(
      `${field}[data-orientation="horizontal"]:has(> ${sel("field-content")}) > :is([role="checkbox"], [role="radio"])`,
      [["margin-top", "1px"]],
    ),
    ...responsiveRules,
    rule(`${field}[data-disabled="true"] ${label}`, [["opacity", ".5"]]),
    rule(`${label}:has(> ${field}):has([data-checked])`, [
      ["border-color", "color-mix(in oklab,var(--primary) 30%,transparent)"],
      ["background-color", "color-mix(in oklab,var(--primary) 5%,transparent)"],
    ]),
    rule(`${label}:has(> ${field})`, [
      ["border-radius", token("--radius")],
      ["border-width", "1px"],
      ["width", "100%"],
      ["flex-direction", "column"],
    ]),
    rule(`${label}:has(> ${field}):hover:not(:has(:disabled, [data-disabled]))`, [
      ["background-color", "color-mix(in oklab,var(--muted) 50%,transparent)"],
    ]),
    rule(`${label}:has(> ${field}):has(:focus-visible)`, [
      ["border-color", token("--ring")],
      ["box-shadow", "0 0 0 1px color-mix(in oklab,var(--ring) 50%,transparent)"],
    ]),
    rule(`${label} > ${field}`, [row]),
    rule(`${field}:has(:is([data-horizontal], [data-orientation="horizontal"])) ${description}`, [
      ["text-wrap", "balance"],
    ]),
    rule(`[data-variant="legend"] + ${description}`, [["margin-top", s(-1.5)]]),
    rule(`${description}:nth-last-child(2)`, [["margin-top", s(-1)]]),
    rule(`${description}:last-child`, [["margin-top", "0"]]),
    rule(`${description} > a`, [
      ["text-decoration-line", "underline"],
      ["text-underline-offset", "4px"],
    ]),
    rule(`${description} > a:hover`, [["color", token("--primary")]]),
    rule(`${fieldSeparator} > ${sel("separator")}`, [
      ["position", "absolute"],
      ["inset", "0"],
      ["top", "50%"],
    ]),
    rule(`${native}::placeholder`, [["color", token("--muted-foreground")]]),
    rule(`${native}:disabled`, [
      ["pointer-events", "none"],
      ["cursor", "not-allowed"],
    ]),
  ],
})

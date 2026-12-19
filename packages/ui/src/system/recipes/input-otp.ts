import { defineRecipe, token, type Rule } from "#system/recipes/define"

const slot = (name: string) => `[data-slot="input-otp-${name}"]`
const cell = slot("slot")
const expanded = ".ui-otp-expanded"
const radius = token("--ui-field-radius")
const s = (size: number) => `calc(var(--spacing) * ${size})`
const align = [
  ["display", "flex"],
  ["align-items", "center"],
] as const
const rule = (selector: string, declarations: Rule["declarations"], media?: string): Rule => ({
  selector,
  declarations,
  media,
})

export const inputOtpRecipe = defineRecipe({
  slots: {
    container: { selector: ".cn-input-otp", base: align },
    group: { selector: slot("group"), base: [...align, ["border-radius", radius]] },
    cell: {
      selector: cell,
      base: [
        ...align,
        ["position", "relative"],
        ["height", token("--ui-control-lg")],
        ["width", token("--ui-control")],
        ["background-color", token("--ui-field")],
        ["font-variant-numeric", "tabular-nums"],
        ["justify-content", "center"],
        ["border-block", "1px solid var(--input)"],
        ["border-inline-end", "1px solid var(--input)"],
        ["font-size", token("--ui-text")],
        ["line-height", "1.5"],
        [
          "transition-property",
          "color, background-color, border-color, outline-color, text-decoration-color, fill, stroke",
        ],
        ["outline", "none"],
      ],
    },
    caretAlignment: {
      selector: slot("caret-wrapper"),
      base: [
        ...align,
        ["pointer-events", "none"],
        ["position", "absolute"],
        ["inset", "0"],
        ["justify-content", "center"],
      ],
    },
    caret: {
      selector: slot("caret"),
      base: [
        ["height", s(4)],
        ["width", "1px"],
        ["background-color", "currentColor"],
      ],
    },
    separator: { selector: slot("separator"), base: align },
  },
  defaults: {},
  variants: {},
  states: [
    rule(".cn-input-otp:has(:disabled)", [["opacity", ".5"]]),
    rule('[data-slot="input-otp"]:disabled', [["cursor", "not-allowed"]]),
    rule(expanded, [
      ["width", "100%"],
      ["gap", s(2)],
    ]),
    rule(`${expanded} :is(${slot("group")}, ${cell})`, [
      ["min-width", "0"],
      ["flex", "1"],
    ]),
    rule(`${expanded} ${cell}`, [
      ["min-height", s(11)],
      ["font-size", "var(--text-lg, 1.125rem)"],
      ["font-weight", token("--ui-medium")],
    ]),
    rule(`${slot("group")}:has([aria-invalid="true"])`, [
      ["border-color", token("--destructive")],
      ["box-shadow", "0 0 0 1px var(--ui-invalid-ring)"],
    ]),
    rule(`${cell}:first-child`, [
      ["border-start-start-radius", radius],
      ["border-end-start-radius", radius],
      ["border-inline-start", "1px solid var(--input)"],
    ]),
    rule(`${cell}:last-child`, [
      ["border-start-end-radius", radius],
      ["border-end-end-radius", radius],
    ]),
    rule(`${cell}:hover`, [["border-color", token("--ui-field-hover")]]),
    rule(`${cell}[data-active="true"]`, [
      ["z-index", "10"],
      ["border-color", token("--ui-field-focus")],
      ["box-shadow", "0 0 0 var(--ui-field-ring) var(--ui-field-focus)"],
    ]),
    rule(`${cell}[aria-invalid="true"], ${cell}[data-active="true"][aria-invalid="true"]`, [
      ["border-color", token("--destructive")],
    ]),
    rule(
      slot("caret"),
      [["animation", "amenus-otp-caret-blink 1s ease-out infinite"]],
      "(prefers-reduced-motion: no-preference)",
    ),
    rule(`${expanded} ${slot("separator")}`, [["color", token("--muted-foreground")]]),
    rule(`${slot("separator")} svg:not([class*="size-"])`, [
      ["width", s(3.5)],
      ["height", s(3.5)],
    ]),
  ],
  keyframes: [
    {
      name: "amenus-otp-caret-blink",
      frames: [
        { selector: "0%, 70%, 100%", declarations: [["opacity", "1"]] },
        { selector: "20%, 50%", declarations: [["opacity", "0"]] },
      ],
    },
  ],
})

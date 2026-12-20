import { defineRecipe, token, type Rule } from "#system/recipes/define"

const slot = (name: string) => `[data-slot="input-group${name ? `-${name}` : ""}"]`
const group = slot("")
const addon = slot("addon")
const text = slot("text")
const size = (n: number) => `calc(var(--spacing) * ${n})`
const rule = (selector: string, declarations: Rule["declarations"]): Rule => ({
  selector,
  declarations,
})
const start = `${addon}[data-align="inline-start"]`
const end = `${addon}[data-align="inline-end"]`
const blockStart = `${addon}[data-align="block-start"]`
const blockEnd = `${addon}[data-align="block-end"]`
const ordinary = `${group}:not([data-variant="composer"])`

export const inputGroupRecipe = defineRecipe({
  slots: {
    root: {
      selector: group,
      base: [
        ["position", "relative"],
        ["width", "100%"],
      ],
    },
    addon: {
      selector: addon,
      base: [
        ["display", "flex"],
        ["height", "auto"],
        ["cursor", "text"],
        ["align-items", "center"],
        ["justify-content", "center"],
        ["gap", size(2)],
        ["padding-block", size(1.5)],
        ["font-weight", token("--ui-medium")],
        ["color", token("--muted-foreground")],
        ["user-select", "none"],
      ],
    },
    text: {
      selector: text,
      base: [
        ["display", "flex"],
        ["align-items", "center"],
        ["gap", size(2)],
        ["color", token("--muted-foreground")],
      ],
    },
  },
  variants: {
    align: {
      slot: "addon",
      attribute: "data-align",
      options: {
        "inline-start": [
          ["order", "-9999"],
          ["height", "100%"],
          ["padding-block", "0"],
          ["padding-inline-start", token("--ui-field-gutter")],
        ],
        "inline-end": [
          ["order", "9999"],
          ["height", "100%"],
          ["padding-block", "0"],
          ["padding-inline-end", token("--ui-field-gutter")],
        ],
        "block-start": [
          ["order", "-9999"],
          ["width", "100%"],
          ["justify-content", "flex-start"],
          ["padding-inline", size(2.5)],
          ["padding-top", size(2)],
        ],
        "block-end": [
          ["order", "9999"],
          ["width", "100%"],
          ["justify-content", "flex-start"],
          ["padding-inline", size(2.5)],
          ["padding-bottom", size(2)],
        ],
      },
    },
  },
  defaults: { align: "inline-start" },
  states: [
    rule(ordinary, [
      ["display", "flex"],
      ["min-width", "0"],
      ["align-items", "center"],
    ]),
    rule(`${group}[data-variant="composer"]:has(>input:first-child)`, [
      ["padding-inline-start", size(3)],
    ]),
    // Composer rows are toolbars of controls, packed tighter than an inline field adornment.
    rule(`${group}[data-variant="composer"] > ${addon}`, [["gap", size(1)]]),
    {
      ...rule(`${ordinary}:has(> [data-align="block-start"], > [data-align="block-end"])`, [
        ["height", "auto"],
        ["flex-direction", "column"],
      ]),
      layer: "states",
    },
    { ...rule(`${ordinary}:has(> textarea)`, [["height", "auto"]]), layer: "states" },
    rule(`${ordinary}:has(> [data-align="block-end"]) > input`, [["padding-top", size(3)]]),
    rule(`${ordinary}:has(> [data-align="block-start"]) > input`, [["padding-bottom", size(3)]]),
    rule(`${addon} > kbd`, [["border-radius", "max(2px, calc(var(--radius) - 5px))"]]),
    rule(`${addon} > svg:not([class*="size-"]), ${text} svg:not([class*="size-"])`, [
      ["width", token("--ui-field-icon")],
      ["height", token("--ui-field-icon")],
    ]),
    rule(`${text} svg`, [["pointer-events", "none"]]),
    rule(`${start}:has(>button)`, [["margin-inline-start", size(-1)]]),
    rule(`${start}:has(>kbd)`, [["margin-inline-start", size(-0.5)]]),
    rule(`${end}:has(>button)`, [["margin-inline-end", size(-1)]]),
    rule(`${end}:has(>kbd)`, [["margin-inline-end", size(-0.5)]]),
    rule(`${blockStart}.border-b`, [["padding-bottom", size(2)]]),
    rule(`${blockEnd}.border-t`, [["padding-top", size(2)]]),
  ],
})

// These nested reset rules intentionally sit above profile skinning. The
// composite group owns the outline; its input and addon buttons don't.
export const inputGroupStateRecipe = defineRecipe({
  slots: {
    button: { selector: ".ui-input-group-button", base: [["box-shadow", "none"]] },
    control: {
      selector: slot("control"),
      base: [
        ["flex", "1"],
        ["border-radius", "0"],
        ["border-width", "0"],
        ["background-color", "transparent"],
        ["box-shadow", "none"],
      ],
    },
  },
  variants: {},
  defaults: {},
  states: [
    rule(`${slot("control")}:is(:focus-visible,:disabled,[aria-invalid="true"])`, [
      ["box-shadow", "none"],
      ["background-color", "transparent"],
    ]),
    rule(`textarea${slot("control")}`, [
      ["resize", "none"],
      ["padding-block", size(2)],
    ]),
    // The composer strips text padding; a stacked prompt lines up with its toolbar icons instead.
    rule(`${group}[data-variant="composer"] > textarea${slot("control")}`, [
      ["padding-inline", size(2)],
    ]),
  ],
})

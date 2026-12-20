import { defineRecipe, token, type Rule } from "#system/recipes/define"

const root = '[data-slot="calendar"]'
const day = `${root} td.rdp-day`
const button = '[data-slot="calendar-day-button"]'
const cell = token("--cell-size")
const radius = token("--cell-radius")
const section = token("--ui-space-section")
const detail = token("--ui-space-detail")
const muted = token("--muted-foreground")
const selected = token("--selected")
const base = (name: string, declarations: Rule["declarations"]) => ({
  selector: `${root} .rdp-${name}`,
  declarations,
})

export const calendarRecipe = defineRecipe({
  slots: {
    root: {
      selector: root,
      base: [
        ["width", "fit-content"],
        ["background-color", token("--background")],
        ["padding", token("--ui-space-inline")],
        ["--cell-radius", token("--radius")],
        ["--cell-size", token("--ui-control")],
      ],
    },
    weekNumber: {
      selector: '[data-slot="calendar-week-number"]',
      base: [
        ["display", "flex"],
        ["width", cell],
        ["height", cell],
        ["align-items", "center"],
        ["justify-content", "center"],
        ["text-align", "center"],
      ],
    },
    chevron: {
      selector: '[data-slot="calendar-dropdown-chevron"]',
      base: [
        ["width", "calc(var(--spacing) * 4)"],
        ["height", "calc(var(--spacing) * 4)"],
      ],
    },
  },
  variants: {},
  defaults: {},
  states: [
    {
      selector: `:is([data-slot="card-content"], [data-slot="popover-content"]) ${root}`,
      declarations: [["background-color", "transparent"]],
    },
    {
      selector: `${root}:dir(rtl) :is(.rdp-button_next, .rdp-button_previous) > svg`,
      declarations: [["rotate", "180deg"]],
    },
    base("months", [
      ["position", "relative"],
      ["display", "flex"],
      ["flex-direction", "column"],
      ["gap", section],
    ]),
    { ...base("months", [["flex-direction", "row"]]), media: "(width >= 48rem)" },
    base("month", [
      ["display", "flex"],
      ["width", "100%"],
      ["flex-direction", "column"],
      ["gap", section],
    ]),
    base("nav", [
      ["position", "absolute"],
      ["inset-inline", "0"],
      ["top", "0"],
      ["display", "flex"],
      ["width", "100%"],
      ["align-items", "center"],
      ["justify-content", "space-between"],
      ["gap", detail],
    ]),
    {
      selector: `${root} :is(.rdp-button_previous, .rdp-button_next)[aria-disabled="true"]`,
      declarations: [["opacity", ".5"]],
    },
    base("month_caption", [
      ["display", "flex"],
      ["height", cell],
      ["width", "100%"],
      ["align-items", "center"],
      ["justify-content", "center"],
      ["padding-inline", cell],
    ]),
    base("dropdowns", [
      ["display", "flex"],
      ["height", cell],
      ["width", "100%"],
      ["align-items", "center"],
      ["justify-content", "center"],
      ["gap", "calc(var(--spacing) * 1.5)"],
      ["font-size", token("--ui-text")],
      ["line-height", token("--ui-leading")],
      ["font-weight", token("--ui-medium")],
    ]),
    base("dropdown_root", [
      ["position", "relative"],
      ["border-radius", radius],
    ]),
    base("dropdown", [
      ["position", "absolute"],
      ["inset", "0"],
      ["background-color", token("--popover")],
      ["opacity", "0"],
    ]),
    base("caption_label", [
      ["font-size", token("--ui-text")],
      ["line-height", token("--ui-leading")],
      ["font-weight", token("--ui-medium")],
      ["user-select", "none"],
    ]),
    {
      selector: `${root}:not([data-caption-layout="label"]) .rdp-caption_label`,
      declarations: [
        ["display", "flex"],
        ["align-items", "center"],
        ["gap", detail],
        ["border-radius", radius],
      ],
    },
    {
      selector: `${root}:not([data-caption-layout="label"]) .rdp-caption_label > svg`,
      declarations: [
        ["width", "calc(var(--spacing) * 3.5)"],
        ["height", "calc(var(--spacing) * 3.5)"],
        ["color", muted],
      ],
    },
    base("month_grid", [
      ["width", "100%"],
      ["border-collapse", "collapse"],
    ]),
    base("weekdays", [["display", "flex"]]),
    base("weekday", [
      ["flex", "1"],
      ["border-radius", radius],
      ["font-size", token("--ui-text-xs")],
      ["line-height", token("--ui-text-xs-leading")],
      ["font-weight", token("--ui-weight")],
      ["color", muted],
      ["user-select", "none"],
    ]),
    base("week", [
      ["margin-top", detail],
      ["display", "flex"],
      ["width", "100%"],
    ]),
    base("week_number_header", [
      ["width", cell],
      ["user-select", "none"],
    ]),
    base("week_number", [
      ["font-variant-numeric", "tabular-nums"],
      ["font-size", token("--ui-text-xs")],
      ["line-height", token("--ui-text-xs-leading")],
      ["color", muted],
      ["user-select", "none"],
    ]),
    {
      selector: day,
      declarations: [
        ["position", "relative"],
        ["aspect-ratio", "1"],
        ["height", "100%"],
        ["width", "100%"],
        ["border-radius", radius],
        ["padding", "0"],
        ["text-align", "center"],
        ["user-select", "none"],
      ],
    },
    ...(["start", "end"] as const).flatMap((edge): Rule[] => [
      base(`range_${edge}`, [
        ["position", "relative"],
        ["isolation", "isolate"],
        ["z-index", "0"],
        ["background-color", selected],
        [edge === "start" ? "border-start-start-radius" : "border-start-end-radius", radius],
        [edge === "start" ? "border-end-start-radius" : "border-end-end-radius", radius],
      ]),
      base(`range_${edge}::after`, [
        ["content", '""'],
        ["position", "absolute"],
        ["inset-block", "0"],
        [`inset-inline-${edge === "start" ? "end" : "start"}`, "0"],
        ["width", "calc(var(--spacing) * 4)"],
        ["background-color", selected],
      ]),
    ]),
    base("range_middle", [["border-radius", "0"]]),
    base("today", [
      ["border-radius", radius],
      ["background-color", token("--muted")],
      ["color", token("--foreground")],
    ]),
    base('today[data-selected="true"]', [["border-radius", "0"]]),
    base("outside", [["color", muted]]),
    base("disabled", [
      ["color", muted],
      ["opacity", ".5"],
    ]),
    base("hidden", [["visibility", "hidden"]]),
    {
      selector: button,
      layer: "states",
      declarations: [
        ["position", "relative"],
        ["isolation", "isolate"],
        ["z-index", "10"],
        ["display", "flex"],
        ["aspect-ratio", "1"],
        ["height", "auto"],
        ["width", "100%"],
        ["min-width", cell],
        ["flex-direction", "column"],
        ["gap", detail],
        ["border-radius", radius],
        ["border-width", "0"],
        ["line-height", "1.5"],
        ["font-weight", token("--ui-weight")],
        ["color", "inherit"],
        ["font-variant-numeric", "tabular-nums"],
      ],
    },
    {
      selector: `${button} > span`,
      declarations: [
        ["font-size", token("--ui-text-xs")],
        ["line-height", token("--ui-text-xs-leading")],
        ["opacity", ".7"],
      ],
    },
    {
      selector: `${button}:is([data-range-start="true"], [data-range-end="true"], [data-selected-single="true"])`,
      layer: "states",
      declarations: [
        ["background-color", token("--primary")],
        ["color", token("--primary-foreground")],
      ],
    },
    {
      selector: `${button}[data-range-middle="true"]`,
      layer: "states",
      declarations: [
        ["border-radius", "0"],
        ["background-color", selected],
        ["color", token("--foreground")],
      ],
    },
    {
      selector: `${day}:last-child[data-selected="true"] ${button}, ${button}[data-range-end="true"]`,
      layer: "states",
      declarations: [
        ["border-start-end-radius", radius],
        ["border-end-end-radius", radius],
      ],
    },
    {
      selector: `${root}[data-week-number] td.rdp-day:nth-child(2)[data-selected="true"] ${button}, ${root}:not([data-week-number]) td.rdp-day:first-child[data-selected="true"] ${button}, ${button}[data-range-start="true"]`,
      layer: "states",
      declarations: [
        ["border-start-start-radius", radius],
        ["border-end-start-radius", radius],
      ],
    },
  ],
})

import { defineRecipe, token, type Declaration, type Rule } from "#system/recipes/define"

const slot = (name: string) => `[data-slot="${name}"]`
const choices = (...names: string[]) => `:is(${names.map(slot).join(", ")})`
const sp = (amount: number) => `calc(var(--spacing) * ${amount})`
const radius = token("--ui-popup-radius")
const positioners = choices(
  "combobox-positioner",
  "select-positioner",
  "context-menu-positioner",
  "dropdown-menu-positioner",
)
const scroll = choices("select-scroll-down-button", "select-scroll-up-button")
const popup: Declaration[] = [
  ["max-height", token("--available-height")],
  ["transform-origin", token("--transform-origin")],
]
const actionPopup: Declaration[] = [
  ...popup,
  ["z-index", token("--ui-z-overlay")],
  ["overflow-x", "hidden"],
  ["overflow-y", "auto"],
  ["overscroll-behavior-y", "contain"],
  ["outline-style", "none"],
]
const menuPopups = choices(
  "context-menu-content",
  "context-menu-sub-content",
  "dropdown-menu-content",
  "dropdown-menu-sub-content",
  "menubar-content",
)
const commandSearch = `${slot("command-input-wrapper")} > ${slot("input-group")}`
const menuSearch = `${slot("dropdown-menu-search")} > ${slot("input-group")}`
const chips = slot("combobox-chips")
const chip = slot("combobox-chip")
const menubar = slot("menubar-trigger")
const ring = (width: string, color: string) => `0 0 0 ${width} ${color}`

const states: Rule[] = [
  { selector: ".ui-menu-arrow", declarations: [["margin-inline-start", "auto"]] },
  { selector: ".ui-menu-arrow:dir(rtl)", declarations: [["rotate", "180deg"]] },
  {
    selector: slot("menubar"),
    declarations: [
      ["display", "flex"],
      ["align-items", "center"],
      ["gap", sp(0.5)],
    ],
  },
  {
    selector: slot("select-value"),
    declarations: [
      ["display", "flex"],
      ["flex", "1"],
      ["text-align", "left"],
    ],
  },
  { selector: "[data-combobox-input-group]", declarations: [["width", "auto"]] },
  {
    selector:
      '[data-combobox-input-group]:has([data-slot="combobox-clear"]) [data-combobox-input-trigger]',
    declarations: [["display", "none"]],
  },
  {
    selector: "[data-combobox-input-trigger][data-pressed]",
    layer: "states",
    declarations: [["background-color", "transparent"]],
  },
  {
    selector: slot("combobox-empty"),
    declarations: [
      ["display", "none"],
      ["width", "100%"],
      ["justify-content", "center"],
    ],
  },
  {
    selector: `${slot("combobox-content")}[data-empty] ${slot("combobox-empty")}`,
    declarations: [["display", "flex"]],
  },
  {
    selector: slot("combobox-chip-remove"),
    declarations: [
      ["margin-left", "calc(-1 * var(--spacing))"],
      ["opacity", ".5"],
    ],
  },
  {
    selector: `${slot("combobox-chip-remove")}:hover`,
    media: "(hover: hover)",
    declarations: [["opacity", "1"]],
  },
  {
    selector: slot("combobox-chip-input"),
    declarations: [
      ["min-width", sp(16)],
      ["flex", "1"],
      ["outline-style", "none"],
    ],
  },
  { selector: slot("command-input-wrapper"), declarations: [["flex-shrink", "0"]] },
  { selector: slot("dropdown-menu-search"), declarations: [["flex-shrink", "0"]] },
  {
    // Without the icon addon, the input takes the gutter the addon would have provided.
    selector: `${menuSearch}:not(:has(${slot("input-group-addon")})) > ${slot("dropdown-menu-search-input")}`,
    declarations: [["padding-inline-start", token("--ui-field-gutter")]],
  },
  {
    selector: slot("dropdown-menu-search-input"),
    declarations: [
      ["width", "100%"],
      ["outline", "2px solid transparent"],
      ["outline-offset", "2px"],
    ],
  },
  {
    selector: slot("command-input"),
    declarations: [
      ["width", "100%"],
      ["outline", "2px solid transparent"],
      ["outline-offset", "2px"],
    ],
  },
  {
    selector: `${slot("command-input")}:disabled`,
    declarations: [
      ["cursor", "not-allowed"],
      ["opacity", ".5"],
    ],
  },
  {
    selector: slot("command-list"),
    declarations: [
      ["scrollbar-width", "none"],
      ["min-height", "0"],
      ["max-height", sp(72)],
      ["overflow-x", "hidden"],
      ["overflow-y", "auto"],
      ["overscroll-behavior-y", "contain"],
      ["outline-style", "none"],
    ],
  },
  {
    selector: `.ui-inline-command ${slot("command-empty")}`,
    declarations: [
      ["display", "grid"],
      ["height", "100%"],
      ["place-content", "center"],
      ["gap", token("--spacing")],
    ],
  },
  { selector: slot("command-group"), declarations: [["overflow", "hidden"]] },

  {
    selector: choices("context-menu-positioner", "dropdown-menu-positioner"),
    declarations: [["outline-style", "none"]],
  },
  {
    selector: `${slot("select-content")}[data-align-trigger="true"]`,
    declarations: [["transition", "none"]],
  },
  {
    selector: `${scroll} svg:where(:not([class*="size-"]))`,
    declarations: [
      ["width", token("--ui-icon")],
      ["height", token("--ui-icon")],
    ],
  },
  { selector: slot("select-scroll-up-button"), declarations: [["top", "0"]] },
  { selector: slot("select-scroll-down-button"), declarations: [["bottom", "0"]] },
  {
    selector: `${slot("combobox-content")}[data-chips="true"]`,
    declarations: [["min-width", token("--anchor-width")]],
  },
  {
    selector: `${slot("combobox-content")} > ${slot("input-group")}`,
    declarations: [
      ["margin", token("--spacing")],
      ["margin-block-end", "0"],
    ],
  },
  { selector: `${slot("combobox-list")}[data-empty]`, declarations: [["padding", "0"]] },
  {
    selector: `${chips}:hover`,
    media: "(hover: hover)",
    declarations: [["border-color", token("--ui-combobox-chips-hover")]],
  },
  {
    selector: `${chips}:focus-within`,
    declarations: [
      ["border-color", token("--ui-field-focus")],
      ["box-shadow", ring(token("--ui-field-ring"), token("--ui-field-focus"))],
    ],
  },
  {
    selector: `${chips}:has([aria-invalid])`,
    declarations: [
      ["border-color", token("--destructive")],
      ["box-shadow", ring("1px", token("--ui-invalid-ring"))],
    ],
  },
  {
    selector: `${chips}:has([aria-invalid]):focus-within`,
    declarations: [["outline", "2px solid var(--ring)"]],
  },
  { selector: `${chips}:has(${chip})`, declarations: [["padding-inline", token("--spacing")]] },
  {
    selector: `${chip}:has([data-disabled])`,
    declarations: [
      ["pointer-events", "none"],
      ["cursor", "not-allowed"],
      ["opacity", ".5"],
    ],
  },
  {
    selector: `${chip}:has(${slot("combobox-chip-remove")})`,
    declarations: [["padding-right", "0"]],
  },
  {
    selector: `${menubar}.ui-control-icon`,
    declarations: [
      ["flex-shrink", "0"],
      ["justify-content", "center"],
      ["border-radius", token("--ui-control-radius")],
    ],
  },
  { selector: `${menubar}.ui-control-sm`, declarations: [["color", token("--muted-foreground")]] },
  {
    selector: `${menubar}.ui-control-sm > svg`,
    declarations: [
      ["width", token("--ui-icon-sm")],
      ["height", token("--ui-icon-sm")],
    ],
  },
  {
    selector: `${menubar}[aria-expanded="true"]`,
    declarations: [["background-color", token("--accent")]],
  },
  {
    selector: `${menubar}:hover`,
    media: "(hover: hover)",
    declarations: [["background-color", token("--accent")]],
  },
  {
    selector: `${slot("command")}.ui-inline-command`,
    declarations: [
      ["height", "auto"],
      ["border", "1px solid var(--border)"],
    ],
  },
  {
    selector: `${slot("command")}.ui-inline-command:focus-within`,
    declarations: [
      ["box-shadow", ring("2px", "color-mix(in oklab, var(--ring) 50%, transparent)")],
    ],
  },
  {
    selector: "[data-command-dialog]",
    layer: "states",
    declarations: [
      ["top", "min(18dvh, 10rem)"],
      ["max-height", "calc(82dvh - 1rem)"],
      ["translate", "-50% 0"],
      ["overflow", "hidden"],
      ["border-radius", radius],
      ["padding", "0"],
    ],
  },
  {
    selector: commandSearch,
    layer: "states",
    declarations: [
      ["--control-size", token("--ui-command-input-height")],
      ["--ui-field-gutter", "calc(var(--ui-menu-padding-inline) + var(--ui-menu-item-gutter))"],
      ["--ui-field-gap", token("--ui-menu-item-gap")],
      ["border-radius", "0 !important"],
      ["border", "0 solid var(--ui-content-border)"],
      ["border-bottom-width", token("--ui-content-border-width")],
      ["background-color", "transparent"],
      ["box-shadow", "none !important"],
    ],
  },
  {
    selector: menuSearch,
    layer: "states",
    declarations: [
      ["--control-size", token("--ui-menu-search-height")],
      ["--ui-field-gutter", "calc(var(--ui-menu-padding-inline) + var(--ui-menu-item-gutter))"],
      ["--ui-field-gap", token("--ui-menu-item-gap")],
      ["border-radius", "0 !important"],
      ["border", "0 solid var(--ui-content-border)"],
      ["border-bottom-width", token("--ui-content-border-width")],
      ["background-color", "transparent"],
      ["box-shadow", "none !important"],
    ],
  },
]

export const menuCompositionRecipe = defineRecipe({
  slots: {
    positioners: {
      selector: positioners,
      base: [
        ["isolation", "isolate"],
        ["z-index", token("--ui-z-overlay")],
      ],
    },
    actionPopup: { selector: menuPopups, base: actionPopup },
    selectPopup: {
      selector: slot("select-content"),
      base: [
        ...actionPopup,
        ["position", "relative"],
        ["isolation", "isolate"],
        ["width", token("--anchor-width")],
        ["min-width", "min(9rem, var(--available-width))"],
        ["max-width", token("--available-width")],
      ],
    },
    selectValue: {
      selector: `${slot("select-trigger")} > ${slot("select-value")}`,
      base: [
        ["display", "flex"],
        ["-webkit-line-clamp", "1"],
        ["-webkit-box-orient", "vertical"],
        ["overflow", "hidden"],
        ["align-items", "center"],
        ["gap", token("--ui-control-gap")],
      ],
    },
    selectScroll: {
      selector: scroll,
      base: [
        ["z-index", "10"],
        ["display", "flex"],
        ["width", "100%"],
        ["cursor", token("--ui-cursor")],
        ["align-items", "center"],
        ["justify-content", "center"],
        ["background-color", token("--popover")],
        ["padding-block", token("--spacing")],
      ],
    },
    comboboxPopup: {
      selector: slot("combobox-content"),
      base: [
        ...popup,
        ["position", "relative"],
        ["width", token("--anchor-width")],
        ["max-width", token("--available-width")],
        ["min-width", `calc(var(--anchor-width) + ${sp(7)})`],
        ["overflow", "hidden"],
      ],
    },
    comboboxList: {
      selector: slot("combobox-list"),
      base: [
        ["scrollbar-width", "none"],
        ["max-height", `min(calc(${sp(72)} - ${sp(9)}), calc(var(--available-height) - ${sp(9)}))`],
        ["overflow-y", "auto"],
        ["overscroll-behavior", "contain"],
      ],
    },
    comboboxIcon: {
      selector: slot("combobox-trigger-icon"),
      base: [
        ["pointer-events", "none"],
        ["width", token("--ui-icon")],
        ["height", token("--ui-icon")],
        ["color", token("--muted-foreground")],
      ],
    },
    chips: {
      selector: chips,
      base: [
        ["display", "flex"],
        ["min-height", token("--ui-control")],
        ["flex-wrap", "wrap"],
        ["align-items", "center"],
        ["gap", token("--spacing")],
        ["border-radius", token("--ui-field-radius")],
        ["border", "1px solid var(--input)"],
        ["background-color", token("--ui-field")],
        ["background-clip", "padding-box"],
        ["padding-inline", sp(2.5)],
        ["padding-block", token("--spacing")],
        ["font-size", token("--ui-text")],
        ["line-height", "1.5"],
        [
          "transition",
          "color var(--default-transition-duration), background-color var(--default-transition-duration), border-color var(--default-transition-duration)",
        ],
      ],
    },
    chip: {
      selector: chip,
      base: [
        ["display", "flex"],
        ["height", sp(5)],
        ["width", "fit-content"],
        ["align-items", "center"],
        ["justify-content", "center"],
        ["gap", token("--spacing")],
        ["border-radius", "9999px"],
        ["background-color", token("--muted")],
        ["padding-inline", sp(1.5)],
        ["font-size", token("--ui-text-xs")],
        ["line-height", token("--ui-text-xs-leading")],
        ["font-weight", token("--ui-medium")],
        ["white-space", "nowrap"],
        ["color", token("--foreground")],
      ],
    },
    menubarTrigger: {
      selector: menubar,
      base: [
        ["display", "flex"],
        ["align-items", "center"],
        ["font-weight", token("--ui-medium")],
        ["user-select", "none"],
      ],
    },
    command: {
      selector: slot("command"),
      base: [
        ["display", "flex"],
        ["width", "100%"],
        ["height", "100%"],
        ["flex-direction", "column"],
        ["overflow", "hidden"],
        ["border-radius", radius],
        ["background-color", token("--popover")],
        ["color", token("--popover-foreground")],
      ],
    },
    commandIcon: {
      selector: slot("command-search-icon"),
      base: [
        ["width", token("--ui-menu-icon")],
        ["height", token("--ui-menu-icon")],
        ["flex-shrink", "0"],
        ["opacity", ".5"],
      ],
    },
  },
  variants: {},
  defaults: {},
  states,
})

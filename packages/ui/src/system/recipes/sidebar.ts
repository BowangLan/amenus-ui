import { defineRecipe, token, type Declaration, type Rule } from "#system/recipes/define"

const slot = (name: string) => `[data-slot="sidebar-${name}"]`
const row = '[data-sidebar="menu-button"]'
const sub = '[data-sidebar="menu-sub-button"]'
const tile = '[data-sidebar="tile"]'
const tileSize = "calc(var(--ui-sidebar-icon-size) + 6px)"
const iconCollapse = '[data-slot="sidebar"][data-collapsible="icon"]'
// A large row holds a large avatar with a two-line name and description, with
// 8px above and below. The shell centers item actions on the same height.
export const largeRow = `calc(${token("--ui-avatar-lg")} + var(--spacing) * 4)`
const focus: Declaration[] = [
  ["outline", "var(--ui-focus-width) solid transparent"],
  ["outline-offset", token("--ui-focus-offset")],
]
const stack: Declaration[] = [
  ["display", "flex"],
  ["flex-direction", "column"],
]
const truncate: Declaration[] = [
  ["overflow", "hidden"],
  ["text-overflow", "ellipsis"],
  ["white-space", "nowrap"],
]
const mediumText: Declaration[] = [
  ["font-size", token("--ui-text")],
  ["line-height", "1.5"],
]
const smallText: Declaration[] = [
  ["font-size", token("--ui-text-xs")],
  ["line-height", "1.5"],
]
const rowPaint: Declaration[] = [
  ["display", "flex"],
  ["align-items", "center"],
  ["overflow", "hidden"],
  ["color", token("--ui-sidebar-item-fg")],
  ...focus,
]
const highlight: Declaration[] = [
  ["background-color", token("--ui-sidebar-hover")],
  ["color", token("--sidebar-accent-foreground")],
]
const states: Rule[] = [
  {
    selector: `${row}:focus-visible, ${sub}:focus-visible`,
    declarations: [["box-shadow", "0 0 0 var(--ui-focus-width) var(--sidebar-ring)"]],
  },
  { selector: `${row}:hover, ${sub}:hover`, media: "(hover: hover)", declarations: highlight },
  { selector: `${row}:active, ${sub}:active, ${row}[data-open]`, declarations: highlight },
  {
    selector: `${row}[data-active], ${sub}[data-active]`,
    declarations: [
      ["background-color", token("--sidebar-accent")],
      ["color", token("--sidebar-accent-foreground")],
    ],
  },
  {
    selector: `${row}:is(:disabled, [aria-disabled="true"]), ${sub}:is(:disabled, [aria-disabled="true"])`,
    declarations: [
      ["pointer-events", "none"],
      ["opacity", ".5"],
    ],
  },
  {
    selector: `${row} svg`,
    declarations: [
      ["width", token("--ui-sidebar-icon-size")],
      ["height", token("--ui-sidebar-icon-size")],
      ["flex-shrink", "0"],
      ["color", token("--ui-sidebar-icon")],
    ],
  },
  {
    selector: `${row}[data-active] svg`,
    declarations: [["color", token("--sidebar-accent-foreground")]],
  },
  {
    selector: `${sub} > svg`,
    declarations: [
      ["width", "calc(var(--spacing) * 4)"],
      ["height", "calc(var(--spacing) * 4)"],
      ["flex-shrink", "0"],
      ["color", token("--ui-sidebar-icon")],
    ],
  },
  { selector: `${row} > span:last-child, ${sub} > span:last-child`, declarations: truncate },
  {
    selector: tile,
    declarations: [
      ["display", "inline-grid"],
      ["place-items", "center"],
      ["flex-shrink", "0"],
      ["width", tileSize],
      ["height", tileSize],
      ["border-radius", token("--ui-radius-sm")],
      ["background-color", "var(--_sidebar-tile)"],
      ["color", "white"],
    ],
  },
  // Beats the row's icon size and ink.
  {
    selector: `${row} ${tile} svg, ${tile} svg`,
    declarations: [
      ["width", "calc(var(--ui-sidebar-icon-size) - 2px)"],
      ["height", "calc(var(--ui-sidebar-icon-size) - 2px)"],
      ["color", "currentColor"],
    ],
  },
  {
    selector: `${tile}[data-tone="primary"]`,
    declarations: [
      ["--_sidebar-tile", token("--primary")],
      ["color", token("--primary-foreground")],
    ],
  },
  ...[1, 2, 3, 4, 5].map((n): Rule => ({
    selector: `${tile}[data-tone="${n}"]`,
    declarations: [["--_sidebar-tile", `var(--chart-${n})`]],
  })),
  // A label followed by a trailing icon (a switcher chevron) fills the row, so the
  // icon sits at the end and long labels truncate before it.
  {
    selector: `${row} > span:has(+ svg:last-child)`,
    declarations: [["flex", "1"], ["min-width", "0"], ...truncate],
  },
  {
    selector: `${iconCollapse} ${row}`,
    declarations: [
      ["width", "calc(var(--spacing) * 8) !important"],
      ["height", "calc(var(--spacing) * 8) !important"],
      ["padding", "calc(var(--spacing) * 2) !important"],
    ],
  },
  {
    selector: `${iconCollapse} ${row}[data-size="lg"]`,
    declarations: [["padding", "0 !important"]],
  },
  {
    selector: `${iconCollapse} ${sub}, ${iconCollapse} ${slot("menu-sub")}`,
    declarations: [["display", "none"]],
  },
  {
    selector: `${row}[data-size="lg"] > [data-slot="avatar"]`,
    declarations: [
      ["width", token("--ui-avatar-lg")],
      ["height", token("--ui-avatar-lg")],
    ],
  },
  // Whole-pixel leading keeps both lines inside the row at every type size. It must
  // beat the unlayered control leading the row applies to its descendants.
  {
    selector: `${row}[data-size="lg"] [data-slot="avatar-name"]`,
    declarations: [["line-height", "calc(1em + 6px) !important"]],
  },
  {
    selector: `${row}[data-size="lg"] [data-slot="avatar-description"]`,
    declarations: [["line-height", "calc(1em + 4px) !important"]],
  },
  {
    selector: `${slot("menu-item")}:has([data-sidebar="menu-action"]) ${row}`,
    declarations: [["padding-inline-end", "calc(var(--spacing) * 8)"]],
  },
  {
    selector: `${row}[data-variant="outline"]:hover`,
    media: "(hover: hover)",
    declarations: [["box-shadow", "0 0 0 1px var(--ui-sidebar-hover)"]],
  },
  {
    selector: row,
    media: "(prefers-reduced-motion: no-preference)",
    declarations: [
      [
        "transition",
        "width .2s var(--ui-ease-overlay), height .2s var(--ui-ease-overlay), padding .2s var(--ui-ease-overlay)",
      ],
    ],
  },
  { selector: `${sub}[data-size="sm"]`, declarations: smallText },
  { selector: `${sub}[data-size="md"]`, declarations: mediumText },
  {
    selector: `${slot("menu-sub")}[data-compact]`,
    declarations: [
      ["margin-inline", "calc(var(--spacing) * 4) 0"],
      ["margin-block-start", token("--ui-sidebar-gap")],
      ["translate", "0"],
      ["padding-inline", "var(--spacing) 0"],
      ["padding-block", "0"],
    ],
  },
]

export const sidebarRecipe = defineRecipe({
  slots: {
    row: {
      selector: row,
      base: [
        ...rowPaint,
        ...mediumText,
        ["width", "100%"],
        ["gap", "calc(var(--spacing) * 1.5)"],
        ["border-radius", token("--radius")],
        ["padding-inline", "var(--ui-sidebar-start) var(--ui-sidebar-end)"],
        ["text-align", "start"],
        ["font-weight", token("--ui-sidebar-weight")],
      ],
    },
    subRow: {
      selector: sub,
      base: [
        ...rowPaint,
        ["height", token("--ui-sidebar-row")],
        ["min-width", "0"],
        ["translate", "-1px"],
        ["gap", "calc(var(--spacing) * 2)"],
        ["border-radius", token("--ui-radius-md")],
        ["padding-inline", "calc(var(--spacing) * 2)"],
      ],
    },
    list: {
      selector: slot("menu"),
      base: [...stack, ["width", "100%"], ["min-width", "0"], ["gap", token("--ui-sidebar-gap")]],
    },
    item: {
      selector: `${slot("menu-item")}, ${slot("menu-sub-item")}`,
      base: [["position", "relative"]],
    },
    subList: {
      selector: slot("menu-sub"),
      base: [
        ...stack,
        ["margin-inline", "calc(var(--spacing) * 3.5)"],
        ["min-width", "0"],
        ["translate", "1px"],
        ["gap", token("--ui-sidebar-gap")],
        ["border-inline-start", "1px solid var(--sidebar-border)"],
        ["padding-inline", "calc(var(--spacing) * 2.5)"],
        ["padding-block", "calc(var(--spacing) * .5)"],
      ],
    },
    title: {
      selector: slot("title"),
      base: [
        ["padding-inline-start", token("--ui-sidebar-start")],
        ["font-size", "calc(var(--ui-text) + .125rem)"],
        ["line-height", "1.5"],
        ["letter-spacing", "-.015em"],
        ["font-weight", token("--ui-semibold")],
      ],
    },
  },
  variants: {
    variant: {
      slot: "row",
      attribute: "data-variant",
      options: {
        default: [],
        outline: [
          ["background-color", token("--background")],
          ["box-shadow", "0 0 0 1px var(--sidebar-border)"],
        ],
      },
    },
    size: {
      slot: "row",
      attribute: "data-size",
      options: {
        default: [["height", token("--ui-sidebar-row")]],
        sm: [["height", token("--ui-control-sm")], ...smallText],
        lg: [
          ["height", largeRow],
          ["gap", "calc(var(--spacing) * 2)"],
        ],
      },
    },
  },
  defaults: { variant: "default", size: "default" },
  states,
})

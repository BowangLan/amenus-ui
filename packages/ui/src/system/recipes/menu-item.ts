import type { ResolvedTokens as Tokens } from "#system/resolve"
import { defineRecipe, token, type Rule } from "#system/recipes/define"

const row = ".ui-menu-item"
const scope = ":is(.ui-menu, .ui-menu-scope)"
const inside = `${scope} ${row}`
const disabled = '[data-disabled]:not([data-disabled="false"])'
const destructive = '[data-variant="destructive"]'
const highlight = `:is(:focus,[data-highlighted],[cmdk-item][data-selected="true"],[data-popup-open],[data-open]):not(${disabled})`
const gutter = token("--ui-menu-item-gutter")
const radius = token("--ui-menu-radius")
const indicator = token("--ui-menu-indicator")
const gap = token("--ui-menu-item-gap")
const leading = { start: "ui-menu-choice-start", end: "ui-menu-choice-end" } as const

const rowGeometry = (paddingBlock: string) =>
  [
    ["min-height", token("--ui-menu-row")],
    ["border-radius", radius],
    ["padding", `${paddingBlock} ${gutter}`],
    ["gap", gap],
  ] as const

export function menuItemClass({ indicator }: { indicator?: keyof typeof leading } = {}) {
  return indicator ? `${row.slice(1)} ${leading[indicator]}` : row.slice(1)
}

const states: Rule[] = [
  {
    selector: row,
    media: "(forced-colors: active)",
    declarations: [
      ["outline", "2px solid transparent"],
      ["outline-offset", "2px"],
    ],
  },
  { selector: `${row}:is(${disabled})`, declarations: [["pointer-events", "none"]] },
  {
    selector: `${row} svg`,
    declarations: [
      ["pointer-events", "none"],
      ["flex-shrink", "0"],
    ],
  },
  {
    selector: `${row} svg:where(:not([class*="size-"]))`,
    declarations: [
      ["width", token("--ui-menu-icon")],
      ["height", token("--ui-menu-icon")],
    ],
  },
  {
    selector: `${row}[data-checked="true"]`,
    declarations: [["--ui-item-title-weight", "var(--font-weight-medium, 500)"]],
  },
  {
    selector: `${row}:has([data-slot="item-description"])`,
    // Two-line rows: room above and below the icon, title and description read as one unit.
    // States layer: profiles set row padding in the amenus layer above components.
    layer: "states",
    declarations: [
      ["min-height", token("--ui-menu-row-detail")],
      ["padding-block", "calc(var(--spacing) * 1.5)"],
      ["--ui-item-content-gap", "0px"],
    ],
  },
  {
    selector: inside,
    declarations: [
      ["isolation", "isolate"],
      ["font-size", token("--ui-text")],
    ],
  },
  { selector: `${inside}${disabled}`, declarations: [["color", token("--ui-disabled-fg")]] },
  {
    selector: `${inside}${destructive}:not(${disabled})`,
    declarations: [
      ["color", token("--destructive")],
      [
        "--ui-menu-highlight",
        "light-dark(color-mix(in oklab, var(--destructive) 10%, transparent), color-mix(in oklab, var(--destructive) 20%, transparent))",
      ],
    ],
  },
  {
    selector: `${inside}${highlight}:not(${destructive})`,
    declarations: [["color", token("--accent-foreground")]],
  },
  {
    selector: `${inside}${highlight}::before`,
    declarations: [
      ["content", '""'],
      ["position", "absolute"],
      ["z-index", "-1"],
      ["inset", "0 var(--ui-menu-highlight-inset, 0px)"],
      ["border-radius", radius],
      ["background-color", "var(--ui-menu-highlight, var(--accent))"],
    ],
  },
  { selector: `${inside}${highlight} .ui-menu-shortcut`, declarations: [["color", "inherit"]] },
  {
    selector: `.${leading.end}`,
    declarations: [
      [
        "padding-inline-end",
        `calc(${gutter} + ${indicator} + var(--ui-menu-choice-end-gap, ${gap}))`,
      ],
    ],
  },
  {
    selector: `${row}[data-inset="true"], .${leading.start}`,
    declarations: [
      [
        "padding-inline-start",
        `calc(${gutter} + ${indicator} + var(--ui-menu-choice-gap, ${gap}))`,
      ],
    ],
  },
  {
    selector: ".ui-menu-indicator svg",
    declarations: [
      ["width", indicator],
      ["height", indicator],
    ],
  },
  {
    selector: `.${leading.start} > .ui-menu-indicator`,
    declarations: [
      ["inset-inline-start", gutter],
      ["inset-inline-end", "auto"],
    ],
  },
  {
    selector: '[data-slot="command-item"][data-checked="true"]',
    declarations: [["font-weight", token("--ui-medium")]],
  },
  {
    selector: '[data-slot="command-item"]:has([data-slot="command-shortcut"])',
    declarations: [["padding-inline-end", gutter]],
  },
  { selector: '[data-slot="command-item"] > .ui-menu-indicator', declarations: [["opacity", "0"]] },
  {
    selector: '[data-slot="command-item"][data-checked="true"] > .ui-menu-indicator',
    declarations: [["opacity", "1"]],
  },
  {
    selector: '[data-slot="command-item"]:has([data-slot="command-shortcut"]) > .ui-menu-indicator',
    declarations: [["display", "none"]],
  },
  {
    selector: '[data-slot="select-item"] > span:last-child',
    declarations: [
      ["display", "flex"],
      ["align-items", "center"],
      ["gap", gap],
    ],
  },
  {
    selector: '[data-slot="select-item-text"]',
    declarations: [
      ["display", "flex"],
      ["flex", "1"],
      ["flex-shrink", "0"],
      ["gap", gap],
      ["white-space", "nowrap"],
    ],
  },
]

export const menuItemRecipe = defineRecipe({
  slots: {
    row: {
      selector: row,
      base: [
        ["position", "relative"],
        ["display", "flex"],
        ["cursor", token("--ui-cursor")],
        ["align-items", "center"],
        ["outline-style", "none"],
        ["user-select", "none"],
        ...rowGeometry("4px"),
        ["--ui-item-media-size", "calc(var(--spacing) * 8)"],
        ["--ui-item-title-display", "-webkit-box"],
        ["--ui-item-title-weight", "var(--font-weight-normal, 400)"],
        ["--ui-item-description-lines", "1"],
      ],
    },
    indicator: {
      selector: ".ui-menu-indicator",
      base: [
        ["pointer-events", "none"],
        ["position", "absolute"],
        ["inset-inline-end", gutter],
        ["display", "flex"],
        ["width", indicator],
        ["height", indicator],
        ["align-items", "center"],
        ["justify-content", "center"],
      ],
    },
  },
  variants: {},
  defaults: {},
  states,
})

/** ActionMenu reuses the row recipe, retaining its scoped padding and indicator spacing. */
export function renderProfileMenuItemGeometry() {
  return `  .ui-menu-item {
    ${rowGeometry(token("--ui-space-detail"))
      .map(([prop, value]) => `${prop}: ${value};`)
      .join("\n    ")}
    & svg:where(:not([class*="size-"])) { width: var(--ui-menu-icon); height: var(--ui-menu-icon); }
  }
  .ui-menu-choice-end:not([data-slot="command-item"]:has([data-slot="command-shortcut"])) { padding-inline-end: calc(var(--ui-menu-item-gutter) + var(--ui-menu-indicator) + var(--ui-menu-item-gap)); }
  .ui-menu-item[data-inset="true"], .ui-menu-label[data-inset="true"], .ui-menu-choice-start {
    padding-inline-start: calc(var(--ui-menu-item-gutter) + var(--ui-menu-indicator) + var(--ui-menu-item-gap));
  }
`
}

/** The active profile's row paint, nested under the shell's scope. */
export function renderProfileMenuItem(m: Tokens["components"]["actionMenu"]) {
  const look = m.appearance ?? {}
  const surface = m.surface
  const custom = surface.mode === "custom"
  const mutedFg = custom ? surface.mutedForeground : "var(--muted-foreground)"
  const iconColor = custom ? surface.iconColor : "currentColor"
  const focusIconColor = custom ? surface.focusIconColor : "currentColor"
  const arrowColor = custom ? surface.arrowColor : "currentColor"
  const openParentHighlight = custom ? surface.openParentHighlight : "var(--accent)"
  return `
    & .ui-menu-item {
      isolation: isolate;
      font: var(--ui-weight) var(--ui-text)/${look.itemLineHeight ?? "1.5"} var(--ui-sans);
      ${look.itemWhiteSpace ? `white-space: ${look.itemWhiteSpace};` : ""}
      ${look.itemPaddingEnd ? `&:not(.ui-menu-choice-end) { padding-inline-end: ${look.itemPaddingEnd}; }` : ""}
      ${look.checkStrokeWidth ? `& .ui-menu-check { --ui-icon-stroke: ${look.checkStrokeWidth}; }` : ""}
      ${look.checkEndSpacing ? `&.ui-menu-choice-end .ui-menu-check { margin-inline-end: ${look.checkEndSpacing}; }` : ""}
      padding-block: ${m.itemPaddingBlock};
      &[data-disabled]:not([data-disabled="false"]) { color: ${custom ? mutedFg : "var(--ui-disabled-fg)"}; }
      &[data-variant="destructive"]:not([data-disabled]:not([data-disabled="false"])) {
        color: var(--destructive);
        --ui-menu-highlight: var(--_menu-destructive-highlight);
      }
      &:not([data-variant="destructive"]) svg { color: ${iconColor}; }
      &:not([data-popup-open]) > .ui-menu-arrow { color: ${arrowColor}; }
      &[data-popup-open] > .ui-menu-arrow { color: ${iconColor}; }
      &:is(:focus, [data-highlighted], [cmdk-item][data-selected="true"]):not([data-disabled]:not([data-disabled="false"]), [data-variant="destructive"]) svg { color: ${focusIconColor}; }
      &[data-popup-open]:not(:focus) { --ui-menu-highlight: ${openParentHighlight}; }
      /* cmdk keeps focus in the input and marks the active row data-selected.
         Base UI uses data-selected for the chosen value, hence [cmdk-item]. */
      &:is(:focus, [data-highlighted], [cmdk-item][data-selected="true"], [data-popup-open], [data-open]):not([data-disabled]:not([data-disabled="false"])) {
        &:not([data-variant="destructive"]) { color: var(--accent-foreground); }
        &::before {
          content: "";
          position: absolute;
          z-index: -1;
          inset: 0 var(--ui-menu-highlight-inset);
          border-radius: var(--ui-menu-radius);
          background-color: var(--ui-menu-highlight);
        }
        & .ui-menu-shortcut { color: inherit; }
      }
    }
  `
}

export function renderOrdinaryMenuItem(menu: NonNullable<Tokens["components"]["ordinaryMenu"]>) {
  return `
  .ui-menu-item:not(:is(.ui-menu, .ui-menu-scope) *) {
    padding-block: ${menu.itemPaddingBlock};
    &[role="option"][aria-selected="true"] { font-weight: ${menu.selectedOptionWeight}; }
  }
  `
}

import { defineRecipe, token } from "#system/recipes/define"

const smallText = [
  ["font-size", token("--ui-text-sm")],
  ["line-height", "1.45"],
] as const

const microText = [
  ["font-size", token("--ui-text-xs")],
  ["line-height", "1.4"],
] as const

export const treeRecipe = defineRecipe({
  slots: {
    root: {
      selector: '[data-slot="tree-view"]',
      base: [
        ["display", "flex"],
        ["flex-direction", "column"],
        ["gap", token("--ui-space-inline")],
        ["width", "100%"],
        ["min-width", "0"],
      ],
    },
    toolbar: {
      selector: '[data-slot="tree-toolbar"]',
      base: [
        ["display", "flex"],
        ["flex-wrap", "wrap"],
        ["align-items", "center"],
        ["justify-content", "space-between"],
        ["gap", token("--ui-space-inline")],
        ["width", "100%"],
        ["min-width", "0"],
      ],
    },
    search: {
      selector: '[data-slot="tree-search"]',
      base: [
        ["flex", "1 1 13rem"],
        ["min-width", "11rem"],
        ["max-width", "22rem"],
      ],
    },
    toolbarActions: {
      selector: '[data-slot="tree-toolbar-actions"]',
      base: [
        ["display", "flex"],
        ["align-items", "center"],
        ["gap", token("--ui-space-tight")],
      ],
    },
    list: {
      selector: '[data-slot="tree-list"]',
      base: [
        ["display", "flex"],
        ["flex-direction", "column"],
        ["list-style", "none"],
        ["margin", "0"],
        ["padding", "0"],
        ["width", "100%"],
      ],
    },
    nodeRow: {
      selector: '[data-slot="tree-node-row"]',
      base: [
        ["display", "flex"],
        ["align-items", "center"],
        ["gap", token("--ui-space-tight")],
        ["min-height", "2.25rem"],
        ["padding-block", "0.25rem"],
        ["padding-inline", "var(--ui-card-px, 0.75rem)"],
        ["border-radius", token("--ui-control-radius")],
        ["color", token("--foreground")],
        ["cursor", "pointer"],
        ["outline", "none"],
      ],
    },
    nodeIndent: {
      selector: '[data-slot="tree-node-indent"]',
      base: [
        ["display", "inline-flex"],
        ["align-items", "center"],
        ["gap", token("--ui-space-tight")],
        ["min-width", "0"],
        ["flex", "1 1 auto"],
      ],
    },
    nodeToggle: {
      selector: '[data-slot="tree-node-toggle"]',
      base: [
        ["display", "inline-flex"],
        ["align-items", "center"],
        ["justify-content", "center"],
        ["width", "1.25rem"],
        ["height", "1.25rem"],
        ["flex-shrink", "0"],
        ["color", token("--muted-foreground")],
      ],
    },
    nodeLabel: {
      selector: '[data-slot="tree-node-label"]',
      base: [
        ...smallText,
        ["font-weight", token("--ui-medium")],
        ["color", token("--foreground")],
        ["overflow", "hidden"],
        ["text-overflow", "ellipsis"],
        ["white-space", "nowrap"],
      ],
    },
    nodeMeta: {
      selector: '[data-slot="tree-node-meta"]',
      base: [
        ...microText,
        ["color", token("--muted-foreground")],
        ["margin-inline-start", "auto"],
        ["display", "inline-flex"],
        ["align-items", "center"],
        ["gap", token("--ui-space-tight")],
        ["flex-shrink", "0"],
      ],
    },
    tableWrap: {
      selector: '[data-slot="tree-table-scroll"]',
      base: [
        ["width", "100%"],
        ["overflow-x", "auto"],
      ],
    },
  },
  variants: {},
  defaults: {},
  states: [
    {
      selector: '[data-slot="tree-node-row"]:hover',
      declarations: [["background-color", token("--accent")]],
    },
    {
      selector: '[data-slot="tree-node-row"]:focus-visible',
      declarations: [
        ["outline", `2px solid ${token("--ring")}`],
        ["outline-offset", "-2px"],
      ],
    },
    {
      selector: '[data-slot="tree-node-row"][data-active="true"]',
      declarations: [["background-color", token("--selected")]],
    },
    {
      selector: '[data-slot="tree-view"][data-density="compact"] [data-slot="tree-node-row"]',
      declarations: [
        ["min-height", "1.875rem"],
        ["padding-block", "0.125rem"],
      ],
    },
  ],
})

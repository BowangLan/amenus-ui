import { defineRecipe, token } from "#system/recipes/define"

const smallText = [
  ["font-size", token("--ui-text-sm")],
  ["line-height", "1.45"],
] as const

const microText = [
  ["font-size", token("--ui-text-xs")],
  ["line-height", "1.4"],
] as const

export const detailPageRecipe = defineRecipe({
  slots: {
    root: {
      selector: '[data-slot="detail-page"]',
      base: [
        ["display", "flex"],
        ["flex-direction", "column"],
        ["gap", token("--ui-space-group")],
        ["width", "100%"],
        ["min-width", "0"],
        ["container-type", "inline-size"],
        ["container-name", "detail-page"],
      ],
    },
    header: {
      selector: '[data-slot="detail-page-header"]',
      base: [
        ["display", "flex"],
        ["flex-direction", "column"],
        ["gap", token("--ui-space-tight")],
        ["min-width", "0"],
      ],
    },
    headerBar: {
      selector: '[data-slot="detail-page-header-bar"]',
      base: [
        ["display", "flex"],
        ["flex-wrap", "wrap"],
        ["align-items", "flex-start"],
        ["justify-content", "space-between"],
        ["gap", token("--ui-space-inline")],
        ["min-width", "0"],
      ],
    },
    headerTitleGroup: {
      selector: '[data-slot="detail-page-title-group"]',
      base: [
        ["display", "flex"],
        ["flex-direction", "column"],
        ["gap", token("--ui-space-tight")],
        ["min-width", "0"],
        ["flex", "1 1 16rem"],
      ],
    },
    headerMeta: {
      selector: '[data-slot="detail-page-meta"]',
      base: [
        ["display", "flex"],
        ["flex-wrap", "wrap"],
        ["align-items", "center"],
        ["gap", token("--ui-space-tight")],
        ...microText,
        ["color", token("--muted-foreground")],
      ],
    },
    title: {
      selector: '[data-slot="detail-page-title"]',
      base: [
        ["margin", "0"],
        ["font-size", "calc(var(--ui-text) + 0.375rem)"],
        ["line-height", "1.3"],
        ["letter-spacing", "-0.015em"],
        ["font-weight", token("--ui-semibold")],
        ["color", token("--foreground")],
      ],
    },
    subtitle: {
      selector: '[data-slot="detail-page-subtitle"]',
      base: [["margin", "0"], ...smallText, ["color", token("--muted-foreground")]],
    },
    headerActions: {
      selector: '[data-slot="detail-page-actions"]',
      base: [
        ["display", "flex"],
        ["flex-wrap", "wrap"],
        ["align-items", "center"],
        ["gap", token("--ui-space-tight")],
      ],
    },
    twoColumn: {
      selector: '[data-slot="detail-page-two-column"]',
      base: [
        ["display", "grid"],
        ["grid-template-columns", "minmax(0, 1fr)"],
        ["gap", token("--ui-space-section")],
        ["align-items", "start"],
        ["width", "100%"],
        ["min-width", "0"],
      ],
    },
    main: {
      selector: '[data-slot="detail-page-main"]',
      base: [
        ["display", "flex"],
        ["flex-direction", "column"],
        ["gap", token("--ui-space-group")],
        ["min-width", "0"],
      ],
    },
    aside: {
      selector: '[data-slot="detail-page-aside"]',
      base: [
        ["display", "flex"],
        ["flex-direction", "column"],
        ["gap", token("--ui-space-inline")],
        ["min-width", "0"],
      ],
    },
    stack: {
      selector: '[data-slot="detail-page-stack"]',
      base: [
        ["display", "flex"],
        ["flex-direction", "column"],
        ["width", "100%"],
        ["min-width", "0"],
      ],
    },
    stackCards: {
      selector: '[data-slot="detail-page-stack-cards"]',
      base: [
        ["display", "flex"],
        ["flex-direction", "column"],
        ["gap", token("--ui-space-group")],
        ["width", "100%"],
        ["min-width", "0"],
      ],
    },
    section: {
      selector: '[data-slot="detail-page-section"]',
      base: [
        ["display", "flex"],
        ["flex-direction", "column"],
        ["gap", token("--ui-space-inline")],
        ["padding-block", token("--ui-space-group")],
        ["min-width", "0"],
      ],
    },
    sectionHeading: {
      selector: '[data-slot="detail-page-section-heading"]',
      base: [
        ["margin", "0"],
        ["font-size", token("--ui-text-sm")],
        ["line-height", "1.4"],
        ["font-weight", token("--ui-semibold")],
        ["color", token("--foreground")],
      ],
    },
    prose: {
      selector: '[data-slot="detail-page-prose"]',
      base: [
        ["margin", "0"],
        ["font-size", token("--ui-text")],
        ["line-height", "1.55"],
        ["color", token("--foreground")],
      ],
    },
    propertiesGrid: {
      selector: '[data-slot="detail-page-properties"]',
      base: [
        ["display", "grid"],
        ["grid-template-columns", "repeat(auto-fit, minmax(11rem, 1fr))"],
        ["gap", token("--ui-space-inline")],
        ["margin", "0"],
      ],
    },
    propertiesRail: {
      selector: '[data-slot="detail-page-properties-rail"]',
      base: [
        ["display", "flex"],
        ["flex-direction", "column"],
        ["gap", token("--ui-space-inline")],
        ["margin", "0"],
      ],
    },
    propertyItem: {
      selector: '[data-slot="detail-page-property"]',
      base: [
        ["display", "flex"],
        ["flex-direction", "column"],
        ["gap", "0.125rem"],
        ["min-width", "0"],
      ],
    },
    propertyLabel: {
      selector: '[data-slot="detail-page-property-label"]',
      base: [...microText, ["color", token("--muted-foreground")]],
    },
    propertyValue: {
      selector: '[data-slot="detail-page-property-value"]',
      base: [
        ["margin", "0"],
        ...smallText,
        ["color", token("--foreground")],
        ["font-weight", token("--ui-medium")],
        ["overflow-wrap", "anywhere"],
      ],
    },
    separatedList: {
      selector: '[data-slot="detail-page-separated-list"]',
      base: [
        ["display", "flex"],
        ["flex-direction", "column"],
        ["list-style", "none"],
        ["margin", "0"],
        ["padding", "0"],
        ["margin-inline", "calc(-1 * var(--ui-card-px, 1rem))"],
      ],
    },
    separatedRow: {
      selector: '[data-slot="detail-page-separated-row"]',
      base: [
        ["display", "flex"],
        ["align-items", "baseline"],
        ["justify-content", "space-between"],
        ["gap", token("--ui-space-inline")],
        ["padding-block", token("--ui-space-inline")],
        ["padding-inline", "var(--ui-card-px, 1rem)"],
        ["border-top", `1px solid ${token("--border")}`],
      ],
    },
    stepsBar: {
      selector: '[data-slot="detail-page-steps"]',
      base: [
        ["display", "flex"],
        ["flex-wrap", "wrap"],
        ["align-items", "center"],
        ["gap", token("--ui-space-tight")],
        ["list-style", "none"],
        ["margin", "0"],
        ["padding", "0"],
      ],
    },
    stepFooter: {
      selector: '[data-slot="detail-page-step-footer"]',
      base: [
        ["display", "flex"],
        ["align-items", "center"],
        ["justify-content", "space-between"],
        ["gap", token("--ui-space-inline")],
      ],
    },
  },
  variants: {},
  defaults: {},
  states: [
    {
      selector:
        '[data-slot="detail-page"][data-density="compact"] [data-slot="detail-page-section"]',
      declarations: [["padding-block", token("--ui-space-inline")]],
    },
    {
      selector:
        '[data-slot="detail-page"][data-density="compact"] [data-slot="detail-page-separated-row"]',
      declarations: [["padding-block", token("--ui-space-tight")]],
    },
    {
      selector: '[data-slot="detail-page-separated-row"]:first-child',
      declarations: [["border-top", "none"]],
    },
    {
      selector: '[data-slot="detail-page-full-divider"]',
      declarations: [["margin-inline", "calc(-1 * var(--ui-card-px, 1rem))"]],
    },
    {
      selector: '[data-slot="detail-page-two-column"]',
      container: "detail-page (min-width: 56rem)",
      declarations: [["grid-template-columns", "minmax(0, 1fr) 19rem"]],
    },
    {
      selector: '[data-slot="detail-page-aside"]',
      container: "detail-page (min-width: 56rem)",
      declarations: [
        ["position", "sticky"],
        ["top", token("--ui-space-group")],
      ],
    },
  ],
})

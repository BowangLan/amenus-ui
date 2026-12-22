import { defineRecipe, token } from "#system/recipes/define"

const border = "var(--ui-content-border-width) solid var(--ui-content-border)"
const smallText = [
  ["font-size", token("--ui-text")],
  ["line-height", token("--ui-leading")],
] as const
const xsText = [
  ["font-size", token("--ui-text-xs")],
  ["line-height", token("--ui-text-xs-leading")],
] as const

export const collectionRecipe = defineRecipe({
  slots: {
    view: {
      selector: '[data-slot="collection-view"]',
      base: [
        ["container-type", "inline-size"],
        ["container-name", "collection"],
        ["display", "flex"],
        ["flex-direction", "column"],
        ["width", "100%"],
        ["min-width", "0"],
        ["gap", token("--ui-space-group")],
      ],
    },
    plainHeader: {
      selector: '[data-slot="collection-plain-header"]',
      base: [
        ["display", "flex"],
        ["flex-wrap", "wrap"],
        ["align-items", "flex-start"],
        ["justify-content", "space-between"],
        ["gap", token("--ui-space-group")],
      ],
    },
    plainHeading: {
      selector: '[data-slot="collection-plain-heading"]',
      base: [
        ["display", "grid"],
        ["min-width", "0"],
        ["gap", token("--ui-space-detail")],
      ],
    },
    plainTitle: {
      selector: '[data-slot="collection-plain-title"]',
      base: [
        ["margin", "0"],
        ["font-size", "calc(var(--ui-text) + 0.25rem)"],
        ["line-height", "1.35"],
        ["letter-spacing", "-0.015em"],
        ["font-weight", token("--ui-semibold")],
        ["color", token("--foreground")],
      ],
    },
    plainDescription: {
      selector: '[data-slot="collection-plain-description"]',
      base: [["margin", "0"], ...smallText, ["color", token("--muted-foreground")]],
    },
    headerActions: {
      selector: '[data-slot="collection-header-actions"]',
      base: [
        ["display", "flex"],
        ["flex-wrap", "wrap"],
        ["align-items", "center"],
        ["gap", token("--ui-space-inline")],
      ],
    },
    toolbar: {
      selector: '[data-slot="collection-toolbar"]',
      base: [
        ["display", "flex"],
        ["flex-wrap", "wrap"],
        ["align-items", "center"],
        ["gap", token("--ui-space-inline")],
        ["width", "100%"],
        ["min-width", "0"],
      ],
    },
    narrowing: {
      selector: '[data-slot="collection-narrowing"]',
      base: [
        ["display", "flex"],
        ["flex-wrap", "wrap"],
        ["align-items", "center"],
        ["gap", token("--ui-space-inline")],
        ["flex", "1 1 auto"],
        ["min-width", "0"],
      ],
    },
    views: {
      selector: '[data-slot="collection-views"]',
      base: [
        ["position", "relative"],
        ["display", "flex"],
        ["align-items", "center"],
        ["gap", token("--ui-space-tight")],
        ["flex", "0 1 auto"],
        ["min-width", "0"],
        ["max-width", "100%"],
      ],
    },
    viewsMeasure: {
      selector: '[data-slot="collection-views-measure"]',
      base: [
        ["position", "absolute"],
        ["inset-block-start", "0"],
        ["inset-inline-start", "0"],
        ["visibility", "hidden"],
        ["pointer-events", "none"],
        ["height", "0"],
        ["overflow", "hidden"],
        ["white-space", "nowrap"],
        ["display", "inline-flex"],
        ["align-items", "center"],
        ["gap", token("--ui-space-tight")],
      ],
    },
    viewsMeasureList: {
      selector: '[data-slot="collection-views-measure-list"]',
      base: [
        ["display", "inline-flex"],
        ["align-items", "center"],
        ["gap", token("--ui-space-tight")],
      ],
    },
    viewsMeasureItem: {
      selector: '[data-slot="collection-views-measure-item"]',
      base: [
        ["display", "inline-flex"],
        ["align-items", "center"],
        ["padding-inline", token("--ui-control-px")],
        ...smallText,
        ["white-space", "nowrap"],
      ],
    },
    viewsMeasureMore: {
      selector: '[data-slot="collection-views-measure-more"]',
      base: [
        ["display", "inline-flex"],
        ["align-items", "center"],
        ["padding-inline", token("--ui-control-px")],
        ...smallText,
        ["white-space", "nowrap"],
      ],
    },
    search: {
      selector: '[data-slot="collection-search"]',
      base: [
        ["flex", "1 1 13rem"],
        ["min-width", "11rem"],
        ["max-width", "24rem"],
      ],
    },
    queryChips: {
      selector: '[data-slot="collection-query-chips"]',
      base: [
        ["display", "flex"],
        ["flex-wrap", "wrap"],
        ["align-items", "center"],
        ["gap", token("--ui-space-tight")],
        ["width", "100%"],
      ],
    },
    sort: {
      selector: '[data-slot="collection-sort"]',
      base: [
        ["display", "flex"],
        ["align-items", "center"],
        ["gap", token("--ui-space-tight")],
        ["margin-inline-start", "auto"],
      ],
    },
    selectionBar: {
      selector: '[data-slot="collection-selection-bar"]',
      base: [
        ["display", "flex"],
        ["flex-wrap", "wrap"],
        ["align-items", "center"],
        ["justify-content", "space-between"],
        ["gap", token("--ui-space-inline")],
        ["border-radius", token("--radius")],
        ["border", border],
        ["background-color", token("--selected")],
        ["padding-block", token("--ui-space-inline")],
        ["padding-inline", token("--ui-space-group")],
        ...smallText,
      ],
    },
    selectionActions: {
      selector: '[data-slot="collection-selection-actions"]',
      base: [
        ["display", "flex"],
        ["flex-wrap", "wrap"],
        ["align-items", "center"],
        ["gap", token("--ui-space-tight")],
      ],
    },
    workspace: {
      selector: '[data-slot="collection-workspace"]',
      base: [
        ["display", "grid"],
        ["grid-template-columns", "minmax(0, 1fr)"],
        ["align-items", "start"],
        ["gap", token("--ui-space-group")],
        ["min-width", "0"],
        ["width", "100%"],
      ],
    },
    main: {
      selector: '[data-slot="collection-main"]',
      base: [
        ["min-width", "0"],
        ["width", "100%"],
      ],
    },
    cards: {
      selector: '[data-slot="collection-cards"]',
      base: [
        ["display", "grid"],
        ["grid-template-columns", "repeat(auto-fill, minmax(min(100%, 17.5rem), 1fr))"],
        ["gap", token("--ui-space-group")],
        ["width", "100%"],
        ["min-width", "0"],
      ],
    },
    cardFields: {
      selector: '[data-slot="collection-card-fields"]',
      base: [
        ["display", "grid"],
        ["width", "100%"],
        ["gap", token("--ui-space-detail")],
        ["margin", "0"],
      ],
    },
    cardFieldRow: {
      selector: '[data-slot="collection-card-field-row"]',
      base: [
        ["display", "flex"],
        ["align-items", "baseline"],
        ["justify-content", "space-between"],
        ["gap", token("--ui-space-inline")],
        ...xsText,
      ],
    },
    listRowLeading: {
      selector: '[data-slot="collection-list-leading"]',
      base: [
        ["display", "inline-flex"],
        ["align-items", "center"],
        ["gap", token("--ui-space-inline")],
        ["flex-shrink", "0"],
      ],
    },
    listRowMeta: {
      selector: '[data-slot="collection-list-meta"]',
      base: [
        ["display", "flex"],
        ["flex-wrap", "wrap"],
        ["align-items", "center"],
        ["gap", token("--ui-space-inline")],
        ["margin-inline-start", "auto"],
        ["min-width", "0"],
        ["max-width", "100%"],
        ["font-variant-numeric", "tabular-nums"],
        ...xsText,
        ["color", token("--muted-foreground")],
      ],
    },
    listGroups: {
      selector: '[data-slot="collection-list-groups"]',
      base: [
        ["display", "grid"],
        ["gap", token("--ui-space-group")],
        ["width", "100%"],
      ],
    },
    groupHeader: {
      selector: '[data-slot="collection-group-header"]',
      base: [
        ["display", "flex"],
        ["align-items", "center"],
        ["justify-content", "space-between"],
        ["gap", token("--ui-space-inline")],
        ["padding-inline", token("--ui-space-inline")],
        ["padding-block", token("--ui-space-tight")],
      ],
    },
    expandedPanel: {
      selector: '[data-slot="collection-expanded-panel"]',
      base: [
        ["display", "grid"],
        ["gap", token("--ui-space-group")],
        ["background-color", "color-mix(in oklab, var(--muted) 45%, transparent)"],
        ["padding-block", token("--ui-space-group")],
        ["padding-inline", token("--ui-space-section")],
        ["border-bottom", border],
      ],
    },
    detailPane: {
      selector: '[data-slot="collection-detail-pane"]',
      base: [
        ["display", "grid"],
        ["align-content", "start"],
        ["gap", token("--ui-space-group")],
        ["min-width", "0"],
      ],
    },
    detailHeader: {
      selector: '[data-slot="collection-detail-header"]',
      base: [
        ["display", "flex"],
        ["flex-wrap", "wrap"],
        ["align-items", "center"],
        ["justify-content", "space-between"],
        ["gap", token("--ui-space-inline")],
      ],
    },
    detailFields: {
      selector: '[data-slot="collection-detail-fields"]',
      base: [
        ["display", "grid"],
        ["grid-template-columns", "repeat(auto-fill, minmax(min(100%, 11rem), 1fr))"],
        ["gap", token("--ui-space-group")],
        ["margin", "0"],
      ],
    },
    detailField: {
      selector: '[data-slot="collection-detail-field"]',
      base: [
        ["display", "grid"],
        ["gap", token("--ui-space-tight")],
        ["min-width", "0"],
      ],
    },
    detailTerm: {
      selector: '[data-slot="collection-detail-term"]',
      base: [...xsText, ["color", token("--muted-foreground")]],
    },
    detailValue: {
      selector: '[data-slot="collection-detail-value"]',
      base: [
        ["margin", "0"],
        ...smallText,
        ["font-weight", token("--ui-medium")],
        ["color", token("--foreground")],
        ["overflow-wrap", "anywhere"],
      ],
    },
    detailDescription: {
      selector: '[data-slot="collection-detail-description"]',
      base: [
        ["margin", "0"],
        ...smallText,
        ["color", token("--foreground")],
        ["white-space", "pre-wrap"],
        ["overflow-wrap", "anywhere"],
      ],
    },
    detailActivity: {
      selector: '[data-slot="collection-detail-activity"]',
      base: [
        ["display", "grid"],
        ["gap", token("--ui-space-inline")],
        ["margin", "0"],
        ["padding", "0"],
        ["list-style", "none"],
      ],
    },
    detailActivityItem: {
      selector: '[data-slot="collection-detail-activity-item"]',
      base: [
        ["display", "flex"],
        ["align-items", "baseline"],
        ["justify-content", "space-between"],
        ["gap", token("--ui-space-inline")],
        ...xsText,
      ],
    },
    rowActions: {
      selector: '[data-slot="collection-row-actions"]',
      base: [
        ["display", "inline-flex"],
        ["align-items", "center"],
        ["justify-content", "flex-end"],
        ["gap", token("--ui-space-tight")],
      ],
    },
    cellPerson: {
      selector: '[data-slot="collection-cell-person"]',
      base: [
        ["display", "inline-flex"],
        ["align-items", "center"],
        ["gap", token("--ui-space-inline")],
        ["min-width", "0"],
      ],
    },
    cellProgress: {
      selector: '[data-slot="collection-cell-progress"]',
      base: [["min-width", "7rem"]],
    },
    pagination: {
      selector: '[data-slot="collection-pagination"]',
      base: [
        ["display", "flex"],
        ["flex-wrap", "wrap"],
        ["align-items", "center"],
        ["justify-content", "space-between"],
        ["gap", token("--ui-space-inline")],
        ["width", "100%"],
      ],
    },
    paginationControls: {
      selector: '[data-slot="collection-pagination-controls"]',
      base: [
        ["display", "flex"],
        ["flex-wrap", "wrap"],
        ["align-items", "center"],
        ["gap", token("--ui-space-inline")],
      ],
    },
    endAlign: {
      selector:
        '[data-slot="table-head"][data-collection-align="end"], [data-slot="table-cell"][data-collection-align="end"]',
      base: [["text-align", "end"]],
    },
  },
  variants: {},
  defaults: {},
  states: [
    {
      selector: '[data-slot="collection-workspace"][data-inspector-open="true"]',
      container: "collection (min-width: 56rem)",
      declarations: [["grid-template-columns", "minmax(0, 1fr) minmax(18rem, 23rem)"]],
    },
    {
      selector: '[data-slot="collection-selection-bar"][data-mode="contextual-commands"]',
      declarations: [
        ["position", "sticky"],
        ["bottom", token("--ui-space-inline")],
        ["z-index", "10"],
        ["border-radius", token("--ui-panel-radius")],
        ["background-color", token("--card")],
        ["box-shadow", token("--ui-shadow-md")],
      ],
    },
    {
      selector: '[data-slot="collection-selection-bar"][data-mode="selection-summary"]',
      declarations: [["background-color", "color-mix(in oklab, var(--muted) 50%, transparent)"]],
    },
    {
      selector: '[data-collection-card][data-selected="true"]',
      declarations: [
        ["background-color", token("--selected")],
        ["box-shadow", `0 0 0 1px ${token("--primary")}`],
      ],
    },
    {
      selector: '[data-slot="collection-table-scroll"][data-sticky="true"]',
      declarations: [
        ["max-height", "28rem"],
        ["overflow-y", "auto"],
      ],
    },
    {
      selector: '[data-slot="collection-list-row-expanded"]',
      declarations: [
        ["width", "100%"],
        ["flex-basis", "100%"],
        ["margin-top", token("--ui-space-tight")],
      ],
    },
    {
      selector: '[data-slot="collection-row-code"]',
      declarations: [
        ...xsText,
        ["color", token("--muted-foreground")],
        ["font-variant-numeric", "tabular-nums"],
        ["flex-shrink", "0"],
      ],
    },
    {
      selector: "[data-collection-title]",
      declarations: [
        ["min-width", "0"],
        ["flex", "0 1 auto"],
        ["max-width", "100%"],
        ["overflow", "hidden"],
        ["text-overflow", "ellipsis"],
        ["white-space", "nowrap"],
        ["text-align", "start"],
      ],
    },
    {
      selector: '[data-slot="collection-view"] [data-slot="item"]',
      declarations: [["min-width", "0"]],
    },
    {
      selector: '[data-slot="collection-view"] [data-slot="item-title"]',
      declarations: [
        ["max-width", "100%"],
        ["min-width", "0"],
      ],
    },
    {
      selector:
        '[data-slot="collection-view"] [data-slot="item-title"] > [data-slot="status-badge"]',
      declarations: [["flex-shrink", "0"]],
    },
    {
      selector: '[data-collection-card] > [data-slot="card-content"]',
      declarations: [
        ["display", "grid"],
        ["justify-items", "start"],
        ["gap", token("--ui-space-inline")],
      ],
    },
    {
      selector: '[data-slot="collection-list-meta"]',
      container: "collection (max-width: 38rem)",
      declarations: [
        ["flex-basis", "100%"],
        ["margin-inline-start", "0"],
      ],
    },
  ],
})

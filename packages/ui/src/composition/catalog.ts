import type { PatternKnowledge } from "#composition/knowledge"

export const APPROVED_PATTERN_MODULES = new Set<string>([
  "@amenus/ui/patterns/collection",
  "@amenus/ui/patterns/row-actions",
])

export type ChildSlotConstraint = {
  min?: number
  max?: number
}

export type DecisionSiteSpec = {
  problem: string
  prop: string
  map: Readonly<Record<string, string>>
}

export type ModeBindingConstraint = {
  required?: readonly string[]
  forbidden?: readonly string[]
}

export type CatalogComponentSpec = {
  name: string
  module: string
  root?: boolean
  allowedProps: readonly string[]
  requiredProps?: readonly string[]
  literalProps?: readonly string[]
  literalEnums?: Readonly<Record<string, readonly string[]>>
  booleanProps?: readonly string[]
  decisionSite?: DecisionSiteSpec
  modeBindings?: Readonly<Record<string, ModeBindingConstraint>>
  allowedChildren: Readonly<Record<string, ChildSlotConstraint>>
}

export const COMPOSITION_CATALOG: Readonly<Record<string, CatalogComponentSpec>> = {
  CollectionView: {
    name: "CollectionView",
    module: "@amenus/ui/patterns/collection",
    root: true,
    allowedProps: ["surface", "ariaLabel"],
    literalEnums: {
      surface: ["card", "plain"],
    },
    allowedChildren: {
      CollectionHeader: { max: 1 },
      CollectionToolbar: { max: 1 },
      CollectionSelection: { max: 1 },
      CollectionSort: { max: 1 },
      CollectionPresentation: { min: 1, max: 1 },
      CollectionDetail: { max: 1 },
      CollectionPagination: { max: 1 },
    },
  },
  CollectionHeader: {
    name: "CollectionHeader",
    module: "@amenus/ui/patterns/collection",
    allowedProps: ["title", "description", "badge", "primaryAction", "secondaryActions"],
    requiredProps: ["title"],
    allowedChildren: {},
  },
  CollectionToolbar: {
    name: "CollectionToolbar",
    module: "@amenus/ui/patterns/collection",
    allowedProps: [],
    allowedChildren: {
      CollectionNarrowing: { max: 1 },
      CollectionSort: { max: 1 },
    },
  },
  CollectionNarrowing: {
    name: "CollectionNarrowing",
    module: "@amenus/ui/patterns/collection",
    allowedProps: ["decisionId", "mode", "search", "filters", "views"],
    requiredProps: ["decisionId", "mode"],
    literalProps: ["decisionId", "mode"],
    decisionSite: {
      problem: "collection.narrowing",
      prop: "mode",
      map: {
        "visible-controls": "collection.narrowing.visible-controls",
        "filter-menu": "collection.narrowing.filter-menu",
        "structured-query": "collection.narrowing.structured-query",
        "search-only": "collection.narrowing.search-only",
        none: "collection.narrowing.none",
      },
    },
    modeBindings: {
      "visible-controls": { required: ["filters"] },
      "filter-menu": { required: ["filters"] },
      "structured-query": { required: ["search"] },
      "search-only": { required: ["search"], forbidden: ["filters"] },
      none: { forbidden: ["search", "filters"] },
    },
    allowedChildren: {},
  },
  CollectionSort: {
    name: "CollectionSort",
    module: "@amenus/ui/patterns/collection",
    allowedProps: ["decisionId", "placement", "sort"],
    requiredProps: ["decisionId", "placement"],
    literalProps: ["decisionId", "placement"],
    decisionSite: {
      problem: "collection.sorting",
      prop: "placement",
      map: {
        "column-header": "collection.sorting.column-header",
        "separate-control": "collection.sorting.separate-control",
        none: "collection.sorting.none",
      },
    },
    modeBindings: {
      "column-header": { required: ["sort"] },
      "separate-control": { required: ["sort"] },
      none: { forbidden: ["sort"] },
    },
    allowedChildren: {},
  },
  CollectionSelection: {
    name: "CollectionSelection",
    module: "@amenus/ui/patterns/collection",
    allowedProps: ["decisionId", "mode", "selection", "commands", "rowActionBehavior"],
    requiredProps: ["decisionId", "mode"],
    literalProps: ["decisionId", "mode", "rowActionBehavior"],
    literalEnums: {
      rowActionBehavior: ["disable", "hide", "keep"],
    },
    decisionSite: {
      problem: "collection.multi-selection",
      prop: "mode",
      map: {
        "selection-toolbar": "collection.multi-selection.selection-toolbar",
        "contextual-commands": "collection.multi-selection.contextual-commands",
        "selection-summary": "collection.multi-selection.selection-summary",
        none: "collection.multi-selection.none",
      },
    },
    modeBindings: {
      "selection-toolbar": { required: ["selection", "commands"] },
      "contextual-commands": { required: ["selection", "commands"] },
      "selection-summary": { required: ["selection"], forbidden: ["commands"] },
      none: { forbidden: ["commands"] },
    },
    allowedChildren: {},
  },
  CollectionPresentation: {
    name: "CollectionPresentation",
    module: "@amenus/ui/patterns/collection",
    allowedProps: [
      "decisionId",
      "layout",
      "density",
      "grouping",
      "stickyHeader",
      "items",
      "fields",
      "groups",
      "empty",
    ],
    requiredProps: ["decisionId", "layout", "items", "fields"],
    literalProps: ["decisionId", "layout", "density", "grouping"],
    literalEnums: {
      density: ["default", "compact"],
      grouping: ["none", "collapsible"],
    },
    booleanProps: ["stickyHeader"],
    decisionSite: {
      problem: "collection.presentation",
      prop: "layout",
      map: {
        table: "collection.presentation.table",
        list: "collection.presentation.list",
        cards: "collection.presentation.cards",
      },
    },
    allowedChildren: {
      RowActions: { max: 1 },
      CollectionEmpty: { max: 1 },
      CollectionField: { max: 20 },
    },
  },
  CollectionField: {
    name: "CollectionField",
    module: "@amenus/ui/patterns/collection",
    allowedProps: ["field", "label", "align"],
    requiredProps: ["field"],
    literalProps: ["field", "label", "align"],
    literalEnums: {
      align: ["start", "end"],
    },
    allowedChildren: {},
  },
  CollectionEmpty: {
    name: "CollectionEmpty",
    module: "@amenus/ui/patterns/collection",
    allowedProps: ["title", "description", "filteredTitle", "filteredDescription", "action"],
    requiredProps: ["title"],
    allowedChildren: {},
  },
  RowActions: {
    name: "RowActions",
    module: "@amenus/ui/patterns/collection",
    allowedProps: ["decisionId", "access", "commands"],
    requiredProps: ["decisionId", "access"],
    literalProps: ["decisionId", "access"],
    decisionSite: {
      problem: "item.secondary-actions",
      prop: "access",
      map: {
        "visible-menu": "item.secondary-actions.visible-menu-only",
        "button-and-context": "item.secondary-actions.visible-menu",
        "context-only": "item.secondary-actions.context-menu",
        "direct-action": "item.secondary-actions.direct-action",
        "reveal-on-hover": "item.secondary-actions.reveal-on-hover",
        none: "item.secondary-actions.none",
      },
    },
    modeBindings: {
      "visible-menu": { required: ["commands"] },
      "button-and-context": { required: ["commands"] },
      "context-only": { required: ["commands"] },
      "direct-action": { required: ["commands"] },
      "reveal-on-hover": { required: ["commands"] },
      none: { forbidden: ["commands"] },
    },
    allowedChildren: {},
  },
  CollectionDetail: {
    name: "CollectionDetail",
    module: "@amenus/ui/patterns/collection",
    allowedProps: ["decisionId", "presentation", "detail"],
    requiredProps: ["decisionId", "presentation"],
    literalProps: ["decisionId", "presentation"],
    decisionSite: {
      problem: "collection.detail-opening",
      prop: "presentation",
      map: {
        "expanded-row": "collection.detail-opening.expanded-row",
        "adjacent-inspector": "collection.detail-opening.adjacent-inspector",
        "detail-view": "collection.detail-opening.detail-view",
        sheet: "collection.detail-opening.sheet",
        none: "collection.detail-opening.none",
      },
    },
    modeBindings: {
      "expanded-row": { required: ["detail"] },
      "adjacent-inspector": { required: ["detail"] },
      "detail-view": { required: ["detail"] },
      sheet: { required: ["detail"] },
      none: { forbidden: ["detail"] },
    },
    allowedChildren: {},
  },
  CollectionPagination: {
    name: "CollectionPagination",
    module: "@amenus/ui/patterns/collection",
    allowedProps: ["decisionId", "mode", "pagination"],
    requiredProps: ["decisionId", "mode"],
    literalProps: ["decisionId", "mode"],
    decisionSite: {
      problem: "collection.result-navigation",
      prop: "mode",
      map: {
        "page-controls": "collection.result-navigation.page-controls",
        "load-more": "collection.result-navigation.load-more",
        "show-all": "collection.result-navigation.show-all",
      },
    },
    modeBindings: {
      "page-controls": { required: ["pagination"] },
      "load-more": { required: ["pagination"] },
      "show-all": {},
    },
    allowedChildren: {},
  },
  CollectionRow: {
    name: "CollectionRow",
    module: "@amenus/ui/patterns/collection",
    root: true,
    allowedProps: ["item", "interactive"],
    requiredProps: ["item"],
    booleanProps: ["interactive"],
    allowedChildren: {
      RowTitle: { min: 1, max: 1 },
      RowMeta: { max: 6 },
      RowActions: { max: 1 },
    },
  },
  RowTitle: {
    name: "RowTitle",
    module: "@amenus/ui/patterns/collection",
    allowedProps: ["text", "description", "onOpen"],
    requiredProps: ["text"],
    allowedChildren: {},
  },
  RowMeta: {
    name: "RowMeta",
    module: "@amenus/ui/patterns/collection",
    allowedProps: ["label", "value"],
    requiredProps: ["value"],
    allowedChildren: {},
  },
}

export function verifyCatalogAgainstKnowledge(knowledge: PatternKnowledge): string[] {
  const errors: string[] = []
  for (const spec of Object.values(COMPOSITION_CATALOG)) {
    if (!spec.decisionSite) continue
    const { problem, map } = spec.decisionSite
    if (!knowledge.problems.has(problem)) {
      errors.push(`Catalog component "${spec.name}" references unknown problem "${problem}"`)
    }
    for (const [option, patternId] of Object.entries(map)) {
      const indexed = knowledge.patterns.get(patternId)
      if (!indexed) {
        errors.push(
          `Catalog component "${spec.name}" option "${option}" maps to undocumented pattern "${patternId}"`,
        )
      } else if (indexed.problemId !== problem) {
        errors.push(
          `Catalog component "${spec.name}" option "${option}" maps to "${patternId}" (belongs to "${indexed.problemId}", expected "${problem}")`,
        )
      }
    }
  }
  return errors
}

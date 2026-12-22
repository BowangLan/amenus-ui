import type { ContextFieldName } from "#composition/context"
import type { PatternKnowledge } from "#composition/knowledge"

export const APPROVED_PATTERN_MODULES = new Set<string>([
  "@amenus/ui/patterns/collection",
  "@amenus/ui/patterns/detail-page",
  "@amenus/ui/patterns/row-actions",
  "@amenus/ui/patterns/tree",
])

export type ChildSlotConstraint = {
  min?: number
  max?: number
}

export type EligibilityRule = {
  options: readonly string[]
  contextField: ContextFieldName
  forbiddenValues?: readonly string[]
  requiredValues?: readonly string[]
  reason: string
}

export type DecisionSiteSpec = {
  problem: string
  prop: string
  default: string
  defaultByParent?: Readonly<Record<string, string>>
  requires?: Readonly<Record<string, readonly string[]>>
  options: readonly string[]
  eligibility?: readonly EligibilityRule[]
}

export type ChildDecisionSiteSpec = DecisionSiteSpec & {
  parent: string
  decisionIdProp: string
  modeBindings?: Readonly<Record<string, ModeBindingConstraint>>
}

export function patternIdFor(problem: string, option: string): string {
  return `${problem}.${option}`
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
  contextBackedProps?: Readonly<
    Record<string, { contextField: ContextFieldName; fallback: string }>
  >
  decisionSite?: DecisionSiteSpec
  childDecisionSites?: readonly ChildDecisionSiteSpec[]
  modeBindings?: Readonly<Record<string, ModeBindingConstraint>>
  requiresParentPattern?: readonly string[]
  requiredChildrenByOption?: Readonly<Record<string, readonly string[]>>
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
    requiredProps: ["mode"],
    literalProps: ["decisionId", "mode"],
    decisionSite: {
      problem: "collection.narrowing",
      prop: "mode",
      default: "visible-controls",
      options: ["visible-controls", "filter-menu", "structured-query", "search-only", "none"],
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
    requiredProps: ["placement"],
    literalProps: ["decisionId", "placement"],
    decisionSite: {
      problem: "collection.sorting",
      prop: "placement",
      default: "column-header",
      defaultByParent: {
        "collection.presentation.table": "column-header",
        "collection.presentation.list": "separate-control",
        "collection.presentation.cards": "separate-control",
      },
      requires: {
        "column-header": ["collection.presentation.table"],
      },
      options: ["column-header", "separate-control", "none"],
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
    requiredProps: ["mode"],
    literalProps: ["decisionId", "mode", "rowActionBehavior"],
    literalEnums: {
      rowActionBehavior: ["disable", "hide", "keep"],
    },
    decisionSite: {
      problem: "collection.multi-selection",
      prop: "mode",
      default: "none",
      options: ["selection-toolbar", "contextual-commands", "selection-summary", "none"],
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
      "headerBehavior",
      "headerDecisionId",
      "grouping",
      "groupingDecisionId",
      "items",
      "fields",
      "groups",
      "empty",
    ],
    requiredProps: ["layout", "items", "fields"],
    literalProps: [
      "decisionId",
      "layout",
      "density",
      "headerBehavior",
      "headerDecisionId",
      "grouping",
      "groupingDecisionId",
    ],
    literalEnums: {
      density: ["default", "compact"],
      headerBehavior: ["scrolling", "sticky"],
      grouping: ["none", "collapsible"],
    },
    contextBackedProps: {
      density: { contextField: "density", fallback: "default" },
    },
    decisionSite: {
      problem: "collection.presentation",
      prop: "layout",
      default: "table",
      options: ["table", "list", "cards"],
      eligibility: [
        {
          options: ["table", "list", "cards"],
          contextField: "dataShape",
          forbiddenValues: ["hierarchical"],
          reason:
            'Flat collection presentations cannot be used when context field "dataShape" is "hierarchical"; use TreeView (hierarchy.tree) instead.',
        },
      ],
    },
    childDecisionSites: [
      {
        problem: "table.header-behavior",
        parent: "collection.presentation.table",
        prop: "headerBehavior",
        decisionIdProp: "headerDecisionId",
        default: "scrolling",
        options: ["scrolling", "sticky"],
      },
      {
        problem: "list.grouping",
        parent: "collection.presentation.list",
        prop: "grouping",
        decisionIdProp: "groupingDecisionId",
        default: "none",
        options: ["none", "collapsible"],
        modeBindings: {
          collapsible: { required: ["groups"] },
          none: { forbidden: ["groups"] },
        },
      },
    ],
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
    requiredProps: ["access"],
    literalProps: ["decisionId", "access"],
    decisionSite: {
      problem: "item.secondary-actions",
      prop: "access",
      default: "visible-menu",
      options: [
        "visible-menu",
        "button-and-context",
        "context-only",
        "direct-action",
        "reveal-on-hover",
        "none",
      ],
      eligibility: [
        {
          options: ["context-only", "reveal-on-hover"],
          contextField: "inputs",
          forbiddenValues: ["touch"],
          reason:
            'Row action modes without a persistent visible touch path cannot be used when context field "inputs" includes "touch".',
        },
        {
          options: ["context-only"],
          contextField: "conventions",
          requiredValues: ["context-menu"],
          reason: 'Context-only row actions require "context-menu" in context field "conventions".',
        },
      ],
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
    requiredProps: ["presentation"],
    literalProps: ["decisionId", "presentation"],
    decisionSite: {
      problem: "collection.detail-opening",
      prop: "presentation",
      default: "sheet",
      requires: {
        "expanded-row": ["collection.presentation.table", "collection.presentation.list"],
      },
      options: ["expanded-row", "adjacent-inspector", "detail-view", "sheet", "none"],
    },
    modeBindings: {
      "expanded-row": { required: ["detail"] },
      "adjacent-inspector": { required: ["detail"] },
      "detail-view": { required: ["detail"] },
      sheet: { required: ["detail"] },
      none: { forbidden: ["detail"] },
    },
    allowedChildren: {
      DetailPage: { max: 1 },
    },
  },
  CollectionPagination: {
    name: "CollectionPagination",
    module: "@amenus/ui/patterns/collection",
    allowedProps: ["decisionId", "mode", "pagination"],
    requiredProps: ["mode"],
    literalProps: ["decisionId", "mode"],
    decisionSite: {
      problem: "collection.result-navigation",
      prop: "mode",
      default: "page-controls",
      options: ["page-controls", "load-more", "show-all"],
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
  DetailPage: {
    name: "DetailPage",
    module: "@amenus/ui/patterns/detail-page",
    root: true,
    requiresParentPattern: ["collection.detail-opening.detail-view"],
    allowedProps: [
      "decisionId",
      "layout",
      "density",
      "sectionSeparation",
      "separationDecisionId",
      "item",
      "backAction",
      "actions",
      "ariaLabel",
    ],
    requiredProps: ["layout"],
    literalProps: [
      "decisionId",
      "layout",
      "density",
      "sectionSeparation",
      "separationDecisionId",
      "ariaLabel",
    ],
    literalEnums: {
      density: ["default", "compact"],
      sectionSeparation: ["dividers", "cards"],
    },
    contextBackedProps: {
      density: { contextField: "density", fallback: "default" },
    },
    decisionSite: {
      problem: "page.detail",
      prop: "layout",
      default: "basic",
      options: ["basic", "two-column", "tabbed", "stepped"],
    },
    childDecisionSites: [
      {
        problem: "detail.section-separation",
        parent: "page.detail.basic",
        prop: "sectionSeparation",
        decisionIdProp: "separationDecisionId",
        default: "dividers",
        options: ["dividers", "cards"],
      },
    ],
    requiredChildrenByOption: {
      tabbed: ["DetailTabs"],
      stepped: ["DetailSteps"],
    },
    allowedChildren: {
      DetailHeader: { max: 1 },
      DetailProperties: { max: 1 },
      DetailSection: { max: 12 },
      DetailAside: { max: 1 },
      DetailTabs: { max: 1 },
      DetailSteps: { max: 1 },
    },
  },
  DetailHeader: {
    name: "DetailHeader",
    module: "@amenus/ui/patterns/detail-page",
    allowedProps: ["title", "subtitle", "backLabel"],
    allowedChildren: {},
  },
  DetailProperties: {
    name: "DetailProperties",
    module: "@amenus/ui/patterns/detail-page",
    allowedProps: ["title", "properties"],
    allowedChildren: {},
  },
  DetailSection: {
    name: "DetailSection",
    module: "@amenus/ui/patterns/detail-page",
    allowedProps: ["title", "description", "properties", "activity", "items"],
    requiredProps: ["title"],
    allowedChildren: {},
  },
  DetailAside: {
    name: "DetailAside",
    module: "@amenus/ui/patterns/detail-page",
    requiresParentPattern: ["page.detail.two-column"],
    allowedProps: ["title", "properties", "description"],
    allowedChildren: {},
  },
  DetailTabs: {
    name: "DetailTabs",
    module: "@amenus/ui/patterns/detail-page",
    requiresParentPattern: ["page.detail.tabbed"],
    allowedProps: ["tabs"],
    requiredProps: ["tabs"],
    allowedChildren: {},
  },
  DetailSteps: {
    name: "DetailSteps",
    module: "@amenus/ui/patterns/detail-page",
    requiresParentPattern: ["page.detail.stepped"],
    allowedProps: ["steps"],
    requiredProps: ["steps"],
    allowedChildren: {},
  },
  TreeView: {
    name: "TreeView",
    module: "@amenus/ui/patterns/tree",
    root: true,
    allowedProps: [
      "decisionId",
      "variant",
      "surface",
      "density",
      "ariaLabel",
      "nodes",
      "expandedIds",
      "onToggleExpand",
      "activeId",
      "onSelectNode",
      "search",
      "fields",
      "selection",
    ],
    requiredProps: ["variant", "nodes", "expandedIds", "onToggleExpand"],
    literalProps: ["decisionId", "variant", "surface", "density", "ariaLabel"],
    literalEnums: {
      surface: ["card", "plain"],
      density: ["default", "compact"],
    },
    contextBackedProps: {
      density: { contextField: "density", fallback: "default" },
    },
    decisionSite: {
      problem: "hierarchy.tree",
      prop: "variant",
      default: "outline",
      options: ["outline", "tree-table", "checkable"],
      eligibility: [
        {
          options: ["outline", "tree-table", "checkable"],
          contextField: "dataShape",
          forbiddenValues: ["flat"],
          reason:
            'TreeView (hierarchy.tree) requires hierarchical bindings and cannot be used when context field "dataShape" is "flat"; use CollectionPresentation instead.',
        },
      ],
    },
    modeBindings: {
      outline: { forbidden: ["fields", "selection"] },
      "tree-table": { required: ["fields"], forbidden: ["selection"] },
      checkable: { required: ["selection"], forbidden: ["fields"] },
    },
    allowedChildren: {
      TreeHeader: { max: 1 },
      TreeToolbar: { max: 1 },
      RowActions: { max: 1 },
    },
  },
  TreeHeader: {
    name: "TreeHeader",
    module: "@amenus/ui/patterns/tree",
    allowedProps: ["title", "description", "badge", "primaryAction"],
    requiredProps: ["title"],
    allowedChildren: {},
  },
  TreeToolbar: {
    name: "TreeToolbar",
    module: "@amenus/ui/patterns/tree",
    allowedProps: ["search", "onExpandAll", "onCollapseAll"],
    allowedChildren: {},
  },
}

export function verifyCatalogAgainstKnowledge(knowledge: PatternKnowledge): string[] {
  const errors: string[] = []
  const validateSite = (componentName: string, site: DecisionSiteSpec, parent?: string) => {
    const { problem, options } = site
    if (!knowledge.problems.has(problem)) {
      errors.push(`Catalog component "${componentName}" references unknown problem "${problem}"`)
    }
    if (parent && !knowledge.patterns.has(parent)) {
      errors.push(
        `Catalog component "${componentName}" child problem "${problem}" references unknown parent pattern "${parent}"`,
      )
    }
    if (!options.includes(site.default)) {
      errors.push(`Catalog component "${componentName}" declares unknown default "${site.default}"`)
    }
    for (const [parentPattern, parentDefault] of Object.entries(site.defaultByParent ?? {})) {
      if (!knowledge.patterns.has(parentPattern)) {
        errors.push(
          `Catalog component "${componentName}" defaultByParent references unknown pattern "${parentPattern}"`,
        )
      }
      if (!options.includes(parentDefault)) {
        errors.push(
          `Catalog component "${componentName}" defaultByParent["${parentPattern}"] declares unknown option "${parentDefault}"`,
        )
      }
    }
    for (const [opt, requiredPatterns] of Object.entries(site.requires ?? {})) {
      if (!options.includes(opt)) {
        errors.push(
          `Catalog component "${componentName}" requires references unknown option "${opt}"`,
        )
      }
      for (const reqPattern of requiredPatterns) {
        if (!knowledge.patterns.has(reqPattern)) {
          errors.push(
            `Catalog component "${componentName}" requires["${opt}"] references unknown pattern "${reqPattern}"`,
          )
        }
      }
    }
    for (const option of options) {
      const patternId = patternIdFor(problem, option)
      const indexed = knowledge.patterns.get(patternId)
      if (!indexed) {
        errors.push(
          `Catalog component "${componentName}" option "${option}" maps to undocumented pattern "${patternId}"`,
        )
      } else if (indexed.problemId !== problem) {
        errors.push(
          `Catalog component "${componentName}" option "${option}" maps to "${patternId}" (belongs to "${indexed.problemId}", expected "${problem}")`,
        )
      }
    }
  }

  for (const spec of Object.values(COMPOSITION_CATALOG)) {
    if (spec.decisionSite) {
      validateSite(spec.name, spec.decisionSite)
    }
    for (const childSite of spec.childDecisionSites ?? []) {
      validateSite(spec.name, childSite, childSite.parent)
    }
    for (const reqParent of spec.requiresParentPattern ?? []) {
      if (!knowledge.patterns.has(reqParent)) {
        errors.push(
          `Catalog component "${spec.name}" requiresParentPattern references unknown pattern "${reqParent}"`,
        )
      }
    }
    for (const [opt, reqChildren] of Object.entries(spec.requiredChildrenByOption ?? {})) {
      if (spec.decisionSite && !spec.decisionSite.options.includes(opt)) {
        errors.push(
          `Catalog component "${spec.name}" requiredChildrenByOption references unknown option "${opt}"`,
        )
      }
      for (const childName of reqChildren) {
        if (!Object.hasOwn(spec.allowedChildren, childName)) {
          errors.push(
            `Catalog component "${spec.name}" requiredChildrenByOption["${opt}"] references non-child "${childName}"`,
          )
        }
      }
    }
  }
  return errors
}

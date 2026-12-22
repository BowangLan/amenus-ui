export {
  APPROVED_PATTERN_MODULES,
  COMPOSITION_CATALOG,
  patternIdFor,
  verifyCatalogAgainstKnowledge,
  type CatalogComponentSpec,
  type ChildSlotConstraint,
  type DecisionSiteSpec,
  type ModeBindingConstraint,
} from "#composition/catalog"
export {
  checkCompositionPair,
  decisionsPathForUi,
  discoverCompositionFiles,
  formatDiagnostics,
  type CheckPairOptions,
  type CheckPairResult,
  type CompositionDiagnostic,
  type DecisionRecord,
} from "#composition/checker"
export {
  hasKnownReference,
  indexPatternKnowledge,
  type IndexedPattern,
  type IndexedPrinciple,
  type IndexedProblem,
  type PatternKnowledge,
} from "#composition/knowledge"

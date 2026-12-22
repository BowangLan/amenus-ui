export {
  APPROVED_PATTERN_MODULES,
  COMPOSITION_CATALOG,
  patternIdFor,
  verifyCatalogAgainstKnowledge,
  type CatalogComponentSpec,
  type ChildSlotConstraint,
  type DecisionSiteSpec,
  type EligibilityRule,
  type ModeBindingConstraint,
} from "#composition/catalog"
export {
  CONTEXT_CONTAINER_ROLES,
  CONTEXT_CONVENTIONS,
  CONTEXT_INPUTS,
  contextPathForUi,
  discoverContextPath,
  loadCompositionContext,
  type CompositionContext,
  type ContextContainerRole,
  type ContextConvention,
  type ContextDiagnostic,
  type ContextFieldName,
  type ContextInput,
  type ResolvedContextResult,
} from "#composition/context"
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

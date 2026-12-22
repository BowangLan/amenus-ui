import { existsSync, readFileSync } from "node:fs"
import { dirname, join, relative } from "node:path"
import ts from "typescript"
import {
  APPROVED_PATTERN_MODULES,
  COMPOSITION_CATALOG,
  patternIdFor,
  type CatalogComponentSpec,
} from "#composition/catalog"
import { loadCompositionContext, type CompositionContext } from "#composition/context"
import {
  hasKnownReference,
  indexPatternKnowledge,
  type PatternKnowledge,
} from "#composition/knowledge"

export type CompositionDiagnostic = {
  file: string
  line?: number
  column?: number
  component?: string
  decisionId?: string
  code: string
  message: string
}

export type DecisionRecord = {
  id: string
  problem: string
  parent?: string
  context: string[]
  references: string[]
  reason: string
  alternative?: string
  gap?: string
}

export type CompositionGap = {
  file: string
  decisionId: string
  problem: string
  description: string
}

type PropValue =
  | { kind: "string"; value: string; node: ts.Node }
  | { kind: "number"; value: number; node: ts.Node }
  | { kind: "boolean"; value: boolean; node: ts.Node }
  | { kind: "binding"; path: string; node: ts.Node }

type ParsedElement = {
  canonicalName: string
  spec: CatalogComponentSpec
  node: ts.JsxOpeningLikeElement
  props: Map<string, PropValue>
  children: ParsedElement[]
}

export type CheckPairOptions = {
  uiPath: string
  decisionsPath?: string
  contextPath?: string | null
  uiSource?: string
  decisionsSource?: string
  contextSource?: string
  knowledge?: PatternKnowledge
  rootDir?: string
}

export type CheckPairResult = {
  ok: boolean
  uiPath: string
  decisionsPath: string
  resolvedContext: CompositionContext
  diagnostics: CompositionDiagnostic[]
  gaps: CompositionGap[]
  decisionCount: number
}

const ALLOWED_DECISION_KEYS = new Set([
  "id",
  "problem",
  "parent",
  "context",
  "references",
  "reason",
  "alternative",
  "gap",
])

const FORBIDDEN_PROPS = new Set(["className", "style", "dangerouslySetInnerHTML", "render"])

export function decisionsPathForUi(uiPath: string): string {
  if (uiPath.endsWith(".ui.tsx")) {
    return uiPath.slice(0, -".ui.tsx".length) + ".decisions.json"
  }
  return uiPath.replace(/\.tsx$/, "") + ".decisions.json"
}

function posOf(sf: ts.SourceFile, node: ts.Node): { line: number; column: number } {
  const { line, character } = sf.getLineAndCharacterOfPosition(node.getStart(sf))
  return { line: line + 1, column: character + 1 }
}

function isBindingsPath(expr: ts.Expression, bindingsIdent: string): string | null {
  if (ts.isIdentifier(expr)) {
    return expr.text === bindingsIdent ? bindingsIdent : null
  }
  if (ts.isPropertyAccessExpression(expr)) {
    const base = isBindingsPath(expr.expression, bindingsIdent)
    return base ? `${base}.${expr.name.text}` : null
  }
  return null
}

function extractBindingsParamName(
  fn: ts.FunctionDeclaration | ts.ArrowFunction | ts.FunctionExpression,
): string | null {
  if (fn.parameters.length !== 1) return null
  const param = fn.parameters[0]!
  if (!ts.isObjectBindingPattern(param.name)) return null
  if (param.name.elements.length !== 1) return null
  const el = param.name.elements[0]!
  if (el.dotDotDotToken) return null
  const propName = el.propertyName
    ? ts.isIdentifier(el.propertyName)
      ? el.propertyName.text
      : null
    : ts.isIdentifier(el.name)
      ? el.name.text
      : null
  if (propName !== "bindings") return null
  return ts.isIdentifier(el.name) ? el.name.text : null
}

function unwrapParens(expr: ts.Expression): ts.Expression {
  let current = expr
  while (ts.isParenthesizedExpression(current)) {
    current = current.expression
  }
  return current
}

function extractReturnedJsx(
  fn: ts.FunctionDeclaration | ts.ArrowFunction | ts.FunctionExpression,
): { jsx?: ts.JsxElement | ts.JsxSelfClosingElement; error?: { node: ts.Node; message: string } } {
  if (!fn.body) {
    return { error: { node: fn, message: "Composition function must have a body." } }
  }
  if (ts.isBlock(fn.body)) {
    if (fn.body.statements.length !== 1) {
      return {
        error: {
          node: fn.body,
          message:
            "Composition function must contain a single return statement with one constrained JSX root (no hooks, local variables, or helpers).",
        },
      }
    }
    const stmt = fn.body.statements[0]!
    if (!ts.isReturnStatement(stmt) || !stmt.expression) {
      return {
        error: {
          node: stmt,
          message: "Composition function must return a single constrained JSX element.",
        },
      }
    }
    const expr = unwrapParens(stmt.expression)
    if (ts.isJsxElement(expr) || ts.isJsxSelfClosingElement(expr)) {
      return { jsx: expr }
    }
    return {
      error: {
        node: expr,
        message:
          "Composition return value must be a single constrained JSX element (no fragments, ternaries, or expressions).",
      },
    }
  }
  const expr = unwrapParens(fn.body)
  if (ts.isJsxElement(expr) || ts.isJsxSelfClosingElement(expr)) {
    return { jsx: expr }
  }
  return {
    error: {
      node: expr,
      message: "Composition arrow function must return a single constrained JSX element.",
    },
  }
}

function parseDecisionsFile(
  fileLabel: string,
  source: string,
  knowledge: PatternKnowledge,
  diagnostics: CompositionDiagnostic[],
): Map<string, DecisionRecord> {
  const records = new Map<string, DecisionRecord>()
  let parsed: unknown
  try {
    parsed = JSON.parse(source)
  } catch (err) {
    diagnostics.push({
      file: fileLabel,
      code: "decisions/invalid-json",
      message: `Failed to parse decisions JSON: ${err instanceof Error ? err.message : String(err)}`,
    })
    return records
  }

  if (!Array.isArray(parsed)) {
    diagnostics.push({
      file: fileLabel,
      code: "decisions/not-array",
      message: "Decisions file must be a JSON array of decision objects.",
    })
    return records
  }

  parsed.forEach((entry, index) => {
    if (!entry || typeof entry !== "object" || Array.isArray(entry)) {
      diagnostics.push({
        file: fileLabel,
        code: "decisions/invalid-entry",
        message: `Decision entry at index ${index} must be a JSON object.`,
      })
      return
    }
    const obj = entry as Record<string, unknown>

    for (const key of Object.keys(obj)) {
      if (!ALLOWED_DECISION_KEYS.has(key)) {
        diagnostics.push({
          file: fileLabel,
          decisionId: typeof obj.id === "string" ? obj.id : undefined,
          code: "decisions/unknown-field",
          message: `Decision entry at index ${index} has unrecognized field "${key}".`,
        })
      }
    }

    const id = typeof obj.id === "string" ? obj.id.trim() : ""
    if (!id) {
      diagnostics.push({
        file: fileLabel,
        code: "decisions/missing-id",
        message: `Decision entry at index ${index} must provide a non-empty string "id".`,
      })
      return
    }
    if (records.has(id)) {
      diagnostics.push({
        file: fileLabel,
        decisionId: id,
        code: "decisions/duplicate-id",
        message: `Duplicate decision id "${id}".`,
      })
      return
    }

    const problem = typeof obj.problem === "string" ? obj.problem.trim() : ""
    if (!problem) {
      diagnostics.push({
        file: fileLabel,
        decisionId: id,
        code: "decisions/missing-problem",
        message: `Decision "${id}" must provide a non-empty string "problem".`,
      })
    } else if (!knowledge.problems.has(problem)) {
      diagnostics.push({
        file: fileLabel,
        decisionId: id,
        code: "decisions/unknown-problem",
        message: `Decision "${id}" references unknown problem "${problem}".`,
      })
    }

    const context: string[] = []
    if (
      !Array.isArray(obj.context) ||
      obj.context.length === 0 ||
      obj.context.some((item) => typeof item !== "string" || !item.trim())
    ) {
      diagnostics.push({
        file: fileLabel,
        decisionId: id,
        code: "decisions/invalid-context",
        message: `Decision "${id}" must provide a non-empty "context" array of non-empty strings.`,
      })
    } else {
      context.push(...(obj.context as string[]))
    }

    const references: string[] = []
    if (
      !Array.isArray(obj.references) ||
      obj.references.length === 0 ||
      obj.references.some((item) => typeof item !== "string" || !item.trim())
    ) {
      diagnostics.push({
        file: fileLabel,
        decisionId: id,
        code: "decisions/invalid-references",
        message: `Decision "${id}" must provide a non-empty "references" array of documented pattern or principle IDs.`,
      })
    } else {
      const seenRefs = new Set<string>()
      for (const ref of obj.references as string[]) {
        if (seenRefs.has(ref)) {
          diagnostics.push({
            file: fileLabel,
            decisionId: id,
            code: "decisions/duplicate-reference",
            message: `Decision "${id}" cites "${ref}" more than once.`,
          })
          continue
        }
        seenRefs.add(ref)
        references.push(ref)
        if (!hasKnownReference(knowledge, ref)) {
          diagnostics.push({
            file: fileLabel,
            decisionId: id,
            code: "decisions/unknown-reference",
            message: `Decision "${id}" cites unknown pattern or principle ID "${ref}".`,
          })
        }
      }
    }

    const reason = typeof obj.reason === "string" ? obj.reason.trim() : ""
    if (!reason) {
      diagnostics.push({
        file: fileLabel,
        decisionId: id,
        code: "decisions/missing-reason",
        message: `Decision "${id}" must provide a non-empty string "reason".`,
      })
    }

    let parent: string | undefined
    if (obj.parent !== undefined) {
      if (typeof obj.parent !== "string" || !obj.parent.trim()) {
        diagnostics.push({
          file: fileLabel,
          decisionId: id,
          code: "decisions/invalid-parent",
          message: `Decision "${id}" field "parent", when provided, must be a non-empty string.`,
        })
      } else {
        parent = obj.parent.trim()
      }
    }

    let alternative: string | undefined
    if (obj.alternative !== undefined) {
      if (typeof obj.alternative !== "string" || !obj.alternative.trim()) {
        diagnostics.push({
          file: fileLabel,
          decisionId: id,
          code: "decisions/invalid-alternative",
          message: `Decision "${id}" field "alternative", when provided, must be a non-empty string.`,
        })
      } else {
        alternative = obj.alternative
      }
    }

    let gap: string | undefined
    if (obj.gap !== undefined) {
      if (typeof obj.gap !== "string" || obj.gap.trim().length === 0) {
        diagnostics.push({
          file: fileLabel,
          decisionId: id,
          code: "decisions/invalid-gap",
          message: `Decision "${id}" field "gap", when provided, must be a non-empty string describing the unmet requirement.`,
        })
      } else {
        gap = obj.gap.trim()
      }
    }

    records.set(id, { id, problem, parent, context, references, reason, alternative, gap })
  })

  // Validate parent references and cycle freedom within the file
  for (const [id, record] of records) {
    if (!record.parent) continue
    if (!records.has(record.parent)) {
      diagnostics.push({
        file: fileLabel,
        decisionId: id,
        code: "decisions/unknown-parent",
        message: `Decision "${id}" declares parent "${record.parent}", which does not exist in ${fileLabel}.`,
      })
      continue
    }
    const seen = new Set<string>([id])
    let cursor: string | undefined = record.parent
    while (cursor) {
      if (seen.has(cursor)) {
        diagnostics.push({
          file: fileLabel,
          decisionId: id,
          code: "decisions/cyclic-parent",
          message: `Decision "${id}" has a cyclic parent chain through "${cursor}".`,
        })
        break
      }
      seen.add(cursor)
      cursor = records.get(cursor)?.parent
    }
  }

  return records
}

export function checkCompositionPair(options: CheckPairOptions): CheckPairResult {
  const knowledge = options.knowledge ?? indexPatternKnowledge(options.rootDir)
  const uiPath = options.uiPath
  const decisionsPath = options.decisionsPath ?? decisionsPathForUi(uiPath)
  const uiLabel = options.rootDir ? relative(options.rootDir, uiPath) || uiPath : uiPath
  const decisionsLabel = options.rootDir
    ? relative(options.rootDir, decisionsPath) || decisionsPath
    : decisionsPath

  const diagnostics: CompositionDiagnostic[] = []

  const contextResult = loadCompositionContext({
    contextPath: options.contextPath,
    contextSource: options.contextSource,
    uiPath,
    rootDir: options.rootDir,
  })
  const resolvedContext = contextResult.context
  for (const diag of contextResult.diagnostics) {
    diagnostics.push(diag)
  }

  const uiSource =
    options.uiSource !== undefined
      ? options.uiSource
      : existsSync(uiPath)
        ? readFileSync(uiPath, "utf8")
        : null

  if (uiSource === null) {
    diagnostics.push({
      file: uiLabel,
      code: "io/missing-ui",
      message: `Composition file not found: ${uiLabel}`,
    })
    return {
      ok: false,
      uiPath,
      decisionsPath,
      resolvedContext,
      diagnostics,
      gaps: [],
      decisionCount: 0,
    }
  }

  const decisionsSource =
    options.decisionsSource !== undefined
      ? options.decisionsSource
      : existsSync(decisionsPath)
        ? readFileSync(decisionsPath, "utf8")
        : null

  const records =
    decisionsSource === null
      ? new Map<string, DecisionRecord>()
      : parseDecisionsFile(decisionsLabel, decisionsSource, knowledge, diagnostics)

  const gaps: CompositionGap[] = []
  for (const record of records.values()) {
    if (record.gap) {
      gaps.push({
        file: decisionsLabel,
        decisionId: record.id,
        problem: record.problem,
        description: record.gap,
      })
    }
  }

  const sf = ts.createSourceFile(uiPath, uiSource, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX)

  // Check for syntax parse diagnostics
  const parseDiagnostics = (sf as unknown as { parseDiagnostics?: ts.Diagnostic[] })
    .parseDiagnostics
  if (parseDiagnostics?.length) {
    for (const diag of parseDiagnostics) {
      const { line, character } = sf.getLineAndCharacterOfPosition(diag.start ?? 0)
      diagnostics.push({
        file: uiLabel,
        line: line + 1,
        column: character + 1,
        code: "syntax/parse-error",
        message: ts.flattenDiagnosticMessageText(diag.messageText, " "),
      })
    }
    return {
      ok: false,
      uiPath,
      decisionsPath,
      resolvedContext,
      diagnostics,
      gaps,
      decisionCount: records.size,
    }
  }

  // 1. Inspect top-level statements: imports + single exported component function
  const importedComponents = new Map<string, string>() // localName -> canonicalExportName
  let componentFn: ts.FunctionDeclaration | ts.ArrowFunction | ts.FunctionExpression | null = null

  for (const stmt of sf.statements) {
    if (ts.isImportDeclaration(stmt)) {
      if (!ts.isStringLiteral(stmt.moduleSpecifier)) {
        const pos = posOf(sf, stmt)
        diagnostics.push({
          file: uiLabel,
          ...pos,
          code: "syntax/invalid-import",
          message: "Import specifier must be a string literal.",
        })
        continue
      }
      const mod = stmt.moduleSpecifier.text
      const clause = stmt.importClause
      if (!clause) {
        const pos = posOf(sf, stmt)
        diagnostics.push({
          file: uiLabel,
          ...pos,
          code: "syntax/side-effect-import",
          message: `Side-effect import "${mod}" is not allowed in a constrained composition.`,
        })
        continue
      }
      if (clause.isTypeOnly) {
        continue
      }

      if (clause.name) {
        const pos = posOf(sf, clause.name)
        diagnostics.push({
          file: uiLabel,
          ...pos,
          code: "syntax/default-import",
          message: `Default import "${clause.name.text}" from "${mod}" is not allowed; use named exports from approved pattern modules.`,
        })
      }

      const bindings = clause.namedBindings
      if (!bindings) continue
      if (ts.isNamespaceImport(bindings)) {
        const pos = posOf(sf, bindings)
        diagnostics.push({
          file: uiLabel,
          ...pos,
          code: "syntax/namespace-import",
          message: `Namespace import "* as ${bindings.name.text}" is not allowed in a constrained composition.`,
        })
        continue
      }

      let hasRuntimeImport = false
      for (const el of bindings.elements) {
        if (el.isTypeOnly) continue
        hasRuntimeImport = true
        const exportedName = (el.propertyName ?? el.name).text
        const localName = el.name.text
        if (!APPROVED_PATTERN_MODULES.has(mod)) {
          const pos = posOf(sf, el)
          diagnostics.push({
            file: uiLabel,
            ...pos,
            code: "import/unapproved-module",
            message: `Runtime import "${exportedName}" from "${mod}" is not allowed. Only approved Amenus pattern modules (${[...APPROVED_PATTERN_MODULES].join(", ")}) may be imported at runtime.`,
          })
          continue
        }
        if (!COMPOSITION_CATALOG[exportedName]) {
          const pos = posOf(sf, el)
          diagnostics.push({
            file: uiLabel,
            ...pos,
            code: "import/unregistered-component",
            message: `Export "${exportedName}" from "${mod}" is not registered in the constrained composition catalog.`,
          })
          continue
        }
        importedComponents.set(localName, exportedName)
      }

      if (!hasRuntimeImport) continue
      continue
    }

    if (ts.isTypeAliasDeclaration(stmt) || ts.isInterfaceDeclaration(stmt)) {
      // Allow local type aliases for bindings props if needed
      continue
    }

    const isExported =
      ts.canHaveModifiers(stmt) &&
      ts.getModifiers(stmt)?.some((m) => m.kind === ts.SyntaxKind.ExportKeyword)

    if (ts.isFunctionDeclaration(stmt) && isExported) {
      if (componentFn) {
        const pos = posOf(sf, stmt)
        diagnostics.push({
          file: uiLabel,
          ...pos,
          code: "syntax/multiple-exports",
          message: "A composition file must export exactly one component function.",
        })
      } else {
        componentFn = stmt
      }
      continue
    }

    if (
      ts.isVariableStatement(stmt) &&
      isExported &&
      stmt.declarationList.declarations.length === 1
    ) {
      const decl = stmt.declarationList.declarations[0]!
      if (
        decl.initializer &&
        (ts.isArrowFunction(decl.initializer) || ts.isFunctionExpression(decl.initializer))
      ) {
        if (componentFn) {
          const pos = posOf(sf, stmt)
          diagnostics.push({
            file: uiLabel,
            ...pos,
            code: "syntax/multiple-exports",
            message: "A composition file must export exactly one component function.",
          })
        } else {
          componentFn = decl.initializer
        }
        continue
      }
    }

    const pos = posOf(sf, stmt)
    diagnostics.push({
      file: uiLabel,
      ...pos,
      code: "syntax/disallowed-statement",
      message:
        "Top-level statements in a constrained composition are limited to imports, type declarations, and one exported component function.",
    })
  }

  if (!componentFn) {
    diagnostics.push({
      file: uiLabel,
      code: "syntax/missing-component",
      message: "Composition file must export a function component accepting `{ bindings }`.",
    })
    return {
      ok: false,
      uiPath,
      decisionsPath,
      resolvedContext,
      diagnostics,
      gaps,
      decisionCount: records.size,
    }
  }

  const bindingsIdent = extractBindingsParamName(componentFn)
  if (!bindingsIdent) {
    const pos = posOf(sf, componentFn)
    diagnostics.push({
      file: uiLabel,
      ...pos,
      code: "syntax/invalid-wrapper-params",
      message: "Composition component must take a single destructured `{ bindings }` parameter.",
    })
    return {
      ok: false,
      uiPath,
      decisionsPath,
      resolvedContext,
      diagnostics,
      gaps,
      decisionCount: records.size,
    }
  }

  const bindingsName = bindingsIdent
  const returned = extractReturnedJsx(componentFn)
  if (returned.error || !returned.jsx) {
    const err = returned.error!
    const pos = posOf(sf, err.node)
    diagnostics.push({
      file: uiLabel,
      ...pos,
      code: "syntax/invalid-body",
      message: err.message,
    })
    return {
      ok: false,
      uiPath,
      decisionsPath,
      resolvedContext,
      diagnostics,
      gaps,
      decisionCount: records.size,
    }
  }

  // 2. Recursively parse and validate JSX tree
  const usedDecisionIds = new Map<string, { component: string; node: ts.Node }>()
  const allElements: ParsedElement[] = []
  let requiresDecisionsFile = false

  function parseJsx(node: ts.JsxElement | ts.JsxSelfClosingElement): ParsedElement | null {
    const opening = ts.isJsxElement(node) ? node.openingElement : node
    const tagNameNode = opening.tagName
    const pos = posOf(sf, opening)

    if (!ts.isIdentifier(tagNameNode)) {
      diagnostics.push({
        file: uiLabel,
        ...pos,
        code: "jsx/invalid-tag",
        message: `Member or namespaced JSX tag <${tagNameNode.getText(sf)}> is not allowed.`,
      })
      return null
    }

    const localName = tagNameNode.text
    if (/^[a-z]/.test(localName)) {
      diagnostics.push({
        file: uiLabel,
        ...pos,
        code: "jsx/native-tag",
        message: `Native HTML element <${localName}> is forbidden in constrained JSX. Use approved Amenus pattern components.`,
      })
      return null
    }

    const canonicalName = importedComponents.get(localName)
    if (!canonicalName) {
      diagnostics.push({
        file: uiLabel,
        ...pos,
        component: localName,
        code: "jsx/unregistered-component",
        message: `Component <${localName}> is not imported from an approved Amenus pattern module.`,
      })
      return null
    }

    const spec = COMPOSITION_CATALOG[canonicalName]!
    const props = new Map<string, PropValue>()

    for (const attr of opening.attributes.properties) {
      if (ts.isJsxSpreadAttribute(attr)) {
        const aPos = posOf(sf, attr)
        diagnostics.push({
          file: uiLabel,
          ...aPos,
          component: canonicalName,
          code: "jsx/spread-attribute",
          message: `Spread attributes ({...}) are forbidden on <${canonicalName}>.`,
        })
        continue
      }

      const attrName = ts.isIdentifier(attr.name) ? attr.name.text : attr.name.getText(sf)
      const aPos = posOf(sf, attr)

      if (FORBIDDEN_PROPS.has(attrName)) {
        diagnostics.push({
          file: uiLabel,
          ...aPos,
          component: canonicalName,
          code: "props/forbidden-prop",
          message: `Prop "${attrName}" is forbidden on <${canonicalName}>; layout and styling belong to Amenus patterns and profiles.`,
        })
        continue
      }

      if (!spec.allowedProps.includes(attrName)) {
        diagnostics.push({
          file: uiLabel,
          ...aPos,
          component: canonicalName,
          code: "props/unknown-prop",
          message: `Prop "${attrName}" is not allowed on <${canonicalName}>. Allowed props: ${spec.allowedProps.length ? spec.allowedProps.join(", ") : "(none)"}.`,
        })
        continue
      }

      if (!attr.initializer) {
        props.set(attrName, { kind: "boolean", value: true, node: attr })
        continue
      }

      if (ts.isStringLiteral(attr.initializer)) {
        props.set(attrName, {
          kind: "string",
          value: attr.initializer.text,
          node: attr.initializer,
        })
        continue
      }

      if (ts.isJsxExpression(attr.initializer) && attr.initializer.expression) {
        const expr = unwrapParens(attr.initializer.expression)
        if (ts.isStringLiteral(expr) || ts.isNoSubstitutionTemplateLiteral(expr)) {
          props.set(attrName, { kind: "string", value: expr.text, node: expr })
        } else if (ts.isNumericLiteral(expr)) {
          props.set(attrName, { kind: "number", value: Number(expr.text), node: expr })
        } else if (expr.kind === ts.SyntaxKind.TrueKeyword) {
          props.set(attrName, { kind: "boolean", value: true, node: expr })
        } else if (expr.kind === ts.SyntaxKind.FalseKeyword) {
          props.set(attrName, { kind: "boolean", value: false, node: expr })
        } else {
          const bindingPath = isBindingsPath(expr, bindingsName)
          if (bindingPath && bindingPath !== bindingsName) {
            props.set(attrName, { kind: "binding", path: bindingPath, node: expr })
          } else {
            diagnostics.push({
              file: uiLabel,
              ...posOf(sf, expr),
              component: canonicalName,
              code: "props/disallowed-expression",
              message: `Prop "${attrName}" on <${canonicalName}> must be a literal value or a direct property read from "${bindingsName}" (no inline functions, spreads, ternaries, calls, or type assertions).`,
            })
          }
        }
        continue
      }

      diagnostics.push({
        file: uiLabel,
        ...aPos,
        component: canonicalName,
        code: "props/invalid-value",
        message: `Unsupported value for prop "${attrName}" on <${canonicalName}>.`,
      })
    }

    // Check required props
    for (const req of spec.requiredProps ?? []) {
      if (!props.has(req)) {
        diagnostics.push({
          file: uiLabel,
          ...pos,
          component: canonicalName,
          code: "props/missing-required",
          message: `<${canonicalName}> is missing required prop "${req}".`,
        })
      }
    }

    // Check literal-only props
    for (const lit of spec.literalProps ?? []) {
      const val = props.get(lit)
      if (val && val.kind !== "string") {
        diagnostics.push({
          file: uiLabel,
          ...posOf(sf, val.node),
          component: canonicalName,
          code: "props/must-be-literal",
          message: `Prop "${lit}" on <${canonicalName}> must be a string literal so static checks can verify the design decision.`,
        })
      }
    }

    // Check literal enums
    for (const [enumProp, allowedValues] of Object.entries(spec.literalEnums ?? {})) {
      const val = props.get(enumProp)
      if (!val) continue
      if (val.kind !== "string" || !allowedValues.includes(val.value)) {
        diagnostics.push({
          file: uiLabel,
          ...posOf(sf, val.node),
          component: canonicalName,
          code: "props/invalid-enum",
          message: `Prop "${enumProp}" on <${canonicalName}> must be one of: ${allowedValues.map((v) => `"${v}"`).join(", ")}.`,
        })
      }
    }

    // Check boolean props
    for (const boolProp of spec.booleanProps ?? []) {
      const val = props.get(boolProp)
      if (val && val.kind !== "boolean") {
        diagnostics.push({
          file: uiLabel,
          ...posOf(sf, val.node),
          component: canonicalName,
          code: "props/must-be-boolean",
          message: `Prop "${boolProp}" on <${canonicalName}> must be a boolean literal.`,
        })
      }
    }

    // Check decision site + mode bindings + context eligibility
    if (spec.decisionSite) {
      const { problem, prop: modeProp, options: allowedOptions, eligibility } = spec.decisionSite
      const modeVal = props.get(modeProp)
      const decisionIdVal = props.get("decisionId")
      const decisionId = decisionIdVal?.kind === "string" ? decisionIdVal.value : undefined

      if (decisionId) {
        requiresDecisionsFile = true
        if (usedDecisionIds.has(decisionId)) {
          diagnostics.push({
            file: uiLabel,
            ...posOf(sf, decisionIdVal!.node),
            component: canonicalName,
            decisionId,
            code: "cross-file/reused-decision-id",
            message: `decisionId "${decisionId}" is already used by another component in this file.`,
          })
        } else {
          usedDecisionIds.set(decisionId, { component: canonicalName, node: decisionIdVal!.node })
        }
      }

      let selectedOption: string | undefined
      if (modeVal && modeVal.kind === "string") {
        if (!allowedOptions.includes(modeVal.value)) {
          diagnostics.push({
            file: uiLabel,
            ...posOf(sf, modeVal.node),
            component: canonicalName,
            decisionId,
            code: "props/invalid-option",
            message: `Prop "${modeProp}" on <${canonicalName}> has unsupported option "${modeVal.value}". Supported options: ${allowedOptions.map((k) => `"${k}"`).join(", ")}.`,
          })
        } else {
          selectedOption = modeVal.value
        }
      }

      // Context eligibility checks from catalog data
      if (selectedOption && eligibility) {
        for (const rule of eligibility) {
          if (!rule.options.includes(selectedOption)) continue
          const resolvedFieldValue = resolvedContext[rule.contextField]
          if (resolvedFieldValue === undefined) continue
          const values = Array.isArray(resolvedFieldValue)
            ? (resolvedFieldValue as readonly string[])
            : [resolvedFieldValue as string]

          if (rule.forbiddenValues?.some((v) => values.includes(v))) {
            diagnostics.push({
              file: uiLabel,
              ...posOf(sf, modeVal!.node),
              component: canonicalName,
              decisionId,
              code: "context/ineligible-option",
              message: `<${canonicalName} ${modeProp}="${selectedOption}"> is ineligible under resolved context field "${rule.contextField}" (${JSON.stringify(resolvedFieldValue)}): ${rule.reason}`,
            })
          }
          if (rule.requiredValues?.some((v) => !values.includes(v))) {
            diagnostics.push({
              file: uiLabel,
              ...posOf(sf, modeVal!.node),
              component: canonicalName,
              decisionId,
              code: "context/ineligible-option",
              message: `<${canonicalName} ${modeProp}="${selectedOption}"> is ineligible under resolved context field "${rule.contextField}" (${JSON.stringify(resolvedFieldValue)}): ${rule.reason}`,
            })
          }
        }
      }

      if (selectedOption && spec.modeBindings?.[selectedOption]) {
        const constraint = spec.modeBindings[selectedOption]!
        for (const reqBinding of constraint.required ?? []) {
          if (!props.has(reqBinding)) {
            diagnostics.push({
              file: uiLabel,
              ...pos,
              component: canonicalName,
              decisionId,
              code: "composition/missing-mode-binding",
              message: `<${canonicalName} ${modeProp}="${selectedOption}"> requires the "${reqBinding}" prop.`,
            })
          }
        }
        for (const forbidBinding of constraint.forbidden ?? []) {
          if (props.has(forbidBinding)) {
            diagnostics.push({
              file: uiLabel,
              ...posOf(sf, props.get(forbidBinding)!.node),
              component: canonicalName,
              decisionId,
              code: "composition/forbidden-mode-binding",
              message: `<${canonicalName} ${modeProp}="${selectedOption}"> cannot accept "${forbidBinding}".`,
            })
          }
        }
      }

      // Cross-file decision verification
      if (decisionId && decisionsSource !== null) {
        const record = records.get(decisionId)
        if (!record) {
          diagnostics.push({
            file: uiLabel,
            ...posOf(sf, decisionIdVal!.node),
            component: canonicalName,
            decisionId,
            code: "cross-file/missing-decision",
            message: `No decision record with id "${decisionId}" found in ${decisionsLabel}.`,
          })
        } else {
          if (record.problem && record.problem !== problem) {
            diagnostics.push({
              file: uiLabel,
              ...pos,
              component: canonicalName,
              decisionId,
              code: "cross-file/problem-mismatch",
              message: `<${canonicalName}> is a decision site for "${problem}", but record "${decisionId}" in ${decisionsLabel} declares problem "${record.problem}".`,
            })
          }
          if (selectedOption) {
            const expectedPattern = patternIdFor(problem, selectedOption)
            const allProblemPatterns = new Set(
              allowedOptions.map((opt) => patternIdFor(problem, opt)),
            )
            const citedConflicting = record.references.filter(
              (ref) => allProblemPatterns.has(ref) && ref !== expectedPattern,
            )
            if (!record.references.includes(expectedPattern)) {
              const conflictNote = citedConflicting.length
                ? ` Record "${decisionId}" cites conflicting pattern ${citedConflicting.map((p) => `"${p}"`).join(", ")}.`
                : ""
              diagnostics.push({
                file: uiLabel,
                ...pos,
                component: canonicalName,
                decisionId,
                code: "cross-file/pattern-mismatch",
                message: `Selected ${modeProp}="${selectedOption}" maps to pattern "${expectedPattern}", which is not cited in ${decisionsLabel}.${conflictNote} Review the product constraints and update either the JSX prop or the decision record.`,
              })
            } else if (citedConflicting.length) {
              diagnostics.push({
                file: uiLabel,
                ...pos,
                component: canonicalName,
                decisionId,
                code: "cross-file/conflicting-pattern",
                message: `Record "${decisionId}" cites conflicting pattern ${citedConflicting.map((p) => `"${p}"`).join(", ")} alongside "${expectedPattern}".`,
              })
            }
          }
        }
      }
    }

    // Check child decision sites (e.g. table.header-behavior, list.grouping)
    for (const childSite of spec.childDecisionSites ?? []) {
      const {
        problem,
        prop: childProp,
        decisionIdProp,
        default: childDefault,
        options: allowedOptions,
        eligibility,
        modeBindings,
      } = childSite
      const childVal = props.get(childProp)
      const childDecisionIdVal = props.get(decisionIdProp)
      const childDecisionId =
        childDecisionIdVal?.kind === "string" ? childDecisionIdVal.value : undefined

      if (childDecisionId) {
        requiresDecisionsFile = true
        if (usedDecisionIds.has(childDecisionId)) {
          diagnostics.push({
            file: uiLabel,
            ...posOf(sf, childDecisionIdVal!.node),
            component: canonicalName,
            decisionId: childDecisionId,
            code: "cross-file/reused-decision-id",
            message: `${decisionIdProp} "${childDecisionId}" is already used by another decision site in this file.`,
          })
        } else {
          usedDecisionIds.set(childDecisionId, {
            component: canonicalName,
            node: childDecisionIdVal!.node,
          })
        }
      }

      const selectedChildOption =
        childVal?.kind === "string" && allowedOptions.includes(childVal.value)
          ? childVal.value
          : childVal === undefined && childDecisionId
            ? childDefault
            : undefined

      if (selectedChildOption && eligibility) {
        for (const rule of eligibility) {
          if (!rule.options.includes(selectedChildOption)) continue
          const resolvedFieldValue = resolvedContext[rule.contextField]
          if (resolvedFieldValue === undefined) continue
          const values = Array.isArray(resolvedFieldValue)
            ? (resolvedFieldValue as readonly string[])
            : [resolvedFieldValue as string]

          if (rule.forbiddenValues?.some((v) => values.includes(v))) {
            diagnostics.push({
              file: uiLabel,
              ...posOf(sf, childVal?.node ?? opening),
              component: canonicalName,
              decisionId: childDecisionId,
              code: "context/ineligible-option",
              message: `<${canonicalName} ${childProp}="${selectedChildOption}"> is ineligible under resolved context field "${rule.contextField}" (${JSON.stringify(resolvedFieldValue)}): ${rule.reason}`,
            })
          }
          if (rule.requiredValues?.some((v) => !values.includes(v))) {
            diagnostics.push({
              file: uiLabel,
              ...posOf(sf, childVal?.node ?? opening),
              component: canonicalName,
              decisionId: childDecisionId,
              code: "context/ineligible-option",
              message: `<${canonicalName} ${childProp}="${selectedChildOption}"> is ineligible under resolved context field "${rule.contextField}" (${JSON.stringify(resolvedFieldValue)}): ${rule.reason}`,
            })
          }
        }
      }

      if (selectedChildOption && modeBindings?.[selectedChildOption]) {
        const constraint = modeBindings[selectedChildOption]!
        for (const reqBinding of constraint.required ?? []) {
          if (!props.has(reqBinding)) {
            diagnostics.push({
              file: uiLabel,
              ...posOf(sf, childVal?.node ?? opening),
              component: canonicalName,
              decisionId: childDecisionId,
              code: "composition/missing-mode-binding",
              message: `<${canonicalName} ${childProp}="${selectedChildOption}"> requires the "${reqBinding}" prop.`,
            })
          }
        }
        for (const forbidBinding of constraint.forbidden ?? []) {
          if (props.has(forbidBinding)) {
            diagnostics.push({
              file: uiLabel,
              ...posOf(sf, props.get(forbidBinding)!.node),
              component: canonicalName,
              decisionId: childDecisionId,
              code: "composition/forbidden-mode-binding",
              message: `<${canonicalName} ${childProp}="${selectedChildOption}"> cannot accept "${forbidBinding}".`,
            })
          }
        }
      }

      if (childDecisionId && decisionsSource !== null) {
        const record = records.get(childDecisionId)
        if (!record) {
          diagnostics.push({
            file: uiLabel,
            ...posOf(sf, childDecisionIdVal!.node),
            component: canonicalName,
            decisionId: childDecisionId,
            code: "cross-file/missing-decision",
            message: `No decision record with id "${childDecisionId}" found in ${decisionsLabel}.`,
          })
        } else {
          if (record.problem && record.problem !== problem) {
            diagnostics.push({
              file: uiLabel,
              ...pos,
              component: canonicalName,
              decisionId: childDecisionId,
              code: "cross-file/problem-mismatch",
              message: `<${canonicalName} ${childProp}> is a decision site for "${problem}", but record "${childDecisionId}" in ${decisionsLabel} declares problem "${record.problem}".`,
            })
          }
          if (selectedChildOption) {
            const expectedPattern = patternIdFor(problem, selectedChildOption)
            const allProblemPatterns = new Set(
              allowedOptions.map((opt) => patternIdFor(problem, opt)),
            )
            const citedConflicting = record.references.filter(
              (ref) => allProblemPatterns.has(ref) && ref !== expectedPattern,
            )
            if (!record.references.includes(expectedPattern)) {
              const conflictNote = citedConflicting.length
                ? ` Record "${childDecisionId}" cites conflicting pattern ${citedConflicting.map((p) => `"${p}"`).join(", ")}.`
                : ""
              diagnostics.push({
                file: uiLabel,
                ...pos,
                component: canonicalName,
                decisionId: childDecisionId,
                code: "cross-file/pattern-mismatch",
                message: `Selected ${childProp}="${selectedChildOption}" maps to pattern "${expectedPattern}", which is not cited in ${decisionsLabel}.${conflictNote} Review the product constraints and update either the JSX prop or the decision record.`,
              })
            } else if (citedConflicting.length) {
              diagnostics.push({
                file: uiLabel,
                ...pos,
                component: canonicalName,
                decisionId: childDecisionId,
                code: "cross-file/conflicting-pattern",
                message: `Record "${childDecisionId}" cites conflicting pattern ${citedConflicting.map((p) => `"${p}"`).join(", ")} alongside "${expectedPattern}".`,
              })
            }
          }
        }
      }
    }

    // Parse and validate children
    const children: ParsedElement[] = []
    if (ts.isJsxElement(node)) {
      for (const child of node.children) {
        if (ts.isJsxText(child)) {
          if (child.text.trim()) {
            diagnostics.push({
              file: uiLabel,
              ...posOf(sf, child),
              component: canonicalName,
              code: "jsx/raw-text-child",
              message: `Raw text children are not allowed inside <${canonicalName}>; pass text through component props.`,
            })
          }
          continue
        }
        if (ts.isJsxExpression(child)) {
          if (!child.expression) continue // JSX comment {/* ... */}
          diagnostics.push({
            file: uiLabel,
            ...posOf(sf, child),
            component: canonicalName,
            code: "jsx/expression-child",
            message: `JSX expression children (loops, conditionals, inline render calls) are forbidden inside <${canonicalName}>.`,
          })
          continue
        }
        if (ts.isJsxFragment(child)) {
          diagnostics.push({
            file: uiLabel,
            ...posOf(sf, child),
            component: canonicalName,
            code: "jsx/fragment",
            message: `JSX fragments are not allowed inside <${canonicalName}>.`,
          })
          continue
        }
        if (ts.isJsxElement(child) || ts.isJsxSelfClosingElement(child)) {
          const parsedChild = parseJsx(child)
          if (parsedChild) {
            if (!Object.hasOwn(spec.allowedChildren, parsedChild.canonicalName)) {
              diagnostics.push({
                file: uiLabel,
                ...posOf(sf, parsedChild.node),
                component: parsedChild.canonicalName,
                code: "composition/disallowed-child",
                message: `<${parsedChild.canonicalName}> is not an allowed child of <${canonicalName}>.`,
              })
            }
            children.push(parsedChild)
          }
        }
      }
    }

    // Check child slot min/max counts
    const counts = new Map<string, number>()
    for (const c of children) {
      counts.set(c.canonicalName, (counts.get(c.canonicalName) ?? 0) + 1)
    }
    for (const [childName, constraint] of Object.entries(spec.allowedChildren)) {
      const count = counts.get(childName) ?? 0
      if (constraint.min !== undefined && count < constraint.min) {
        diagnostics.push({
          file: uiLabel,
          ...pos,
          component: canonicalName,
          code: "composition/missing-slot",
          message: `<${canonicalName}> requires at least ${constraint.min} <${childName}> child.`,
        })
      }
      if (constraint.max !== undefined && count > constraint.max) {
        diagnostics.push({
          file: uiLabel,
          ...pos,
          component: canonicalName,
          code: "composition/duplicate-slot",
          message: `<${canonicalName}> allows at most ${constraint.max} <${childName}> child (found ${count}).`,
        })
      }
    }

    const parsedEl: ParsedElement = { canonicalName, spec, node: opening, props, children }
    allElements.push(parsedEl)
    return parsedEl
  }

  const root = parseJsx(returned.jsx)

  // Collect active pattern IDs across all decision sites in the tree
  const activePatternIds = new Set<string>()
  for (const el of allElements) {
    const ds = el.spec.decisionSite
    if (!ds) continue
    const val = el.props.get(ds.prop)
    if (val?.kind === "string" && ds.options.includes(val.value)) {
      activePatternIds.add(patternIdFor(ds.problem, val.value))
    }
  }

  // Evaluate default-departure requirements after all parent patterns are known
  for (const el of allElements) {
    const ds = el.spec.decisionSite
    if (!ds) continue
    const modeVal = el.props.get(ds.prop)
    if (!modeVal || modeVal.kind !== "string" || !ds.options.includes(modeVal.value)) continue
    const decisionIdVal = el.props.get("decisionId")
    const decisionId = decisionIdVal?.kind === "string" ? decisionIdVal.value : undefined

    let effectiveDefault = ds.default
    let matchedParent: string | undefined
    if (ds.defaultByParent) {
      for (const [parentPattern, parentDefault] of Object.entries(ds.defaultByParent)) {
        if (activePatternIds.has(parentPattern)) {
          effectiveDefault = parentDefault
          matchedParent = parentPattern
          break
        }
      }
    }

    if (modeVal.value !== effectiveDefault && !decisionId) {
      requiresDecisionsFile = true
      const parentNote = matchedParent ? ` (under "${matchedParent}")` : ""
      diagnostics.push({
        file: uiLabel,
        ...posOf(sf, el.node),
        component: el.canonicalName,
        code: "cross-file/missing-decision-for-departure",
        message: `<${el.canonicalName} ${ds.prop}="${modeVal.value}"> departs from default "${effectiveDefault}"${parentNote} for "${ds.problem}" and requires a literal "decisionId" linked to a record in ${decisionsLabel}.`,
      })
    }
  }

  // Evaluate child decision site default departures
  for (const el of allElements) {
    for (const childSite of el.spec.childDecisionSites ?? []) {
      const childVal = el.props.get(childSite.prop)
      if (!childVal || childVal.kind !== "string" || !childSite.options.includes(childVal.value)) {
        continue
      }
      const childDecisionIdVal = el.props.get(childSite.decisionIdProp)
      const childDecisionId =
        childDecisionIdVal?.kind === "string" ? childDecisionIdVal.value : undefined
      if (childVal.value !== childSite.default && !childDecisionId) {
        requiresDecisionsFile = true
        diagnostics.push({
          file: uiLabel,
          ...posOf(sf, childVal.node),
          component: el.canonicalName,
          code: "cross-file/missing-decision-for-departure",
          message: `<${el.canonicalName} ${childSite.prop}="${childVal.value}"> departs from default "${childSite.default}" for "${childSite.problem}" and requires a literal "${childSite.decisionIdProp}" linked to a record in ${decisionsLabel}.`,
        })
      }
    }
  }

  // Evaluate context-backed props (e.g. density): departing from resolved context requires a decision record
  for (const el of allElements) {
    if (!el.spec.contextBackedProps) continue
    const decisionIdVal = el.props.get("decisionId")
    const decisionId = decisionIdVal?.kind === "string" ? decisionIdVal.value : undefined
    for (const [propName, binding] of Object.entries(el.spec.contextBackedProps)) {
      const propVal = el.props.get(propName)
      const resolvedField = resolvedContext[binding.contextField]
      const expectedValue = typeof resolvedField === "string" ? resolvedField : binding.fallback
      const effectiveValue = propVal?.kind === "string" ? propVal.value : binding.fallback

      if (effectiveValue !== expectedValue && !decisionId) {
        requiresDecisionsFile = true
        diagnostics.push({
          file: uiLabel,
          ...posOf(sf, propVal?.node ?? el.node),
          component: el.canonicalName,
          code: "context/undocumented-departure",
          message: `<${el.canonicalName} ${propName}="${effectiveValue}"> departs from inherited context field "${binding.contextField}" ("${expectedValue}") and requires a literal "decisionId" linked to a record in ${decisionsLabel}.`,
        })
      }
    }
  }

  if (root && !root.spec.root) {
    const validRoots = Object.values(COMPOSITION_CATALOG)
      .filter((s) => s.root)
      .map((s) => s.name)
      .join(", ")
    diagnostics.push({
      file: uiLabel,
      ...posOf(sf, root.node),
      component: root.canonicalName,
      code: "composition/invalid-root",
      message: `<${root.canonicalName}> cannot be the root of a constrained composition. Expected one of: ${validRoots}.`,
    })
  }

  // 3. Generic catalog parent/requires enforcement across the composition tree
  for (const el of allElements) {
    if (el !== root && el.spec.requiresParentPattern) {
      const requiredAny = el.spec.requiresParentPattern
      if (!requiredAny.some((req) => activePatternIds.has(req))) {
        const decisionIdVal = el.props.get("decisionId")
        diagnostics.push({
          file: uiLabel,
          ...posOf(sf, el.node),
          component: el.canonicalName,
          decisionId: decisionIdVal?.kind === "string" ? decisionIdVal.value : undefined,
          code: "composition/unmet-pattern-requirement",
          message: `<${el.canonicalName}> requires ${requiredAny.map((p) => `"${p}"`).join(" or ")}.`,
        })
      }
    }

    const ds = el.spec.decisionSite
    if (ds?.requires) {
      const modeVal = el.props.get(ds.prop)
      if (modeVal?.kind === "string" && ds.requires[modeVal.value]) {
        const requiredAny = ds.requires[modeVal.value]!
        if (!requiredAny.some((req) => activePatternIds.has(req))) {
          const decisionIdVal = el.props.get("decisionId")
          diagnostics.push({
            file: uiLabel,
            ...posOf(sf, modeVal.node),
            component: el.canonicalName,
            decisionId: decisionIdVal?.kind === "string" ? decisionIdVal.value : undefined,
            code: "composition/unmet-pattern-requirement",
            message: `<${el.canonicalName} ${ds.prop}="${modeVal.value}"> (${patternIdFor(ds.problem, modeVal.value)}) requires ${requiredAny.map((p) => `"${p}"`).join(" or ")}.`,
          })
        }
      }
    }

    if (ds && el.spec.requiredChildrenByOption) {
      const modeVal = el.props.get(ds.prop)
      if (modeVal?.kind === "string" && el.spec.requiredChildrenByOption[modeVal.value]) {
        const presentChildren = new Set(el.children.map((c) => c.canonicalName))
        for (const reqChild of el.spec.requiredChildrenByOption[modeVal.value]!) {
          if (!presentChildren.has(reqChild)) {
            const decisionIdVal = el.props.get("decisionId")
            diagnostics.push({
              file: uiLabel,
              ...posOf(sf, el.node),
              component: el.canonicalName,
              decisionId: decisionIdVal?.kind === "string" ? decisionIdVal.value : undefined,
              code: "composition/missing-slot",
              message: `<${el.canonicalName} ${ds.prop}="${modeVal.value}"> requires a <${reqChild}> child.`,
            })
          }
        }
      }
    }

    for (const childSite of el.spec.childDecisionSites ?? []) {
      const childPropVal = el.props.get(childSite.prop)
      const childDecisionIdVal = el.props.get(childSite.decisionIdProp)
      const childModeBindings = Object.values(childSite.modeBindings ?? {}).flatMap(
        (b) => b.required ?? [],
      )
      const presentChildBinding = childModeBindings.find((b) => el.props.has(b))
      const triggerNode =
        childPropVal?.node ??
        childDecisionIdVal?.node ??
        (presentChildBinding ? el.props.get(presentChildBinding)!.node : undefined)

      if (triggerNode && !activePatternIds.has(childSite.parent)) {
        diagnostics.push({
          file: uiLabel,
          ...posOf(sf, triggerNode),
          component: el.canonicalName,
          decisionId: childDecisionIdVal?.kind === "string" ? childDecisionIdVal.value : undefined,
          code: "composition/unmet-pattern-requirement",
          message: `Child use case "${childSite.problem}" on <${el.canonicalName}> requires parent pattern "${childSite.parent}".`,
        })
      }
    }
  }

  // Structural slot check: at most one CollectionSort across CollectionView + CollectionToolbar
  if (root && root.canonicalName === "CollectionView") {
    const sorts = allElements.filter((el) => el.canonicalName === "CollectionSort")
    if (sorts.length > 1) {
      diagnostics.push({
        file: uiLabel,
        ...posOf(sf, sorts[1]!.node),
        component: "CollectionSort",
        code: "composition/duplicate-sort",
        message:
          "A CollectionView allows at most one <CollectionSort> (either inside CollectionToolbar or directly inside CollectionView).",
      })
    }
  }

  // 4. Missing decisions file (only required when a site departs from default or cites a decisionId)
  if (decisionsSource === null && requiresDecisionsFile) {
    diagnostics.push({
      file: decisionsLabel,
      code: "io/missing-decisions",
      message: `Paired decisions file not found: ${decisionsLabel}`,
    })
  }

  // 5. Orphaned decision records
  for (const [id] of records) {
    if (!usedDecisionIds.has(id)) {
      diagnostics.push({
        file: decisionsLabel,
        decisionId: id,
        code: "cross-file/orphaned-decision",
        message: `Decision record "${id}" in ${decisionsLabel} is not referenced by any decisionId in ${uiLabel}.`,
      })
    }
  }

  return {
    ok: diagnostics.length === 0,
    uiPath,
    decisionsPath,
    resolvedContext,
    diagnostics,
    gaps,
    decisionCount: records.size,
  }
}

export function formatDiagnostics(diagnostics: readonly CompositionDiagnostic[]): string {
  return diagnostics
    .map((d) => {
      const loc = d.line ? `:${d.line}:${d.column ?? 1}` : ""
      const meta = [d.component, d.decisionId].filter(Boolean).join("  ")
      return `${d.file}${loc}${meta ? `  ${meta}` : ""}\n  [${d.code}] ${d.message}`
    })
    .join("\n\n")
}

export function formatGaps(gaps: readonly CompositionGap[]): string {
  return gaps
    .map((g) => `  ${g.file}  ${g.decisionId}  (${g.problem})\n    ${g.description}`)
    .join("\n")
}

export function discoverCompositionFiles(dir: string): string[] {
  const results: string[] = []
  if (!existsSync(dir)) return results

  const stack = [dir]
  const skip = new Set(["node_modules", "dist", "dist-impact", ".git", ".turbo", "public"])

  while (stack.length > 0) {
    const current = stack.pop()!
    for (const entry of ts.sys.readDirectory(current, [".ui.tsx"], [...skip])) {
      results.push(entry)
    }
    break
  }

  return results.sort()
}

export function resolveDecisionFile(uiPath: string): string {
  const base = decisionsPathForUi(uiPath)
  if (existsSync(base)) return base
  return join(dirname(uiPath), base.split("/").at(-1)!)
}

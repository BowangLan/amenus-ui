import { existsSync, readFileSync } from "node:fs"
import { dirname, join, relative, resolve } from "node:path"

export const CONTEXT_INPUTS = ["pointer", "keyboard", "touch"] as const
export type ContextInput = (typeof CONTEXT_INPUTS)[number]

export const CONTEXT_CONVENTIONS = ["context-menu", "structured-query"] as const
export type ContextConvention = (typeof CONTEXT_CONVENTIONS)[number]

export const CONTEXT_CONTAINER_ROLES = ["full-page", "embedded-panel", "split-pane"] as const
export type ContextContainerRole = (typeof CONTEXT_CONTAINER_ROLES)[number]

export const CONTEXT_DENSITIES = ["default", "compact"] as const
export type ContextDensity = (typeof CONTEXT_DENSITIES)[number]

export const CONTEXT_DATA_SHAPES = ["flat", "hierarchical"] as const
export type ContextDataShape = (typeof CONTEXT_DATA_SHAPES)[number]

export type ContextFieldName = "inputs" | "conventions" | "containerRole" | "density" | "dataShape"

export type CompositionContext = {
  inputs?: readonly ContextInput[]
  conventions?: readonly ContextConvention[]
  containerRole?: ContextContainerRole
  density?: ContextDensity
  dataShape?: ContextDataShape
}

export type ContextDiagnostic = {
  file: string
  code: string
  message: string
}

export type ResolvedContextResult = {
  context: CompositionContext
  files: string[]
  diagnostics: ContextDiagnostic[]
}

const ALLOWED_CONTEXT_KEYS = new Set([
  "extends",
  "inputs",
  "conventions",
  "containerRole",
  "density",
  "dataShape",
])

export function contextPathForUi(uiPath: string): string {
  if (uiPath.endsWith(".ui.tsx")) {
    return uiPath.slice(0, -".ui.tsx".length) + ".context.json"
  }
  return uiPath.replace(/\.tsx$/, "") + ".context.json"
}

export function discoverContextPath(uiPath: string, rootDir?: string): string | null {
  const sibling = contextPathForUi(uiPath)
  if (existsSync(sibling)) return sibling

  let current = dirname(resolve(uiPath))
  const boundary = rootDir ? resolve(rootDir) : null
  while (true) {
    const candidate = join(current, "app.context.json")
    if (existsSync(candidate)) return candidate
    const parent = dirname(current)
    if (parent === current) break
    if (boundary && current === boundary) break
    current = parent
  }
  return null
}

function validateEnumArray<T extends string>(
  raw: unknown,
  allowed: readonly T[],
  field: string,
  fileLabel: string,
  diagnostics: ContextDiagnostic[],
): T[] | undefined {
  if (!Array.isArray(raw)) {
    diagnostics.push({
      file: fileLabel,
      code: "context/invalid-field",
      message: `Context field "${field}" must be an array of: ${allowed.map((v) => `"${v}"`).join(", ")}.`,
    })
    return undefined
  }
  const values: T[] = []
  const seen = new Set<string>()
  for (const item of raw) {
    if (typeof item !== "string" || !allowed.includes(item as T)) {
      diagnostics.push({
        file: fileLabel,
        code: "context/invalid-field",
        message: `Context field "${field}" has invalid value ${JSON.stringify(item)}. Allowed values: ${allowed.map((v) => `"${v}"`).join(", ")}.`,
      })
      continue
    }
    if (!seen.has(item)) {
      seen.add(item)
      values.push(item as T)
    }
  }
  return values
}

export function loadCompositionContext(options: {
  contextPath?: string | null
  contextSource?: string
  uiPath?: string
  rootDir?: string
}): ResolvedContextResult {
  const diagnostics: ContextDiagnostic[] = []
  const files: string[] = []
  const visited = new Set<string>()

  function parseFile(filePath: string, inlineSource?: string): CompositionContext {
    const absPath = resolve(filePath)
    const fileLabel = options.rootDir ? relative(options.rootDir, absPath) || absPath : filePath

    if (visited.has(absPath)) {
      diagnostics.push({
        file: fileLabel,
        code: "context/cycle",
        message: `Cyclic context inheritance detected at "${fileLabel}".`,
      })
      return {}
    }
    visited.add(absPath)
    files.push(absPath)

    const source =
      inlineSource !== undefined
        ? inlineSource
        : existsSync(absPath)
          ? readFileSync(absPath, "utf8")
          : null

    if (source === null) {
      diagnostics.push({
        file: fileLabel,
        code: "context/missing-file",
        message: `Context file not found: ${fileLabel}`,
      })
      return {}
    }

    let parsed: unknown
    try {
      parsed = JSON.parse(source)
    } catch (err) {
      diagnostics.push({
        file: fileLabel,
        code: "context/invalid-json",
        message: `Failed to parse context JSON: ${err instanceof Error ? err.message : String(err)}`,
      })
      return {}
    }

    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      diagnostics.push({
        file: fileLabel,
        code: "context/not-object",
        message: "Context file must be a JSON object.",
      })
      return {}
    }

    const obj = parsed as Record<string, unknown>
    for (const key of Object.keys(obj)) {
      if (!ALLOWED_CONTEXT_KEYS.has(key)) {
        diagnostics.push({
          file: fileLabel,
          code: "context/unknown-field",
          message: `Context file has unrecognized field "${key}". Allowed fields: extends, inputs, conventions, containerRole, density, dataShape.`,
        })
      }
    }

    let parentContext: CompositionContext = {}
    if (obj.extends !== undefined) {
      if (typeof obj.extends !== "string" || !obj.extends.trim()) {
        diagnostics.push({
          file: fileLabel,
          code: "context/invalid-field",
          message: `Context field "extends" must be a non-empty relative path string.`,
        })
      } else {
        const parentPath = resolve(dirname(absPath), obj.extends)
        if (!existsSync(parentPath)) {
          diagnostics.push({
            file: fileLabel,
            code: "context/missing-parent",
            message: `Parent context file "${obj.extends}" not found from "${fileLabel}".`,
          })
        } else {
          parentContext = parseFile(parentPath)
        }
      }
    }

    const local: CompositionContext = {}
    if (obj.inputs !== undefined) {
      const inputs = validateEnumArray(obj.inputs, CONTEXT_INPUTS, "inputs", fileLabel, diagnostics)
      if (inputs) local.inputs = inputs
    }
    if (obj.conventions !== undefined) {
      const conventions = validateEnumArray(
        obj.conventions,
        CONTEXT_CONVENTIONS,
        "conventions",
        fileLabel,
        diagnostics,
      )
      if (conventions) local.conventions = conventions
    }
    if (obj.containerRole !== undefined) {
      if (
        typeof obj.containerRole !== "string" ||
        !CONTEXT_CONTAINER_ROLES.includes(obj.containerRole as ContextContainerRole)
      ) {
        diagnostics.push({
          file: fileLabel,
          code: "context/invalid-field",
          message: `Context field "containerRole" has invalid value ${JSON.stringify(obj.containerRole)}. Allowed values: ${CONTEXT_CONTAINER_ROLES.map((v) => `"${v}"`).join(", ")}.`,
        })
      } else {
        local.containerRole = obj.containerRole as ContextContainerRole
      }
    }
    if (obj.density !== undefined) {
      if (
        typeof obj.density !== "string" ||
        !CONTEXT_DENSITIES.includes(obj.density as ContextDensity)
      ) {
        diagnostics.push({
          file: fileLabel,
          code: "context/invalid-field",
          message: `Context field "density" has invalid value ${JSON.stringify(obj.density)}. Allowed values: ${CONTEXT_DENSITIES.map((v) => `"${v}"`).join(", ")}.`,
        })
      } else {
        local.density = obj.density as ContextDensity
      }
    }
    if (obj.dataShape !== undefined) {
      if (
        typeof obj.dataShape !== "string" ||
        !CONTEXT_DATA_SHAPES.includes(obj.dataShape as ContextDataShape)
      ) {
        diagnostics.push({
          file: fileLabel,
          code: "context/invalid-field",
          message: `Context field "dataShape" has invalid value ${JSON.stringify(obj.dataShape)}. Allowed values: ${CONTEXT_DATA_SHAPES.map((v) => `"${v}"`).join(", ")}.`,
        })
      } else {
        local.dataShape = obj.dataShape as ContextDataShape
      }
    }

    return {
      ...parentContext,
      ...local,
    }
  }

  if (options.contextSource !== undefined) {
    const label =
      options.contextPath ?? (options.uiPath ? contextPathForUi(options.uiPath) : "context.json")
    const context = parseFile(label, options.contextSource)
    return { context, files, diagnostics }
  }

  const targetPath =
    options.contextPath !== undefined
      ? options.contextPath
      : options.uiPath
        ? discoverContextPath(options.uiPath, options.rootDir)
        : null

  if (!targetPath) {
    return { context: {}, files, diagnostics }
  }

  const context = parseFile(targetPath)
  return { context, files, diagnostics }
}

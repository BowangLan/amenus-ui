import systemMapData from "virtual:system-map"
import type { IndexedRule, PropertyTrace, StylesheetIndex, TokenTraceStep } from "./types"

export const POSITION_PROPERTIES = [
  "position",
  "top",
  "right",
  "bottom",
  "left",
  "inset",
  "inset-inline",
  "inset-block",
  "inset-inline-start",
  "inset-inline-end",
  "inset-block-start",
  "inset-block-end",
]

const RELEVANT_PROPERTIES = new Set([
  ...POSITION_PROPERTIES,
  "height",
  "min-height",
  "max-height",
  "width",
  "min-width",
  "max-width",
  "padding",
  "padding-top",
  "padding-right",
  "padding-bottom",
  "padding-left",
  "padding-inline",
  "padding-inline-start",
  "padding-inline-end",
  "padding-block",
  "padding-block-start",
  "padding-block-end",
  "margin",
  "margin-top",
  "margin-right",
  "margin-bottom",
  "margin-left",
  "margin-inline",
  "margin-block",
  "gap",
  "row-gap",
  "column-gap",
  "background",
  "background-color",
  "background-image",
  "color",
  "border",
  "border-color",
  "border-width",
  "border-top-width",
  "border-bottom-width",
  "border-left-width",
  "border-right-width",
  "border-radius",
  "border-top-left-radius",
  "border-top-right-radius",
  "border-bottom-left-radius",
  "border-bottom-right-radius",
  "border-start-start-radius",
  "border-start-end-radius",
  "border-end-start-radius",
  "border-end-end-radius",
  "font-size",
  "line-height",
  "font-weight",
  "font-family",
  "letter-spacing",
  "box-shadow",
  "outline-color",
  "outline-width",
  "transition-duration",
  "transition-timing-function",
])

export const PROPERTY_CATEGORIES: Record<string, PropertyTrace["category"]> = {
  ...Object.fromEntries(POSITION_PROPERTIES.map((prop) => [prop, "Spacing"])),
  height: "Sizing",
  "min-height": "Sizing",
  "max-height": "Sizing",
  width: "Sizing",
  "min-width": "Sizing",
  "max-width": "Sizing",
  padding: "Spacing",
  "padding-top": "Spacing",
  "padding-right": "Spacing",
  "padding-bottom": "Spacing",
  "padding-left": "Spacing",
  "padding-inline": "Spacing",
  "padding-inline-start": "Spacing",
  "padding-inline-end": "Spacing",
  "padding-block": "Spacing",
  "padding-block-start": "Spacing",
  "padding-block-end": "Spacing",
  margin: "Spacing",
  "margin-top": "Spacing",
  "margin-right": "Spacing",
  "margin-bottom": "Spacing",
  "margin-left": "Spacing",
  "margin-inline": "Spacing",
  "margin-block": "Spacing",
  gap: "Spacing",
  "row-gap": "Spacing",
  "column-gap": "Spacing",
  background: "Color",
  "background-color": "Color",
  "background-image": "Color",
  color: "Color",
  border: "Radius & Border",
  "border-color": "Color",
  "border-width": "Radius & Border",
  "border-top-width": "Radius & Border",
  "border-bottom-width": "Radius & Border",
  "border-left-width": "Radius & Border",
  "border-right-width": "Radius & Border",
  "border-radius": "Radius & Border",
  "border-top-left-radius": "Radius & Border",
  "border-top-right-radius": "Radius & Border",
  "border-bottom-left-radius": "Radius & Border",
  "border-bottom-right-radius": "Radius & Border",
  "border-start-start-radius": "Radius & Border",
  "border-start-end-radius": "Radius & Border",
  "border-end-start-radius": "Radius & Border",
  "border-end-end-radius": "Radius & Border",
  "font-size": "Typography",
  "line-height": "Typography",
  "font-weight": "Typography",
  "font-family": "Typography",
  "letter-spacing": "Typography",
  "box-shadow": "Effects",
  "outline-color": "Color",
  "outline-width": "Radius & Border",
  "transition-duration": "Effects",
  "transition-timing-function": "Effects",
}

export const KNOWN_TOKENS = new Set(systemMapData.tokens)
export const KNOWN_ROLES = new Set(systemMapData.impact.roles)
const KNOWN_THEME = new Set(Object.keys(systemMapData.impact.themeValues))

let cachedStylesheetIndex: StylesheetIndex | null = null

export function formatPx(value: number): string {
  const rounded = Math.round(value * 10) / 10
  return Number.isInteger(rounded) ? `${rounded}` : `${rounded.toFixed(1)}`
}

export function isColorString(value: string): boolean {
  const trimmed = value.trim()
  if (!trimmed || trimmed === "none" || trimmed === "initial" || trimmed === "inherit") return false
  return (
    /^(?:#[0-9a-f]{3,8}|(?:rgb|rgba|hsl|hsla|oklch|oklab|lab|lch|color|color-mix|light-dark)\()/i.test(
      trimmed,
    ) || trimmed === "transparent"
  )
}

function splitSelectorList(selector: string): string[] {
  const parts: string[] = []
  let depth = 0
  let bracket = 0
  let start = 0
  for (let i = 0; i < selector.length; i++) {
    const ch = selector[i]!
    if (ch === "(") depth++
    else if (ch === ")") depth = Math.max(0, depth - 1)
    else if (ch === "[") bracket++
    else if (ch === "]") bracket = Math.max(0, bracket - 1)
    else if (ch === "," && depth === 0 && bracket === 0) {
      parts.push(selector.slice(start, i).trim())
      start = i + 1
    }
  }
  const tail = selector.slice(start).trim()
  if (tail) parts.push(tail)
  return parts
}

function resolveNestedSelector(parent: string | null, child: string): string {
  if (!parent) return child
  const parentParts = splitSelectorList(parent)
  const childParts = splitSelectorList(child)
  const combined: string[] = []
  for (const p of parentParts) {
    for (const c of childParts) {
      if (c.includes("&")) {
        combined.push(c.replaceAll("&", `:is(${p})`))
      } else {
        combined.push(`${p} ${c}`)
      }
    }
  }
  return combined.join(", ")
}

function unescapeCssClass(raw: string): string {
  return raw.replace(/\\(.)/g, "$1")
}

function extractBucketKey(selector: string): {
  kind: "class" | "slot" | "tag" | "general"
  key?: string
} {
  // Find the rightmost compound selector (after the last top-level combinator)
  const trimmed = selector.trim()
  let depth = 0
  let bracket = 0
  let lastCombinator = -1
  for (let i = 0; i < trimmed.length; i++) {
    const ch = trimmed[i]!
    if (ch === "(") depth++
    else if (ch === ")") depth = Math.max(0, depth - 1)
    else if (ch === "[") bracket++
    else if (ch === "]") bracket = Math.max(0, bracket - 1)
    else if (depth === 0 && bracket === 0 && /[\s>+~]/.test(ch)) {
      lastCombinator = i
    }
  }
  const rightmost = trimmed.slice(lastCombinator + 1)

  // Check for [data-slot="..."] ONLY at top level (outside :has(...), :is(...), :where(...))
  {
    let d = 0
    for (let i = 0; i < rightmost.length; i++) {
      const ch = rightmost[i]!
      if (ch === "(") d++
      else if (ch === ")") d = Math.max(0, d - 1)
      else if (ch === "[" && d === 0) {
        const end = rightmost.indexOf("]", i)
        if (end > i) {
          const attr = rightmost.slice(i, end + 1)
          const slotMatch = attr.match(/^\[data-slot=["']?([\w-]+)["']?\]$/)
          if (slotMatch?.[1]) {
            return { kind: "slot", key: slotMatch[1] }
          }
          i = end
        }
      }
    }
  }

  // Check for a class token at top level of rightmost compound (outside parens/brackets)
  let d = 0
  let b = 0
  for (let i = 0; i < rightmost.length; i++) {
    const ch = rightmost[i]!
    if (ch === "(") d++
    else if (ch === ")") d = Math.max(0, d - 1)
    else if (ch === "[") b++
    else if (ch === "]") b = Math.max(0, b - 1)
    else if (ch === "." && d === 0 && b === 0) {
      let j = i + 1
      while (j < rightmost.length) {
        if (rightmost[j] === "\\" && j + 1 < rightmost.length) {
          j += 2
          continue
        }
        if (/[\w-]/.test(rightmost[j]!)) {
          j++
          continue
        }
        break
      }
      if (j > i + 1) {
        return { kind: "class", key: unescapeCssClass(rightmost.slice(i + 1, j)) }
      }
    }
  }

  const tagMatch = rightmost.match(/^([a-z][a-z0-9-]*)/i)
  if (tagMatch?.[1]) {
    return { kind: "tag", key: tagMatch[1].toLowerCase() }
  }

  return { kind: "general" }
}

function isInteractiveOrPseudoSelector(selector: string): boolean {
  return /::|:(?:hover|active|focus|focus-visible|focus-within|placeholder|selection|backdrop|marker|before|after)\b/.test(
    selector,
  )
}

function parseCssDeclarations(
  cssText: string,
): { prop: string; value: string; important: boolean }[] {
  const decls: { prop: string; value: string; important: boolean }[] = []
  let depth = 0
  let quote: string | null = null
  let start = 0

  const flush = (end: number) => {
    const chunk = cssText.slice(start, end).trim()
    if (!chunk) return
    const colon = chunk.indexOf(":")
    if (colon <= 0) return
    const prop = chunk.slice(0, colon).trim().toLowerCase()
    if (!prop.startsWith("--") && !RELEVANT_PROPERTIES.has(prop)) return
    let raw = chunk.slice(colon + 1).trim()
    if (!raw) return
    let important = false
    if (/\s*!important$/i.test(raw)) {
      important = true
      raw = raw.replace(/\s*!important$/i, "").trim()
    }
    if (raw) decls.push({ prop, value: raw, important })
  }

  for (let i = 0; i < cssText.length; i++) {
    const ch = cssText[i]!
    if (quote) {
      if (ch === "\\" && i + 1 < cssText.length) {
        i++
      } else if (ch === quote) {
        quote = null
      }
      continue
    }
    if (ch === '"' || ch === "'") {
      quote = ch
    } else if (ch === "(") {
      depth++
    } else if (ch === ")") {
      depth = Math.max(0, depth - 1)
    } else if (ch === ";" && depth === 0) {
      flush(i)
      start = i + 1
    }
  }
  flush(cssText.length)
  return decls
}

function buildStylesheetIndex(): StylesheetIndex {
  const byClass = new Map<string, IndexedRule[]>()
  const bySlot = new Map<string, IndexedRule[]>()
  const byTag = new Map<string, IndexedRule[]>()
  const general: IndexedRule[] = []
  let order = 0

  function addRule(rule: IndexedRule) {
    for (const part of splitSelectorList(rule.selector)) {
      if (!part || isInteractiveOrPseudoSelector(part)) continue
      const single: IndexedRule = { ...rule, selector: part }
      const bucket = extractBucketKey(part)
      if (bucket.kind === "class" && bucket.key) {
        const list = byClass.get(bucket.key)
        if (list) list.push(single)
        else byClass.set(bucket.key, [single])
      } else if (bucket.kind === "slot" && bucket.key) {
        const list = bySlot.get(bucket.key)
        if (list) list.push(single)
        else bySlot.set(bucket.key, [single])
      } else if (bucket.kind === "tag" && bucket.key) {
        const list = byTag.get(bucket.key)
        if (list) list.push(single)
        else byTag.set(bucket.key, [single])
      } else {
        general.push(single)
      }
    }
  }

  function walkRules(
    rules: CSSRuleList,
    parentSelector: string | null,
    activeMedia: string | null,
  ) {
    for (let i = 0; i < rules.length; i++) {
      const rule = rules[i]!
      if (rule instanceof CSSStyleRule) {
        const fullSelector = resolveNestedSelector(parentSelector, rule.selectorText)
        // Parse cssText directly so shorthand var(...) declarations (padding-inline, gap,
        // border-radius, border) are preserved instead of Chrome's blank pending-substitution longhands.
        const decls = parseCssDeclarations(rule.style.cssText)
        if (decls.length > 0) {
          addRule({
            selector: fullSelector,
            media: activeMedia,
            order: order++,
            declarations: decls,
          })
        }
        if (rule.cssRules && rule.cssRules.length > 0) {
          walkRules(rule.cssRules, fullSelector, activeMedia)
        }
      } else if ("cssRules" in rule && rule.cssRules) {
        let nextMedia = activeMedia
        if (typeof CSSMediaRule !== "undefined" && rule instanceof CSSMediaRule) {
          nextMedia = activeMedia ? `${activeMedia} and ${rule.conditionText}` : rule.conditionText
        }
        if (
          typeof CSSSupportsRule !== "undefined" &&
          rule instanceof CSSSupportsRule &&
          typeof CSS !== "undefined" &&
          typeof CSS.supports === "function"
        ) {
          try {
            if (!CSS.supports(rule.conditionText)) continue
          } catch {
            continue
          }
        }
        walkRules(rule.cssRules as CSSRuleList, parentSelector, nextMedia)
      }
    }
  }

  const sheets = document.styleSheets
  for (let i = 0; i < sheets.length; i++) {
    const sheet = sheets[i]!
    try {
      const cssRules = sheet.cssRules
      if (cssRules) walkRules(cssRules, null, null)
    } catch {
      // Skip cross-origin sheets if any exist.
    }
  }

  return {
    sheetCount: sheets.length,
    byClass,
    bySlot,
    byTag,
    general,
  }
}

function getStylesheetIndex(): StylesheetIndex {
  if (typeof document === "undefined") {
    return {
      sheetCount: 0,
      byClass: new Map(),
      bySlot: new Map(),
      byTag: new Map(),
      general: [],
    }
  }
  if (!cachedStylesheetIndex || cachedStylesheetIndex.sheetCount !== document.styleSheets.length) {
    cachedStylesheetIndex = buildStylesheetIndex()
  }
  return cachedStylesheetIndex
}

function safeMatches(element: Element, selector: string): boolean {
  try {
    return element.matches(selector)
  } catch {
    return false
  }
}

export function matchRulesForElement(element: Element): IndexedRule[] {
  const index = getStylesheetIndex()
  const candidates: IndexedRule[] = []

  const slot = element.getAttribute("data-slot")
  if (slot) {
    const list = index.bySlot.get(slot)
    if (list) candidates.push(...list)
  }

  for (const cls of element.classList) {
    const list = index.byClass.get(cls)
    if (list) candidates.push(...list)
  }

  const tagList = index.byTag.get(element.tagName.toLowerCase())
  if (tagList) candidates.push(...tagList)

  candidates.push(...index.general)

  const matched: IndexedRule[] = []
  for (const rule of candidates) {
    if (rule.media && typeof window !== "undefined") {
      try {
        if (!window.matchMedia(rule.media).matches) continue
      } catch {
        continue
      }
    }
    if (safeMatches(element, rule.selector)) {
      matched.push(rule)
    }
  }

  matched.sort((a, b) => a.order - b.order)
  return matched
}

function splitTopLevelComma(input: string): string[] {
  const parts: string[] = []
  let depth = 0
  let start = 0
  for (let i = 0; i < input.length; i++) {
    const ch = input[i]!
    if (ch === "(") depth++
    else if (ch === ")") depth = Math.max(0, depth - 1)
    else if (ch === "," && depth === 0) {
      parts.push(input.slice(start, i).trim())
      start = i + 1
    }
  }
  parts.push(input.slice(start).trim())
  return parts
}

function parseVarCalls(value: string): { name: string; fallback?: string }[] {
  const calls: { name: string; fallback?: string }[] = []
  let i = 0
  while (i < value.length) {
    const idx = value.indexOf("var(", i)
    if (idx === -1) break
    let depth = 1
    let j = idx + 4
    while (j < value.length && depth > 0) {
      if (value[j] === "(") depth++
      else if (value[j] === ")") depth--
      j++
    }
    const inner = value.slice(idx + 4, j - 1).trim()
    const [first, ...rest] = splitTopLevelComma(inner)
    if (first && first.startsWith("--")) {
      calls.push({
        name: first,
        fallback: rest.length > 0 ? rest.join(", ").trim() : undefined,
      })
    }
    i = j
  }
  return calls
}

function isUnsetCssValue(val: string): boolean {
  const t = val.trim()
  return !t || t === "initial" || t === "unset"
}

export function extractActiveVarRefs(value: string, computed: CSSStyleDeclaration): string[] {
  const refs = new Set<string>()
  const visited = new Set<string>()

  function walk(expr: string) {
    const calls = parseVarCalls(expr)
    if (calls.length > 0) {
      for (const call of calls) {
        if (visited.has(call.name)) continue
        visited.add(call.name)
        const live = computed.getPropertyValue(call.name).trim()
        if (call.name.startsWith("--tw-")) {
          if (call.fallback) walk(call.fallback)
          continue
        }
        if (isUnsetCssValue(live) && call.fallback) {
          walk(call.fallback)
        } else {
          refs.add(call.name)
        }
      }
      return
    }
    for (const match of expr.matchAll(
      /(--(?:ui|radius|color|text|spacing|leading|shadow|font|background|foreground|primary|secondary|muted|accent|card|popover|border|input|ring|destructive|danger|success|warning|control|selected|icon|sidebar|chart)[\w-]*)/g,
    )) {
      const name = match[1]
      if (name) refs.add(name)
    }
  }

  walk(value)
  return [...refs]
}

function tokenLayer(name: string, hasLocal: boolean): TokenTraceStep["layer"] {
  if (hasLocal) return "local"
  if (KNOWN_ROLES.has(name) || name === "--radius" || name.startsWith("--ui-")) return "role"
  if (KNOWN_TOKENS.has(name)) return "token"
  if (KNOWN_THEME.has(name)) return "theme"
  return "css"
}

function isTokenInImpact(name: string): boolean {
  return KNOWN_ROLES.has(name) || KNOWN_TOKENS.has(name) || KNOWN_THEME.has(name)
}

export function traceVariableChain(
  startToken: string,
  element: Element,
  computed: CSSStyleDeclaration,
  localVars: Map<string, { value: string; selector: string }>,
  profileMap: Record<string, string>,
  neutralMap?: Record<string, string>,
): TokenTraceStep[] {
  const chain: TokenTraceStep[] = []
  const visited = new Set<string>()

  let current: string | undefined = startToken
  let depth = 0
  while (current && !visited.has(current) && depth < 8) {
    visited.add(current)
    depth++

    const local = localVars.get(current)
    const declared: string =
      local?.value ??
      profileMap[current] ??
      systemMapData.impact.themeValues[current] ??
      systemMapData.base[current] ??
      ""
    const liveVal = computed.getPropertyValue(current).trim()
    const resolved = liveVal || declared || "—"
    const layer = tokenLayer(current, Boolean(local))
    const neutralRaw =
      neutralMap?.[current] ??
      systemMapData.impact.values.neutral?.[current] ??
      systemMapData.base[current]
    const neutralDeclared =
      !local && neutralRaw && declared && neutralRaw.trim() !== declared.trim()
        ? neutralRaw
        : undefined

    chain.push({
      token: current,
      declared: declared || resolved,
      computed: resolved,
      neutralDeclared,
      layer,
      isColor: isColorString(resolved) || isColorString(declared),
      inImpact: isTokenInImpact(current),
    })

    const nextRefs: string[] = declared
      ? extractActiveVarRefs(declared, computed).filter((ref) => !visited.has(ref))
      : []
    current = nextRefs[0]
  }

  return chain
}

export function cleanSelectorDisplay(selector: string): string {
  return selector
    .replace(/:where\(([^)]+)\)/g, "$1")
    .replace(/:is\(([^)]+)\)/g, "$1")
    .replace(/\\/g, "")
    .trim()
}

export function parsePx(val: string): number {
  const num = Number.parseFloat(val)
  return Number.isFinite(num) ? num : 0
}

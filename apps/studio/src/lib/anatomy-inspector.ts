import systemMapData from "virtual:system-map"
import type { ComponentMeta, ComponentPartInfo } from "../../index-component-meta"
import { profileTokens } from "./impact"

export interface BoxRect {
  x: number
  y: number
  width: number
  height: number
}

export interface BoxSides {
  top: number
  right: number
  bottom: number
  left: number
}

export interface GapBand {
  axis: "x" | "y"
  x: number
  y: number
  width: number
  height: number
  value: number
}

export interface DistanceBracket {
  axis: "x" | "y"
  x1: number
  y1: number
  x2: number
  y2: number
  value: number
  label: string
}

export interface ElementGeometry {
  rect: BoxRect
  contentRect: BoxRect
  padding: BoxSides
  margin: BoxSides
  border: BoxSides
  gap: { row: number; column: number }
  gapBands: GapBand[]
  parentRect: BoxRect | null
  distances: DistanceBracket[]
  borderRadius: string
  display: string
  fontSize: string
  lineHeight: string
  fontWeight: string
  fontFamily: string
  color: string
  backgroundColor: string
  borderColor: string
  boxShadow: string
}

export interface TokenTraceStep {
  token: string
  declared: string
  computed: string
  layer: "local" | "role" | "token" | "theme" | "css"
  isColor: boolean
  inImpact: boolean
}

export interface PropertyTrace {
  property: string
  category: "Sizing" | "Spacing" | "Color" | "Radius & Border" | "Typography" | "Effects"
  selector: string
  rawValue: string
  computedValue: string
  isColor: boolean
  tokens: TokenTraceStep[][]
}

export interface LocalVarOverride {
  name: string
  selector: string
  declared: string
  computed: string
  isColor: boolean
  chain: TokenTraceStep[]
}

export type CanvasHighlightTarget =
  | { kind: "padding"; sides: ("top" | "right" | "bottom" | "left")[] }
  | { kind: "gap"; axes: ("row" | "column")[] }
  | { kind: "size"; axes: ("width" | "height")[] }

export interface MetricValueSlot {
  key: string
  label: string
  value: string
  sourceId: string
  colorIndex: number
  canvasTarget?: CanvasHighlightTarget
}

export interface MetricSource {
  id: string
  appliesTo: string[]
  colorIndex: number
  kind: "token" | "formula" | "rule" | "auto"
  label: string
  token?: string
  detail?: string
  canvasTarget?: CanvasHighlightTarget
}

export interface OverviewMetric {
  id: "size" | "padding" | "gap" | "radius" | "type" | "border"
  label: string
  value: string
  accent: "blue" | "emerald" | "orange" | "neutral"
  slots: MetricValueSlot[]
  sources: MetricSource[]
  relatedProperties: string[]
}

export interface ElementInspection {
  tagName: string
  slot: string | null
  partName: string | null
  hooks: string[]
  classes: string[]
  geometry: ElementGeometry
  metrics: OverviewMetric[]
  propertyTraces: PropertyTrace[]
  localOverrides: LocalVarOverride[]
  ancestors: { label: string; slot: string | null; element: Element }[]
}

export interface AnatomyPartSpec {
  label: string
  value: string
  token?: string
  isColor?: boolean
}

export interface DiscoveredPart {
  id: string
  index: number
  element: Element
  name: string
  kind: "component" | "text" | "icon"
  slot: string | null
  hooks: string[]
  rect: BoxRect
  specs: AnatomyPartSpec[]
  metaPart?: ComponentPartInfo
}

export interface CalloutLayout {
  id: string
  index: number
  side: "top" | "bottom" | "left" | "right"
  badgeX: number
  badgeY: number
  anchorX: number
  anchorY: number
  elbowX?: number
  elbowY?: number
}

interface IndexedRule {
  selector: string
  media: string | null
  order: number
  declarations: { prop: string; value: string; important: boolean }[]
}

interface StylesheetIndex {
  sheetCount: number
  byClass: Map<string, IndexedRule[]>
  bySlot: Map<string, IndexedRule[]>
  byTag: Map<string, IndexedRule[]>
  general: IndexedRule[]
}

const RELEVANT_PROPERTIES = new Set([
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

const PROPERTY_CATEGORIES: Record<string, PropertyTrace["category"]> = {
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

const KNOWN_TOKENS = new Set(systemMapData.tokens)
const KNOWN_ROLES = new Set(systemMapData.impact.roles)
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

function matchRulesForElement(element: Element): IndexedRule[] {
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

function extractActiveVarRefs(value: string, computed: CSSStyleDeclaration): string[] {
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

function traceVariableChain(
  startToken: string,
  element: Element,
  computed: CSSStyleDeclaration,
  localVars: Map<string, { value: string; selector: string }>,
  profileMap: Record<string, string>,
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

    chain.push({
      token: current,
      declared: declared || resolved,
      computed: resolved,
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

function cleanSelectorDisplay(selector: string): string {
  return selector
    .replace(/:where\(([^)]+)\)/g, "$1")
    .replace(/:is\(([^)]+)\)/g, "$1")
    .replace(/\\/g, "")
    .trim()
}

function parsePx(val: string): number {
  const num = Number.parseFloat(val)
  return Number.isFinite(num) ? num : 0
}

function formatBorderRadius(style: CSSStyleDeclaration): string {
  const tl = formatPx(parsePx(style.borderTopLeftRadius))
  const tr = formatPx(parsePx(style.borderTopRightRadius))
  const br = formatPx(parsePx(style.borderBottomRightRadius))
  const bl = formatPx(parsePx(style.borderBottomLeftRadius))
  if (tl === tr && tr === br && br === bl) return `${tl}px`
  return `${tl} ${tr} ${br} ${bl}px`
}

function computeGapBands(
  container: Element,
  canvasRect: DOMRect,
  containerRect: BoxRect,
  padding: BoxSides,
  border: BoxSides,
  style: CSSStyleDeclaration,
): GapBand[] {
  const display = style.display
  if (!display.includes("flex") && !display.includes("grid")) return []

  const rowGap = parsePx(style.rowGap)
  const colGap = parsePx(style.columnGap)
  if (rowGap <= 0 && colGap <= 0) return []

  const children: BoxRect[] = []
  for (const node of container.childNodes) {
    if (node.nodeType === Node.ELEMENT_NODE) {
      const child = node as Element
      const cs = getComputedStyle(child)
      if (cs.display === "none" || cs.visibility === "hidden") continue
      if (cs.position === "absolute" || cs.position === "fixed") continue
      const r = child.getBoundingClientRect()
      if (r.width > 0.5 && r.height > 0.5) {
        children.push({
          x: r.left - canvasRect.left,
          y: r.top - canvasRect.top,
          width: r.width,
          height: r.height,
        })
      }
    } else if (node.nodeType === Node.TEXT_NODE && node.textContent?.trim()) {
      const range = document.createRange()
      range.selectNodeContents(node)
      const r = range.getBoundingClientRect()
      if (r.width > 0.5 && r.height > 0.5) {
        children.push({
          x: r.left - canvasRect.left,
          y: r.top - canvasRect.top,
          width: r.width,
          height: r.height,
        })
      }
    }
  }

  if (children.length < 2) return []

  const innerTop = containerRect.y + border.top + padding.top
  const innerBottom = containerRect.y + containerRect.height - border.bottom - padding.bottom
  const innerLeft = containerRect.x + border.left + padding.left
  const innerRight = containerRect.x + containerRect.width - border.right - padding.right

  const bands: GapBand[] = []
  const seen = new Set<string>()

  // Horizontal gaps between horizontally adjacent children on overlapping rows
  if (colGap > 0) {
    const sortedX = [...children].sort((a, b) => a.x - b.x || a.y - b.y)
    for (let i = 0; i < sortedX.length; i++) {
      const a = sortedX[i]!
      let nearestRight: BoxRect | null = null
      let bestDist = Infinity
      for (let j = 0; j < sortedX.length; j++) {
        if (i === j) continue
        const b = sortedX[j]!
        const yOverlap = Math.min(a.y + a.height, b.y + b.height) - Math.max(a.y, b.y)
        if (yOverlap <= 1) continue
        const dist = b.x - (a.x + a.width)
        if (dist >= Math.max(0.5, colGap - 2) && dist <= colGap + 2.5 && dist < bestDist) {
          bestDist = dist
          nearestRight = b
        }
      }
      if (nearestRight) {
        const x = a.x + a.width
        const w = nearestRight.x - x
        const key = `x:${Math.round(x)}:${Math.round(w)}`
        if (!seen.has(key)) {
          seen.add(key)
          bands.push({
            axis: "x",
            x,
            y: innerTop,
            width: w,
            height: Math.max(0, innerBottom - innerTop),
            value: Math.round(w * 10) / 10,
          })
        }
      }
    }
  }

  // Vertical gaps between vertically adjacent children in overlapping columns
  if (rowGap > 0) {
    const sortedY = [...children].sort((a, b) => a.y - b.y || a.x - b.x)
    for (let i = 0; i < sortedY.length; i++) {
      const a = sortedY[i]!
      let nearestBelow: BoxRect | null = null
      let bestDist = Infinity
      for (let j = 0; j < sortedY.length; j++) {
        if (i === j) continue
        const b = sortedY[j]!
        const xOverlap = Math.min(a.x + a.width, b.x + b.width) - Math.max(a.x, b.x)
        if (xOverlap <= 1) continue
        const dist = b.y - (a.y + a.height)
        if (dist >= Math.max(0.5, rowGap - 2) && dist <= rowGap + 2.5 && dist < bestDist) {
          bestDist = dist
          nearestBelow = b
        }
      }
      if (nearestBelow) {
        const y = a.y + a.height
        const h = nearestBelow.y - y
        const key = `y:${Math.round(y)}:${Math.round(h)}`
        if (!seen.has(key)) {
          seen.add(key)
          bands.push({
            axis: "y",
            x: innerLeft,
            y,
            width: Math.max(0, innerRight - innerLeft),
            height: h,
            value: Math.round(h * 10) / 10,
          })
        }
      }
    }
  }

  return bands.slice(0, 6)
}

export function measureElementGeometry(
  element: Element,
  canvasEl: Element,
  specimenRoot: Element,
): ElementGeometry {
  const canvasRect = canvasEl.getBoundingClientRect()
  const raw = element.getBoundingClientRect()
  const style = getComputedStyle(element)

  const rect: BoxRect = {
    x: raw.left - canvasRect.left,
    y: raw.top - canvasRect.top,
    width: raw.width,
    height: raw.height,
  }

  const padding: BoxSides = {
    top: parsePx(style.paddingTop),
    right: parsePx(style.paddingRight),
    bottom: parsePx(style.paddingBottom),
    left: parsePx(style.paddingLeft),
  }

  const margin: BoxSides = {
    top: parsePx(style.marginTop),
    right: parsePx(style.marginRight),
    bottom: parsePx(style.marginBottom),
    left: parsePx(style.marginLeft),
  }

  const border: BoxSides = {
    top: parsePx(style.borderTopWidth),
    right: parsePx(style.borderRightWidth),
    bottom: parsePx(style.borderBottomWidth),
    left: parsePx(style.borderLeftWidth),
  }

  const contentRect: BoxRect = {
    x: rect.x + border.left + padding.left,
    y: rect.y + border.top + padding.top,
    width: Math.max(0, rect.width - border.left - border.right - padding.left - padding.right),
    height: Math.max(0, rect.height - border.top - border.bottom - padding.top - padding.bottom),
  }

  const rowGap = parsePx(style.rowGap)
  const colGap = parsePx(style.columnGap)
  const gapBands = computeGapBands(element, canvasRect, rect, padding, border, style)

  // Parent / nearest-sibling distance brackets (when hovering a child inside the specimen)
  let parentRect: BoxRect | null = null
  const distances: DistanceBracket[] = []
  const parent = element.parentElement
  if (parent && parent !== specimenRoot && specimenRoot.contains(parent)) {
    const pr = parent.getBoundingClientRect()
    parentRect = {
      x: pr.left - canvasRect.left,
      y: pr.top - canvasRect.top,
      width: pr.width,
      height: pr.height,
    }

    // Collect visible siblings so distance brackets stop at the nearest sibling instead of crossing through it
    const siblings: BoxRect[] = []
    for (const sib of parent.children) {
      if (sib === element) continue
      const cs = getComputedStyle(sib)
      if (cs.display === "none" || cs.visibility === "hidden") continue
      const sr = sib.getBoundingClientRect()
      if (sr.width < 1 || sr.height < 1) continue
      siblings.push({
        x: sr.left - canvasRect.left,
        y: sr.top - canvasRect.top,
        width: sr.width,
        height: sr.height,
      })
    }

    let leftEdge = parentRect.x
    let rightEdge = parentRect.x + parentRect.width
    let topEdge = parentRect.y
    let bottomEdge = parentRect.y + parentRect.height

    for (const sib of siblings) {
      const yOverlap = Math.min(rect.y + rect.height, sib.y + sib.height) - Math.max(rect.y, sib.y)
      if (yOverlap > 2) {
        if (sib.x + sib.width <= rect.x + 1 && sib.x + sib.width > leftEdge) {
          leftEdge = sib.x + sib.width
        }
        if (sib.x >= rect.x + rect.width - 1 && sib.x < rightEdge) {
          rightEdge = sib.x
        }
      }
      const xOverlap = Math.min(rect.x + rect.width, sib.x + sib.width) - Math.max(rect.x, sib.x)
      if (xOverlap > 2) {
        if (sib.y + sib.height <= rect.y + 1 && sib.y + sib.height > topEdge) {
          topEdge = sib.y + sib.height
        }
        if (sib.y >= rect.y + rect.height - 1 && sib.y < bottomEdge) {
          bottomEdge = sib.y
        }
      }
    }

    const midY = rect.y + rect.height / 2
    // Offset vertical distance brackets away from the horizontal center so they never collide with the width pill
    const vertX = rect.x + Math.min(28, rect.width * 0.22)
    const leftDist = rect.x - leftEdge
    const rightDist = rightEdge - (rect.x + rect.width)
    const topDist = rect.y - topEdge
    const bottomDist = bottomEdge - (rect.y + rect.height)

    if (leftDist >= 2 && leftDist <= 96) {
      distances.push({
        axis: "x",
        x1: leftEdge,
        y1: midY,
        x2: rect.x,
        y2: midY,
        value: leftDist,
        label: formatPx(leftDist),
      })
    }
    if (rightDist >= 2 && rightDist <= 96) {
      distances.push({
        axis: "x",
        x1: rect.x + rect.width,
        y1: midY,
        x2: rightEdge,
        y2: midY,
        value: rightDist,
        label: formatPx(rightDist),
      })
    }
    if (topDist >= 2 && topDist <= 96) {
      distances.push({
        axis: "y",
        x1: vertX,
        y1: topEdge,
        x2: vertX,
        y2: rect.y,
        value: topDist,
        label: formatPx(topDist),
      })
    }
    if (bottomDist >= 2 && bottomDist <= 96) {
      distances.push({
        axis: "y",
        x1: vertX,
        y1: rect.y + rect.height,
        x2: vertX,
        y2: bottomEdge,
        value: bottomDist,
        label: formatPx(bottomDist),
      })
    }
  }

  return {
    rect,
    contentRect,
    padding,
    margin,
    border,
    gap: { row: rowGap, column: colGap },
    gapBands,
    parentRect,
    distances,
    borderRadius: formatBorderRadius(style),
    display: style.display,
    fontSize: style.fontSize,
    lineHeight: style.lineHeight,
    fontWeight: style.fontWeight,
    fontFamily: style.fontFamily.split(",")[0]?.replace(/["']/g, "").trim() || style.fontFamily,
    color: style.color,
    backgroundColor: style.backgroundColor,
    borderColor: style.borderTopColor,
    boxShadow: style.boxShadow,
  }
}

export function resolvePartName(element: Element, meta?: ComponentMeta): string | null {
  const slot = element.getAttribute("data-slot") ?? element.getAttribute("data-sidebar")
  if (slot && meta) {
    const match = meta.parts.find((part) => part.slots.includes(slot))
    if (match) return match.name
  }
  if (slot) {
    return slot
      .split("-")
      .map((s) => (s ? s[0]!.toUpperCase() + s.slice(1) : ""))
      .join("")
  }
  if (element.tagName.toLowerCase() === "svg") return "Icon"
  return null
}

export function inspectElement(
  element: Element,
  canvasEl: Element,
  specimenRoot: Element,
  system: string,
  dark: boolean,
  meta?: ComponentMeta,
): ElementInspection {
  const geometry = measureElementGeometry(element, canvasEl, specimenRoot)
  const computed = getComputedStyle(element)
  const dpr = typeof window !== "undefined" ? window.devicePixelRatio || 1 : 1
  const profileMap = {
    ...systemMapData.impact.themeValues,
    ...profileTokens(systemMapData, system, dark, dpr),
  }

  // Collect scoped custom properties from ancestors up to specimenRoot, then the element itself
  const chainEls: Element[] = []
  let cur: Element | null = element
  while (cur && specimenRoot.contains(cur) && cur !== specimenRoot) {
    chainEls.unshift(cur)
    cur = cur.parentElement
  }

  const localVars = new Map<string, { value: string; selector: string; onSelf: boolean }>()
  for (const el of chainEls) {
    const isSelf = el === element
    const matched = matchRulesForElement(el)
    for (const rule of matched) {
      for (const decl of rule.declarations) {
        if (decl.prop.startsWith("--") && !decl.prop.startsWith("--tw-")) {
          localVars.set(decl.prop, {
            value: decl.value,
            selector: cleanSelectorDisplay(rule.selector),
            onSelf: isSelf,
          })
        }
      }
    }
    if (el instanceof HTMLElement) {
      for (let i = 0; i < el.style.length; i++) {
        const prop = el.style[i]!
        if (prop.startsWith("--") && !prop.startsWith("--tw-")) {
          localVars.set(prop, {
            value: el.style.getPropertyValue(prop).trim(),
            selector: "inline style",
            onSelf: isSelf,
          })
        }
      }
    }
  }

  // Match CSS declarations directly on the hovered element
  const selfRules = matchRulesForElement(element)
  const winningProp = new Map<string, { selector: string; value: string; important: boolean }>()

  for (const rule of selfRules) {
    for (const decl of rule.declarations) {
      if (decl.prop.startsWith("--")) continue
      const existing = winningProp.get(decl.prop)
      if (!existing || decl.important || !existing.important) {
        winningProp.set(decl.prop, {
          selector: cleanSelectorDisplay(rule.selector),
          value: decl.value,
          important: decl.important,
        })
      }
    }
  }

  const hasVisibleBorder =
    geometry.border.top > 0 ||
    geometry.border.right > 0 ||
    geometry.border.bottom > 0 ||
    geometry.border.left > 0
  const hasVisibleOutline = computed.outlineStyle !== "none" && parsePx(computed.outlineWidth) > 0

  const propertyTraces: PropertyTrace[] = []
  for (const [prop, info] of winningProp.entries()) {
    // Skip inactive universal reset rules (e.g. `* { margin: 0; padding: 0; border: 0 solid; border-color: var(--border); outline-color: ... }`)
    if (info.selector === "*") {
      if (prop === "outline-color" && !hasVisibleOutline) continue
      if (
        prop === "border-color" &&
        (!hasVisibleBorder || computed.borderTopColor === "rgba(0, 0, 0, 0)")
      ) {
        continue
      }
      if (/^0(?:px)?(?:\s+solid)?$/i.test(info.value.trim())) continue
    }
    if (prop === "outline-color" && !hasVisibleOutline) continue

    const refs = extractActiveVarRefs(info.value, computed)
    const computedVal = computed.getPropertyValue(prop).trim()
    if (refs.length === 0) {
      if (
        !computedVal ||
        computedVal === "0px" ||
        computedVal === "none" ||
        computedVal === "normal" ||
        computedVal === "auto" ||
        computedVal === "rgba(0, 0, 0, 0)"
      ) {
        continue
      }
      if (
        ![
          "height",
          "min-height",
          "width",
          "padding",
          "padding-inline",
          "padding-block",
          "padding-top",
          "padding-right",
          "padding-bottom",
          "padding-left",
          "gap",
          "row-gap",
          "column-gap",
          "border",
          "border-width",
          "border-radius",
          "font-size",
          "font-weight",
          "line-height",
        ].includes(prop)
      ) {
        continue
      }
    }

    const tokenChains = refs.map((ref) =>
      traceVariableChain(ref, element, computed, localVars, profileMap),
    )

    const isColor =
      prop.includes("color") ||
      prop === "background" ||
      isColorString(computedVal) ||
      tokenChains.some((chain) => chain.some((step) => step.isColor))

    propertyTraces.push({
      property: prop,
      category: PROPERTY_CATEGORIES[prop] ?? "Sizing",
      selector: info.selector,
      rawValue: info.value,
      computedValue: computedVal || info.value,
      isColor,
      tokens: tokenChains,
    })
  }

  const categoryOrder: Record<PropertyTrace["category"], number> = {
    Sizing: 0,
    Spacing: 1,
    Color: 2,
    "Radius & Border": 3,
    Typography: 4,
    Effects: 5,
  }
  propertyTraces.sort(
    (a, b) =>
      (b.tokens.length > 0 ? 1 : 0) - (a.tokens.length > 0 ? 1 : 0) ||
      categoryOrder[a.category] - categoryOrder[b.category] ||
      a.property.localeCompare(b.property),
  )

  const localOverrides: LocalVarOverride[] = []
  for (const [name, entry] of localVars.entries()) {
    if (!entry.onSelf) continue
    if (!name.startsWith("--ui-") && !KNOWN_TOKENS.has(name) && !KNOWN_ROLES.has(name)) continue
    const liveVal = computed.getPropertyValue(name).trim() || entry.value
    localOverrides.push({
      name,
      selector: entry.selector,
      declared: entry.value,
      computed: liveVal,
      isColor: isColorString(liveVal) || isColorString(entry.value),
      chain: traceVariableChain(name, element, computed, localVars, profileMap),
    })
  }

  const slot = element.getAttribute("data-slot") ?? element.getAttribute("data-sidebar")
  const classes = [...element.classList]
  const hooks = classes.filter((cls) => cls.startsWith("ui-")).map((cls) => `.${cls}`)

  const ancestors = chainEls.map((el) => {
    const elSlot = el.getAttribute("data-slot") ?? el.getAttribute("data-sidebar")
    const resolved = resolvePartName(el, meta)
    return {
      label: resolved ?? `<${el.tagName.toLowerCase()}>`,
      slot: elSlot,
      element: el,
    }
  })

  const metrics = buildOverviewMetrics(
    geometry,
    propertyTraces,
    selfRules,
    element,
    computed,
    localVars,
    profileMap,
    ancestors,
  )

  return {
    tagName: element.tagName.toLowerCase(),
    slot,
    partName: resolvePartName(element, meta),
    hooks,
    classes,
    geometry,
    metrics,
    propertyTraces,
    localOverrides,
    ancestors,
  }
}

function formatSidesCompact(sides: BoxSides): string {
  const { top, right, bottom, left } = sides
  if (top === 0 && right === 0 && bottom === 0 && left === 0) return "0"
  if (top === right && right === bottom && bottom === left) return `${formatPx(top)}px`
  if (top === bottom && left === right) return `${formatPx(top)}px ${formatPx(right)}px`
  return `${formatPx(top)} ${formatPx(right)} ${formatPx(bottom)} ${formatPx(left)}px`
}

function primaryTokenFromTrace(trace?: PropertyTrace): TokenTraceStep | null {
  if (!trace || trace.tokens.length === 0) return null
  for (const chain of trace.tokens) {
    const publicStep = chain.find((s) => s.inImpact)
    if (publicStep) return publicStep
  }
  return trace.tokens[0]?.[0] ?? null
}

function shortenCalcExpr(raw: string): string {
  return raw.replace(/var\((--[\w-]+)(?:,\s*[^)]+)?\)/g, "$1").trim()
}

function splitCssSpaceValues(input: string): string[] {
  const tokens: string[] = []
  let depth = 0
  let start = -1
  for (let i = 0; i < input.length; i++) {
    const ch = input[i]!
    if (ch === "(") {
      if (start === -1) start = i
      depth++
    } else if (ch === ")") {
      depth = Math.max(0, depth - 1)
    } else if (/\s/.test(ch) && depth === 0) {
      if (start !== -1) {
        tokens.push(input.slice(start, i))
        start = -1
      }
    } else if (start === -1) {
      start = i
    }
  }
  if (start !== -1) tokens.push(input.slice(start))
  return tokens
}

function expandFourSideShorthand(raw: string): [string, string, string, string] | null {
  const vals = splitCssSpaceValues(raw.split("/")[0]?.trim() ?? "")
  if (vals.length === 1) return [vals[0]!, vals[0]!, vals[0]!, vals[0]!]
  if (vals.length === 2) return [vals[0]!, vals[1]!, vals[0]!, vals[1]!]
  if (vals.length === 3) return [vals[0]!, vals[1]!, vals[2]!, vals[1]!]
  if (vals.length >= 4) return [vals[0]!, vals[1]!, vals[2]!, vals[3]!]
  return null
}

function expandTwoValueShorthand(raw: string): [string, string] | null {
  const vals = splitCssSpaceValues(raw.trim())
  if (vals.length === 1) return [vals[0]!, vals[0]!]
  if (vals.length >= 2) return [vals[0]!, vals[1]!]
  return null
}

interface RawExprSource {
  raw: string
  selector: string
}

interface ResolvedExprInfo {
  sig: string
  kind: MetricSource["kind"]
  label: string
  token?: string
  detail?: string
}

function describeRawExpr(
  entry: RawExprSource | null | undefined,
  computedPx: string,
  element: Element,
  computed: CSSStyleDeclaration,
  localVars: Map<string, { value: string; selector: string }>,
  profileMap: Record<string, string>,
): ResolvedExprInfo {
  if (!entry) {
    return {
      sig: `auto:${computedPx}`,
      kind: "auto",
      label: computedPx === "0px" ? "unset" : computedPx,
    }
  }
  const refs = extractActiveVarRefs(entry.raw, computed)
  const chains = refs.map((ref) =>
    traceVariableChain(ref, element, computed, localVars, profileMap),
  )
  let primary: TokenTraceStep | null = null
  for (const chain of chains) {
    const pub = chain.find((s) => s.inImpact)
    if (pub) {
      primary = pub
      break
    }
  }
  if (!primary) primary = chains[0]?.[0] ?? null

  const hasCalc = /\b(?:calc|min|max|clamp)\(/.test(entry.raw)
  if (hasCalc) {
    const short = shortenCalcExpr(entry.raw)
    return {
      sig: `formula:${short}`,
      kind: "formula",
      label: short,
      token: primary?.inImpact ? primary.token : undefined,
      detail: computedPx !== short ? computedPx : undefined,
    }
  }
  if (primary) {
    const chain = chains.find((c) => c.includes(primary))
    const terminal = chain?.[chain.length - 1]
    const detail =
      terminal && terminal.token !== primary.token
        ? `→ ${terminal.token} (${terminal.computed})`
        : computedPx || primary.computed
    return {
      sig: `token:${primary.token}`,
      kind: "token",
      label: primary.token,
      token: primary.inImpact ? primary.token : undefined,
      detail,
    }
  }
  return {
    sig: `rule:${entry.raw}:${entry.selector}`,
    kind: "rule",
    label: entry.raw,
    detail: entry.selector,
  }
}

function sourceInfoFromTrace(trace: PropertyTrace | undefined): ResolvedExprInfo | null {
  if (!trace) return null
  const primary = primaryTokenFromTrace(trace)
  const hasCalc = /\b(?:calc|min|max|clamp)\(/.test(trace.rawValue)
  if (hasCalc) {
    const short = shortenCalcExpr(trace.rawValue)
    return {
      sig: `formula:${short}`,
      kind: "formula",
      label: short,
      token: primary?.inImpact ? primary.token : undefined,
      detail: trace.computedValue !== trace.rawValue ? trace.computedValue : undefined,
    }
  }
  if (primary) {
    const chain = trace.tokens.find((c) => c.includes(primary))
    const terminal = chain?.[chain.length - 1]
    const detail =
      terminal && terminal.token !== primary.token
        ? `→ ${terminal.token} (${terminal.computed})`
        : primary.computed
    return {
      sig: `token:${primary.token}`,
      kind: "token",
      label: primary.token,
      token: primary.inImpact ? primary.token : undefined,
      detail,
    }
  }
  return {
    sig: `rule:${trace.rawValue}:${trace.selector}`,
    kind: "rule",
    label: trace.rawValue,
    detail: trace.selector,
  }
}

function buildOverviewMetrics(
  geometry: ElementGeometry,
  traces: PropertyTrace[],
  selfRules: IndexedRule[],
  element: Element,
  computed: CSSStyleDeclaration,
  localVars: Map<string, { value: string; selector: string }>,
  profileMap: Record<string, string>,
  ancestors: { label: string; slot: string | null; element: Element }[],
): OverviewMetric[] {
  const byProp = new Map(traces.map((t) => [t.property, t]))
  const findFirst = (props: string[]) => props.map((p) => byProp.get(p)).find(Boolean)
  const isRtl = computed.direction === "rtl"

  // Walk selfRules in cascade order to resolve winning raw expression per physical side/axis
  const padSide: Record<"top" | "right" | "bottom" | "left", RawExprSource | null> = {
    top: null,
    right: null,
    bottom: null,
    left: null,
  }
  const gapAxis: Record<"row" | "column", RawExprSource | null> = {
    row: null,
    column: null,
  }
  const radiusCorner: Record<"tl" | "tr" | "br" | "bl", RawExprSource | null> = {
    tl: null,
    tr: null,
    br: null,
    bl: null,
  }
  const borderSide: Record<"top" | "right" | "bottom" | "left", RawExprSource | null> = {
    top: null,
    right: null,
    bottom: null,
    left: null,
  }

  for (const rule of selfRules) {
    const sel = cleanSelectorDisplay(rule.selector)
    for (const decl of rule.declarations) {
      if (sel === "*" && /^0(?:px)?(?:\s+solid)?$/i.test(decl.value.trim())) continue
      const p = decl.prop
      const v = decl.value

      // Padding shorthands & longhands
      if (p === "padding") {
        const exp = expandFourSideShorthand(v)
        if (exp) {
          padSide.top = { raw: exp[0], selector: sel }
          padSide.right = { raw: exp[1], selector: sel }
          padSide.bottom = { raw: exp[2], selector: sel }
          padSide.left = { raw: exp[3], selector: sel }
        }
      } else if (p === "padding-block") {
        const exp = expandTwoValueShorthand(v)
        if (exp) {
          padSide.top = { raw: exp[0], selector: sel }
          padSide.bottom = { raw: exp[1], selector: sel }
        }
      } else if (p === "padding-inline") {
        const exp = expandTwoValueShorthand(v)
        if (exp) {
          padSide.left = { raw: isRtl ? exp[1] : exp[0], selector: sel }
          padSide.right = { raw: isRtl ? exp[0] : exp[1], selector: sel }
        }
      } else if (p === "padding-top" || p === "padding-block-start") {
        padSide.top = { raw: v, selector: sel }
      } else if (p === "padding-bottom" || p === "padding-block-end") {
        padSide.bottom = { raw: v, selector: sel }
      } else if (p === "padding-left") {
        padSide.left = { raw: v, selector: sel }
      } else if (p === "padding-right") {
        padSide.right = { raw: v, selector: sel }
      } else if (p === "padding-inline-start") {
        padSide[isRtl ? "right" : "left"] = { raw: v, selector: sel }
      } else if (p === "padding-inline-end") {
        padSide[isRtl ? "left" : "right"] = { raw: v, selector: sel }
      }

      // Gap shorthands & longhands
      if (p === "gap") {
        const exp = expandTwoValueShorthand(v)
        if (exp) {
          gapAxis.row = { raw: exp[0], selector: sel }
          gapAxis.column = { raw: exp[1], selector: sel }
        }
      } else if (p === "row-gap") {
        gapAxis.row = { raw: v, selector: sel }
      } else if (p === "column-gap") {
        gapAxis.column = { raw: v, selector: sel }
      }

      // Radius shorthands & longhands
      if (p === "border-radius") {
        const exp = expandFourSideShorthand(v)
        if (exp) {
          radiusCorner.tl = { raw: exp[0], selector: sel }
          radiusCorner.tr = { raw: exp[1], selector: sel }
          radiusCorner.br = { raw: exp[2], selector: sel }
          radiusCorner.bl = { raw: exp[3], selector: sel }
        }
      } else if (p === "border-top-left-radius") {
        radiusCorner.tl = { raw: v, selector: sel }
      } else if (p === "border-top-right-radius") {
        radiusCorner.tr = { raw: v, selector: sel }
      } else if (p === "border-bottom-right-radius") {
        radiusCorner.br = { raw: v, selector: sel }
      } else if (p === "border-bottom-left-radius") {
        radiusCorner.bl = { raw: v, selector: sel }
      } else if (p === "border-start-start-radius") {
        radiusCorner[isRtl ? "tr" : "tl"] = { raw: v, selector: sel }
      } else if (p === "border-start-end-radius") {
        radiusCorner[isRtl ? "tl" : "tr"] = { raw: v, selector: sel }
      } else if (p === "border-end-start-radius") {
        radiusCorner[isRtl ? "br" : "bl"] = { raw: v, selector: sel }
      } else if (p === "border-end-end-radius") {
        radiusCorner[isRtl ? "bl" : "br"] = { raw: v, selector: sel }
      }

      // Border width shorthands & longhands
      if (p === "border" || p === "border-width") {
        const src = { raw: v, selector: sel }
        borderSide.top = src
        borderSide.right = src
        borderSide.bottom = src
        borderSide.left = src
      } else if (p === "border-top-width") {
        borderSide.top = { raw: v, selector: sel }
      } else if (p === "border-right-width") {
        borderSide.right = { raw: v, selector: sel }
      } else if (p === "border-bottom-width") {
        borderSide.bottom = { raw: v, selector: sel }
      } else if (p === "border-left-width") {
        borderSide.left = { raw: v, selector: sel }
      }
    }
  }

  // 1. SIZE (Width & Height)
  const sizeSlots: MetricValueSlot[] = []
  const sizeSources: MetricSource[] = []
  const wTrace = findFirst(["width", "max-width", "min-width"])
  const hTrace = findFirst(["height", "min-height", "max-height"])

  const wInfo = sourceInfoFromTrace(wTrace)
  const padX = geometry.padding.left + geometry.padding.right
  const bdrX = geometry.border.left + geometry.border.right
  const wAutoParts = [`${formatPx(geometry.contentRect.width)} content`]
  if (padX > 0) wAutoParts.push(`${formatPx(padX)} pad`)
  if (bdrX > 0) wAutoParts.push(`${formatPx(bdrX)} bdr`)

  sizeSources.push({
    id: "size-w",
    appliesTo: ["W"],
    colorIndex: wInfo ? 0 : -1,
    kind: wInfo?.kind ?? "auto",
    label: wInfo?.label ?? "auto",
    token: wInfo?.token,
    detail: wInfo?.detail ?? wAutoParts.join(" + "),
    canvasTarget: { kind: "size", axes: ["width"] },
  })
  sizeSlots.push({
    key: "w",
    label: "W",
    value: `${formatPx(geometry.rect.width)}`,
    sourceId: "size-w",
    colorIndex: wInfo ? 0 : -1,
    canvasTarget: { kind: "size", axes: ["width"] },
  })

  const hInfo = sourceInfoFromTrace(hTrace)
  const padY = geometry.padding.top + geometry.padding.bottom
  const bdrY = geometry.border.top + geometry.border.bottom
  const hAutoParts = [`${formatPx(geometry.contentRect.height)} content`]
  if (padY > 0) hAutoParts.push(`${formatPx(padY)} pad`)
  if (bdrY > 0) hAutoParts.push(`${formatPx(bdrY)} bdr`)

  const hColorIdx = hInfo ? (wInfo ? 1 : 0) : -1
  sizeSources.push({
    id: "size-h",
    appliesTo: ["H"],
    colorIndex: hColorIdx,
    kind: hInfo?.kind ?? "auto",
    label: hInfo?.label ?? "auto",
    token: hInfo?.token,
    detail: hInfo?.detail ?? hAutoParts.join(" + "),
    canvasTarget: { kind: "size", axes: ["height"] },
  })
  sizeSlots.push({
    key: "h",
    label: "H",
    value: `${formatPx(geometry.rect.height)}`,
    sourceId: "size-h",
    colorIndex: hColorIdx,
    canvasTarget: { kind: "size", axes: ["height"] },
  })

  // 2. PADDING (Per-side resolution + grouping so every value maps unambiguously to its token)
  const hasPadding =
    geometry.padding.top > 0 ||
    geometry.padding.right > 0 ||
    geometry.padding.bottom > 0 ||
    geometry.padding.left > 0

  const padSlots: MetricValueSlot[] = []
  const padSources: MetricSource[] = []

  if (!hasPadding) {
    padSlots.push({ key: "all", label: "ALL", value: "0", sourceId: "pad-none", colorIndex: -1 })
    padSources.push({
      id: "pad-none",
      appliesTo: ["ALL"],
      colorIndex: -1,
      kind: "auto",
      label: "none",
    })
  } else {
    const sides: ("top" | "right" | "bottom" | "left")[] = ["top", "right", "bottom", "left"]
    const sideShort: Record<"top" | "right" | "bottom" | "left", string> = {
      top: "T",
      right: "R",
      bottom: "B",
      left: "L",
    }
    const resolvedSides = sides.map((side) => {
      const px = `${formatPx(geometry.padding[side])}px`
      const info = describeRawExpr(
        geometry.padding[side] > 0 ? padSide[side] : null,
        px,
        element,
        computed,
        localVars,
        profileMap,
      )
      return { side, short: sideShort[side], val: geometry.padding[side], px, info }
    })

    const allSame = resolvedSides.every(
      (s) => s.val === resolvedSides[0]!.val && s.info.sig === resolvedSides[0]!.info.sig,
    )
    const pairsSame =
      !allSame &&
      resolvedSides[0]!.val === resolvedSides[2]!.val &&
      resolvedSides[0]!.info.sig === resolvedSides[2]!.info.sig &&
      resolvedSides[1]!.val === resolvedSides[3]!.val &&
      resolvedSides[1]!.info.sig === resolvedSides[3]!.info.sig

    if (allSame) {
      const first = resolvedSides[0]!
      const srcId = "pad-all"
      const cIdx = first.info.kind === "auto" ? -1 : 0
      const target: CanvasHighlightTarget = {
        kind: "padding",
        sides: ["top", "right", "bottom", "left"],
      }
      padSlots.push({
        key: "all",
        label: "ALL",
        value: first.px,
        sourceId: srcId,
        colorIndex: cIdx,
        canvasTarget: target,
      })
      padSources.push({
        id: srcId,
        appliesTo: ["T", "R", "B", "L"],
        colorIndex: cIdx,
        kind: first.info.kind,
        label: first.info.label,
        token: first.info.token,
        detail: first.info.detail,
        canvasTarget: target,
      })
    } else if (pairsSame) {
      const tb = resolvedSides[0]!
      const lr = resolvedSides[1]!
      let nextColor = 0
      const tbColor = tb.val > 0 && tb.info.kind !== "auto" ? nextColor++ : -1
      const lrColor = lr.val > 0 && lr.info.kind !== "auto" ? nextColor++ : -1
      const tbTarget: CanvasHighlightTarget = { kind: "padding", sides: ["top", "bottom"] }
      const lrTarget: CanvasHighlightTarget = { kind: "padding", sides: ["left", "right"] }

      padSlots.push(
        {
          key: "tb",
          label: "T/B",
          value: `${formatPx(tb.val)}`,
          sourceId: "pad-tb",
          colorIndex: tbColor,
          canvasTarget: tb.val > 0 ? tbTarget : undefined,
        },
        {
          key: "lr",
          label: "L/R",
          value: `${formatPx(lr.val)}`,
          sourceId: "pad-lr",
          colorIndex: lrColor,
          canvasTarget: lr.val > 0 ? lrTarget : undefined,
        },
      )
      if (lr.val > 0) {
        padSources.push({
          id: "pad-lr",
          appliesTo: ["L", "R"],
          colorIndex: lrColor,
          kind: lr.info.kind,
          label: lr.info.label,
          token: lr.info.token,
          detail: lr.info.detail,
          canvasTarget: lrTarget,
        })
      }
      padSources.push({
        id: "pad-tb",
        appliesTo: ["T", "B"],
        colorIndex: tbColor,
        kind: tb.val === 0 ? "auto" : tb.info.kind,
        label: tb.val === 0 ? "0px" : tb.info.label,
        token: tb.val === 0 ? undefined : tb.info.token,
        detail: tb.val === 0 ? undefined : tb.info.detail,
        canvasTarget: tb.val > 0 ? tbTarget : undefined,
      })
    } else {
      // Group 4 distinct sides by exact source signature
      const groupBySig = new Map<
        string,
        {
          id: string
          colorIndex: number
          sides: ("top" | "right" | "bottom" | "left")[]
          shorts: string[]
          info: ResolvedExprInfo
          hasValue: boolean
        }
      >()
      let nextColor = 0
      for (const item of resolvedSides) {
        let grp = groupBySig.get(item.info.sig)
        if (!grp) {
          const isActive = item.val > 0 && item.info.kind !== "auto"
          grp = {
            id: `pad-g-${groupBySig.size}`,
            colorIndex: isActive ? nextColor++ : -1,
            sides: [],
            shorts: [],
            info: item.info,
            hasValue: item.val > 0,
          }
          groupBySig.set(item.info.sig, grp)
        }
        grp.sides.push(item.side)
        grp.shorts.push(item.short)
        if (item.val > 0) grp.hasValue = true
      }

      for (const item of resolvedSides) {
        const grp = groupBySig.get(item.info.sig)!
        padSlots.push({
          key: item.side,
          label: item.short,
          value: `${formatPx(item.val)}`,
          sourceId: grp.id,
          colorIndex: grp.colorIndex,
          canvasTarget: item.val > 0 ? { kind: "padding", sides: [item.side] } : undefined,
        })
      }

      for (const grp of groupBySig.values()) {
        padSources.push({
          id: grp.id,
          appliesTo: grp.shorts,
          colorIndex: grp.colorIndex,
          kind: grp.hasValue ? grp.info.kind : "auto",
          label: grp.hasValue ? grp.info.label : "0px",
          token: grp.hasValue ? grp.info.token : undefined,
          detail: grp.hasValue ? grp.info.detail : undefined,
          canvasTarget: grp.hasValue ? { kind: "padding", sides: grp.sides } : undefined,
        })
      }
    }
  }

  // 3. GAP (Row & Column resolved individually and grouped if identical)
  const hasGap = geometry.gap.row > 0 || geometry.gap.column > 0
  const gapSlots: MetricValueSlot[] = []
  const gapSources: MetricSource[] = []

  if (!hasGap) {
    gapSlots.push({ key: "none", label: "GAP", value: "—", sourceId: "gap-none", colorIndex: -1 })
    gapSources.push({
      id: "gap-none",
      appliesTo: ["GAP"],
      colorIndex: -1,
      kind: "auto",
      label: "none",
    })
  } else {
    const rowInfo = describeRawExpr(
      geometry.gap.row > 0 ? gapAxis.row : null,
      `${formatPx(geometry.gap.row)}px`,
      element,
      computed,
      localVars,
      profileMap,
    )
    const colInfo = describeRawExpr(
      geometry.gap.column > 0 ? gapAxis.column : null,
      `${formatPx(geometry.gap.column)}px`,
      element,
      computed,
      localVars,
      profileMap,
    )

    if (geometry.gap.row === geometry.gap.column && rowInfo.sig === colInfo.sig) {
      const cIdx = rowInfo.kind === "auto" ? -1 : 0
      const target: CanvasHighlightTarget = { kind: "gap", axes: ["row", "column"] }
      gapSlots.push({
        key: "all",
        label: "ALL",
        value: `${formatPx(geometry.gap.row)}px`,
        sourceId: "gap-all",
        colorIndex: cIdx,
        canvasTarget: target,
      })
      gapSources.push({
        id: "gap-all",
        appliesTo: ["ROW", "COL"],
        colorIndex: cIdx,
        kind: rowInfo.kind,
        label: rowInfo.label,
        token: rowInfo.token,
        detail: rowInfo.detail,
        canvasTarget: target,
      })
    } else {
      let nextColor = 0
      const rowColor = geometry.gap.row > 0 && rowInfo.kind !== "auto" ? nextColor++ : -1
      const colColor = geometry.gap.column > 0 && colInfo.kind !== "auto" ? nextColor++ : -1
      const rowTarget: CanvasHighlightTarget = { kind: "gap", axes: ["row"] }
      const colTarget: CanvasHighlightTarget = { kind: "gap", axes: ["column"] }

      gapSlots.push(
        {
          key: "row",
          label: "ROW",
          value: `${formatPx(geometry.gap.row)}`,
          sourceId: "gap-row",
          colorIndex: rowColor,
          canvasTarget: geometry.gap.row > 0 ? rowTarget : undefined,
        },
        {
          key: "col",
          label: "COL",
          value: `${formatPx(geometry.gap.column)}`,
          sourceId: "gap-col",
          colorIndex: colColor,
          canvasTarget: geometry.gap.column > 0 ? colTarget : undefined,
        },
      )
      if (geometry.gap.row > 0) {
        gapSources.push({
          id: "gap-row",
          appliesTo: ["ROW"],
          colorIndex: rowColor,
          kind: rowInfo.kind,
          label: rowInfo.label,
          token: rowInfo.token,
          detail: rowInfo.detail,
          canvasTarget: rowTarget,
        })
      }
      if (geometry.gap.column > 0) {
        gapSources.push({
          id: "gap-col",
          appliesTo: ["COL"],
          colorIndex: colColor,
          kind: colInfo.kind,
          label: colInfo.label,
          token: colInfo.token,
          detail: colInfo.detail,
          canvasTarget: colTarget,
        })
      }
    }
  }

  // 4. RADIUS (4 corners resolved & grouped)
  const radSlots: MetricValueSlot[] = []
  const radSources: MetricSource[] = []
  const cornerDefs = [
    { key: "tl" as const, short: "TL", val: parsePx(computed.borderTopLeftRadius) },
    { key: "tr" as const, short: "TR", val: parsePx(computed.borderTopRightRadius) },
    { key: "br" as const, short: "BR", val: parsePx(computed.borderBottomRightRadius) },
    { key: "bl" as const, short: "BL", val: parsePx(computed.borderBottomLeftRadius) },
  ]
  const hasRadius = cornerDefs.some((c) => c.val > 0)

  if (!hasRadius) {
    radSlots.push({ key: "all", label: "ALL", value: "0", sourceId: "rad-none", colorIndex: -1 })
    radSources.push({
      id: "rad-none",
      appliesTo: ["ALL"],
      colorIndex: -1,
      kind: "auto",
      label: "none",
    })
  } else {
    const resolvedCorners = cornerDefs.map((c) => ({
      ...c,
      px: `${formatPx(c.val)}px`,
      info: describeRawExpr(
        c.val > 0 ? radiusCorner[c.key] : null,
        `${formatPx(c.val)}px`,
        element,
        computed,
        localVars,
        profileMap,
      ),
    }))
    const allSameRad = resolvedCorners.every(
      (c) => c.val === resolvedCorners[0]!.val && c.info.sig === resolvedCorners[0]!.info.sig,
    )
    if (allSameRad) {
      const first = resolvedCorners[0]!
      const cIdx = first.info.kind === "auto" ? -1 : 0
      radSlots.push({
        key: "all",
        label: "ALL",
        value: first.px,
        sourceId: "rad-all",
        colorIndex: cIdx,
      })
      radSources.push({
        id: "rad-all",
        appliesTo: ["ALL"],
        colorIndex: cIdx,
        kind: first.info.kind,
        label: first.info.label,
        token: first.info.token,
        detail: first.info.detail,
      })
    } else {
      const groupBySig = new Map<
        string,
        {
          id: string
          colorIndex: number
          shorts: string[]
          info: ResolvedExprInfo
          hasVal: boolean
        }
      >()
      let nextColor = 0
      for (const c of resolvedCorners) {
        let grp = groupBySig.get(c.info.sig)
        if (!grp) {
          const active = c.val > 0 && c.info.kind !== "auto"
          grp = {
            id: `rad-g-${groupBySig.size}`,
            colorIndex: active ? nextColor++ : -1,
            shorts: [],
            info: c.info,
            hasVal: c.val > 0,
          }
          groupBySig.set(c.info.sig, grp)
        }
        grp.shorts.push(c.short)
        if (c.val > 0) grp.hasVal = true
      }
      for (const c of resolvedCorners) {
        const grp = groupBySig.get(c.info.sig)!
        radSlots.push({
          key: c.key,
          label: c.short,
          value: `${formatPx(c.val)}`,
          sourceId: grp.id,
          colorIndex: grp.colorIndex,
        })
      }
      for (const grp of groupBySig.values()) {
        radSources.push({
          id: grp.id,
          appliesTo: grp.shorts,
          colorIndex: grp.colorIndex,
          kind: grp.hasVal ? grp.info.kind : "auto",
          label: grp.hasVal ? grp.info.label : "0px",
          token: grp.hasVal ? grp.info.token : undefined,
          detail: grp.hasVal ? grp.info.detail : undefined,
        })
      }
    }
  }

  // 5. TYPOGRAPHY (Size, Leading, Weight)
  const typeSlots: MetricValueSlot[] = []
  const typeSources: MetricSource[] = []
  const fsTrace = byProp.get("font-size")
  const lhTrace = byProp.get("line-height")
  const fwTrace = byProp.get("font-weight")
  const fsNum = parsePx(geometry.fontSize)
  const lhNum = parsePx(geometry.lineHeight)
  const inheritedFrom = ancestors.length > 1 ? ancestors[ancestors.length - 2]?.label : undefined
  let nextTypeColor = 0

  const fsInfo = sourceInfoFromTrace(fsTrace)
  const fsColor = fsInfo ? nextTypeColor++ : -1
  typeSlots.push({
    key: "size",
    label: "SIZE",
    value: `${formatPx(fsNum)}`,
    sourceId: "type-size",
    colorIndex: fsColor,
  })
  typeSources.push({
    id: "type-size",
    appliesTo: ["SIZE"],
    colorIndex: fsColor,
    kind: fsInfo?.kind ?? "auto",
    label: fsInfo?.label ?? (inheritedFrom ? `inherited (${inheritedFrom})` : "inherited"),
    token: fsInfo?.token,
    detail: fsInfo?.detail ?? `${formatPx(fsNum)}px`,
  })

  const lhInfo = sourceInfoFromTrace(lhTrace)
  const lhColor = lhInfo ? nextTypeColor++ : -1
  let lhDetail = lhInfo?.detail
  if (lhInfo) {
    const rawLead = (lhInfo.detail ?? "").trim()
    if (/^\d+(?:\.\d+)?$/.test(rawLead) && fsNum > 0) {
      lhDetail = `${formatPx(fsNum)} × ${rawLead} = ${formatPx(lhNum)}px`
    } else if (rawLead.endsWith("rem") && lhNum > 0) {
      lhDetail = `${rawLead} (${formatPx(lhNum)}px)`
    }
  }
  typeSlots.push({
    key: "lead",
    label: "LEAD",
    value: `${formatPx(lhNum)}`,
    sourceId: "type-lead",
    colorIndex: lhColor,
  })
  typeSources.push({
    id: "type-lead",
    appliesTo: ["LEAD"],
    colorIndex: lhColor,
    kind: lhInfo?.kind ?? "auto",
    label: lhInfo?.label ?? (fsNum > 0 ? `${formatPx(lhNum / fsNum)}× ratio` : "normal"),
    token: lhInfo?.token,
    detail: lhDetail ?? `${formatPx(lhNum)}px`,
  })

  const fwInfo = sourceInfoFromTrace(fwTrace)
  const fwColor = fwInfo ? nextTypeColor++ : -1
  typeSlots.push({
    key: "wt",
    label: "WT",
    value: geometry.fontWeight,
    sourceId: "type-wt",
    colorIndex: fwColor,
  })
  if (fwInfo) {
    typeSources.push({
      id: "type-wt",
      appliesTo: ["WT"],
      colorIndex: fwColor,
      kind: fwInfo.kind,
      label: fwInfo.label,
      token: fwInfo.token,
      detail: fwInfo.detail,
    })
  } else {
    typeSources.push({
      id: "type-wt",
      appliesTo: ["WT"],
      colorIndex: -1,
      kind: "auto",
      label: inheritedFrom ? `inherited (${inheritedFrom})` : "default",
      detail: geometry.fontWeight,
    })
  }

  // 6. BORDER (Width sides + Color)
  const borderSlots: MetricValueSlot[] = []
  const borderSources: MetricSource[] = []
  const borderColorTrace = byProp.get("border-color")
  const hasBorder =
    geometry.border.top > 0 ||
    geometry.border.right > 0 ||
    geometry.border.bottom > 0 ||
    geometry.border.left > 0

  if (!hasBorder) {
    borderSlots.push({
      key: "none",
      label: "ALL",
      value: "0",
      sourceId: "bdr-none",
      colorIndex: -1,
    })
    borderSources.push({
      id: "bdr-none",
      appliesTo: ["ALL"],
      colorIndex: -1,
      kind: "auto",
      label: "none",
    })
  } else {
    const bSides: ("top" | "right" | "bottom" | "left")[] = ["top", "right", "bottom", "left"]
    const bShort: Record<"top" | "right" | "bottom" | "left", string> = {
      top: "T",
      right: "R",
      bottom: "B",
      left: "L",
    }
    const activeSides = bSides.filter((s) => geometry.border[s] > 0)
    const allFourSame =
      activeSides.length === 4 &&
      activeSides.every((s) => geometry.border[s] === geometry.border.top)
    const firstActive = activeSides[0]!
    const bInfo = describeRawExpr(
      borderSide[firstActive],
      `${formatPx(geometry.border[firstActive])}px`,
      element,
      computed,
      localVars,
      profileMap,
    )
    const widthApplies = allFourSame ? ["ALL"] : activeSides.map((s) => bShort[s])
    const widthSlotLabel = allFourSame ? "W" : activeSides.map((s) => bShort[s]).join("/")
    const wColor = 0

    borderSlots.push({
      key: "width",
      label: widthSlotLabel,
      value: `${formatPx(geometry.border[firstActive])}px`,
      sourceId: "bdr-w",
      colorIndex: wColor,
    })
    borderSources.push({
      id: "bdr-w",
      appliesTo: widthApplies,
      colorIndex: wColor,
      kind: bInfo.kind,
      label: bInfo.label.replace(/rgba\(0,\s*0,\s*0,\s*0\)/g, "transparent"),
      token: bInfo.token,
      detail: bInfo.detail,
    })

    const bcInfo = sourceInfoFromTrace(borderColorTrace)
    if (bcInfo) {
      borderSlots.push({
        key: "color",
        label: "COLOR",
        value: bcInfo.token ?? bcInfo.label,
        sourceId: "bdr-color",
        colorIndex: 1,
      })
      borderSources.push({
        id: "bdr-color",
        appliesTo: ["COLOR"],
        colorIndex: 1,
        kind: bcInfo.kind,
        label: bcInfo.label,
        token: bcInfo.token,
        detail: bcInfo.detail,
      })
    } else if (computed.borderTopColor === "rgba(0, 0, 0, 0)") {
      borderSlots.push({
        key: "color",
        label: "COLOR",
        value: "transparent",
        sourceId: "bdr-color",
        colorIndex: -1,
      })
      borderSources.push({
        id: "bdr-color",
        appliesTo: ["COLOR"],
        colorIndex: -1,
        kind: "rule",
        label: "transparent",
        detail: "reserves 1px layout edge",
      })
    }
  }

  const gapValue = !hasGap
    ? "—"
    : geometry.gap.row === geometry.gap.column
      ? `${formatPx(geometry.gap.row)}px`
      : `${formatPx(geometry.gap.row)} / ${formatPx(geometry.gap.column)}px`

  return [
    {
      id: "size",
      label: "Size",
      value: `${formatPx(geometry.rect.width)} × ${formatPx(geometry.rect.height)}`,
      accent: "blue",
      slots: sizeSlots,
      sources: sizeSources,
      relatedProperties: ["width", "min-width", "max-width", "height", "min-height", "max-height"],
    },
    {
      id: "padding",
      label: "Padding",
      value: formatSidesCompact(geometry.padding),
      accent: "emerald",
      slots: padSlots,
      sources: padSources,
      relatedProperties: [
        "padding",
        "padding-inline",
        "padding-block",
        "padding-top",
        "padding-right",
        "padding-bottom",
        "padding-left",
        "padding-inline-start",
        "padding-inline-end",
        "padding-block-start",
        "padding-block-end",
      ],
    },
    {
      id: "gap",
      label: "Gap",
      value: gapValue,
      accent: "orange",
      slots: gapSlots,
      sources: gapSources,
      relatedProperties: ["gap", "row-gap", "column-gap"],
    },
    {
      id: "radius",
      label: "Radius",
      value: geometry.borderRadius,
      accent: "neutral",
      slots: radSlots,
      sources: radSources,
      relatedProperties: [
        "border-radius",
        "border-top-left-radius",
        "border-top-right-radius",
        "border-bottom-left-radius",
        "border-bottom-right-radius",
        "border-start-start-radius",
        "border-start-end-radius",
        "border-end-start-radius",
        "border-end-end-radius",
      ],
    },
    {
      id: "type",
      label: "Type",
      value: `${formatPx(fsNum)}/${formatPx(lhNum)} · ${geometry.fontWeight}`,
      accent: "neutral",
      slots: typeSlots,
      sources: typeSources,
      relatedProperties: [
        "font-size",
        "line-height",
        "font-weight",
        "font-family",
        "letter-spacing",
      ],
    },
    {
      id: "border",
      label: "Border",
      value: formatSidesCompact(geometry.border),
      accent: "neutral",
      slots: borderSlots,
      sources: borderSources,
      relatedProperties: [
        "border",
        "border-width",
        "border-color",
        "border-top-width",
        "border-right-width",
        "border-bottom-width",
        "border-left-width",
      ],
    },
  ]
}

function summarizePartSpecs(
  element: Element,
  canvasEl: Element,
  specimenRoot: Element,
  system: string,
  dark: boolean,
  meta?: ComponentMeta,
): AnatomyPartSpec[] {
  const inspection = inspectElement(element, canvasEl, specimenRoot, system, dark, meta)
  const specs: AnatomyPartSpec[] = []
  const { geometry, propertyTraces } = inspection

  const fillTrace = propertyTraces.find(
    (t) =>
      (t.property === "background-color" || t.property === "background") && t.tokens.length > 0,
  )
  const textColorTrace = propertyTraces.find((t) => t.property === "color" && t.tokens.length > 0)
  const fontSizeTrace = propertyTraces.find((t) => t.property === "font-size")
  const radiusTrace = propertyTraces.find(
    (t) => t.property.includes("radius") && t.tokens.length > 0,
  )
  const spacingTrace = propertyTraces.find(
    (t) => (t.property.startsWith("padding") || t.property.includes("gap")) && t.tokens.length > 0,
  )
  const heightTrace = propertyTraces.find(
    (t) => (t.property === "height" || t.property === "min-height") && t.tokens.length > 0,
  )

  const fillStep = primaryTokenFromTrace(fillTrace)
  const textStep = primaryTokenFromTrace(textColorTrace)
  const heightStep = primaryTokenFromTrace(heightTrace)
  const radiusStep = primaryTokenFromTrace(radiusTrace)
  const spacingStep = primaryTokenFromTrace(spacingTrace)

  if (fillStep) {
    specs.push({
      label: "Fill",
      value: fillStep.token,
      token: fillStep.inImpact ? fillStep.token : undefined,
      isColor: true,
    })
  }
  if (textStep) {
    specs.push({
      label: "Text",
      value: textStep.token,
      token: textStep.inImpact ? textStep.token : undefined,
      isColor: true,
    })
  } else if (fontSizeTrace) {
    const fsStep = primaryTokenFromTrace(fontSizeTrace)
    specs.push({
      label: "Type",
      value: `${formatPx(parsePx(geometry.fontSize))}px / ${geometry.fontWeight}`,
      token: fsStep?.inImpact ? fsStep.token : undefined,
    })
  }
  if (heightStep) {
    specs.push({
      label: "Height",
      value: `${heightStep.token} (${formatPx(geometry.rect.height)}px)`,
      token: heightStep.inImpact ? heightStep.token : undefined,
    })
  }
  if (radiusStep) {
    specs.push({
      label: "Radius",
      value: `${radiusStep.token} (${geometry.borderRadius})`,
      token: radiusStep.inImpact ? radiusStep.token : undefined,
    })
  }
  if (spacingStep) {
    specs.push({
      label: spacingTrace?.property.includes("gap") ? "Gap" : "Padding",
      value: spacingStep.token,
      token: spacingStep.inImpact ? spacingStep.token : undefined,
    })
  }

  if (specs.length === 0) {
    specs.push({
      label: "Size",
      value: `${formatPx(geometry.rect.width)} × ${formatPx(geometry.rect.height)} px`,
    })
  }

  return specs.slice(0, 3)
}

function inferPartKind(element: Element, slot: string | null): DiscoveredPart["kind"] {
  const tag = element.tagName.toLowerCase()
  if (tag === "svg") return "icon"
  if (
    slot &&
    /(title|description|label|error|caption|value|text|heading|shortcut|placeholder)/.test(slot)
  ) {
    return "text"
  }
  if (tag === "p" || tag === "span" || tag === "label" || tag === "input" || tag === "textarea") {
    return "text"
  }
  return "component"
}

export function discoverAnatomyParts(
  specimenRoot: Element,
  canvasEl: Element,
  system: string,
  dark: boolean,
  meta?: ComponentMeta,
): DiscoveredPart[] {
  const canvasRect = canvasEl.getBoundingClientRect()
  const parts: DiscoveredPart[] = []
  const seenSlots = new Set<string>()
  const seenElements = new Set<Element>()

  function isVisible(el: Element): BoxRect | null {
    const cs = getComputedStyle(el)
    if (cs.display === "none" || cs.visibility === "hidden" || parsePx(cs.opacity) === 0) {
      return null
    }
    const r = el.getBoundingClientRect()
    if (r.width < 2 || r.height < 2) return null
    // Skip sr-only elements
    if (r.width <= 1.5 && r.height <= 1.5) return null
    return {
      x: r.left - canvasRect.left,
      y: r.top - canvasRect.top,
      width: r.width,
      height: r.height,
    }
  }

  // Pass 1: Collect distinct visible elements with data-slot or data-sidebar
  const slotted = specimenRoot.querySelectorAll("[data-slot], [data-sidebar]")
  for (const el of slotted) {
    if (parts.length >= 10) break
    const slot = el.getAttribute("data-slot") ?? el.getAttribute("data-sidebar")
    if (!slot || seenSlots.has(slot)) continue
    const rect = isVisible(el)
    if (!rect) continue
    seenSlots.add(slot)
    seenElements.add(el)

    const metaPart = meta?.parts.find((p) => p.slots.includes(slot))
    const hooks = [...el.classList].filter((c) => c.startsWith("ui-")).map((c) => `.${c}`)
    parts.push({
      id: `slot-${slot}`,
      index: parts.length + 1,
      element: el,
      name: metaPart?.name ?? resolvePartName(el, meta) ?? slot,
      kind: inferPartKind(el, slot),
      slot,
      hooks,
      rect,
      specs: summarizePartSpecs(el, canvasEl, specimenRoot, system, dark, meta),
      metaPart,
    })
  }

  // Pass 2: If fewer than 7 parts, also surface key visible icons (<svg>) inside the component
  if (parts.length < 7) {
    const svgs = specimenRoot.querySelectorAll("svg")
    let iconCount = 0
    for (const svg of svgs) {
      if (parts.length >= 9 || iconCount >= 2) break
      if (seenElements.has(svg)) continue
      const rect = isVisible(svg)
      if (!rect || rect.width > 48) continue
      seenElements.add(svg)
      iconCount++
      parts.push({
        id: `icon-${iconCount}`,
        index: parts.length + 1,
        element: svg,
        name: iconCount === 1 ? "Icon" : `Icon ${iconCount}`,
        kind: "icon",
        slot: null,
        hooks: [],
        rect,
        specs: [
          {
            label: "Size",
            value: `${formatPx(rect.width)} × ${formatPx(rect.height)} px`,
          },
        ],
      })
    }
  }

  // Pass 3: Fallback if component has no data-slot at all (e.g., DirectionProvider wrapper)
  if (parts.length === 0) {
    const firstChild = specimenRoot.firstElementChild
    if (firstChild) {
      const rect = isVisible(firstChild)
      if (rect) {
        parts.push({
          id: "root-0",
          index: 1,
          element: firstChild,
          name:
            meta?.parts.find((p) => p.kind === "component")?.name ??
            firstChild.tagName.toLowerCase(),
          kind: "component",
          slot: null,
          hooks: [...firstChild.classList].filter((c) => c.startsWith("ui-")).map((c) => `.${c}`),
          rect,
          specs: summarizePartSpecs(firstChild, canvasEl, specimenRoot, system, dark, meta),
        })
      }
    }
  }

  return parts
}

function relaxPositions(
  values: number[],
  minGap: number,
  minBound: number,
  maxBound: number,
): number[] {
  if (values.length === 0) return []
  const pos = [...values]
  for (let pass = 0; pass < 8; pass++) {
    for (let i = 1; i < pos.length; i++) {
      const diff = pos[i]! - pos[i - 1]!
      if (diff < minGap) {
        const shift = (minGap - diff) / 2
        pos[i - 1]! -= shift
        pos[i]! += shift
      }
    }
    if (pos[0]! < minBound) {
      const delta = minBound - pos[0]!
      for (let i = 0; i < pos.length; i++) pos[i]! += delta
    }
    if (pos[pos.length - 1]! > maxBound) {
      const delta = pos[pos.length - 1]! - maxBound
      for (let i = 0; i < pos.length; i++) pos[i]! -= delta
    }
    for (let i = 0; i < pos.length; i++) {
      pos[i] = Math.max(minBound, Math.min(maxBound, pos[i]!))
    }
  }
  return pos
}

export function layoutCalloutBadges(
  parts: DiscoveredPart[],
  canvasWidth: number,
  canvasHeight: number,
): CalloutLayout[] {
  if (parts.length === 0 || canvasWidth <= 0 || canvasHeight <= 0) return []

  // Union bounding box of all parts
  let minX = Infinity
  let minY = Infinity
  let maxX = -Infinity
  let maxY = -Infinity
  for (const part of parts) {
    minX = Math.min(minX, part.rect.x)
    minY = Math.min(minY, part.rect.y)
    maxX = Math.max(maxX, part.rect.x + part.rect.width)
    maxY = Math.max(maxY, part.rect.y + part.rect.height)
  }

  const groups: Record<
    CalloutLayout["side"],
    { part: DiscoveredPart; anchorX: number; anchorY: number }[]
  > = {
    top: [],
    bottom: [],
    left: [],
    right: [],
  }

  const specWidth = Math.max(1, maxX - minX)
  const specHeight = Math.max(1, maxY - minY)

  for (const part of parts) {
    const r = part.rect
    // Root-like containers covering most of the specimen attach near their top-left edge
    const coversMost = r.width >= specWidth * 0.85 && r.height >= specHeight * 0.85
    // Wide stacked rows (like labels, error text, help text) attach cleanly on the left like Image 2
    const isStackedRow = !coversMost && r.width >= specWidth * 0.65 && r.height < specHeight * 0.45

    let bestSide: CalloutLayout["side"]
    let snappedX: number
    let snappedY: number

    if (coversMost) {
      bestSide = "top"
      snappedX = r.x + Math.min(18, r.width * 0.15)
      snappedY = r.y + Math.min(6, r.height * 0.25)
    } else if (isStackedRow && Math.abs(r.x - minX) < 20) {
      bestSide = "left"
      snappedX = r.x + Math.min(6, r.width * 0.12)
      snappedY = r.y + r.height / 2
    } else {
      const anchorX = r.x + r.width / 2
      const anchorY = r.y + r.height / 2
      const dTop = anchorY - minY
      const dBottom = maxY - anchorY
      const dLeft = anchorX - minX
      const dRight = maxX - anchorX

      const candidates: { side: CalloutLayout["side"]; score: number }[] = [
        { side: "top", score: dTop * 0.92 + groups.top.length * 14 },
        { side: "left", score: dLeft * 0.88 + groups.left.length * 14 },
        { side: "bottom", score: dBottom + groups.bottom.length * 14 },
        { side: "right", score: dRight + groups.right.length * 14 },
      ]
      candidates.sort((a, b) => a.score - b.score)
      bestSide = candidates[0]!.side

      snappedX = anchorX
      snappedY = anchorY
      if (bestSide === "top") snappedY = r.y + Math.min(6, r.height * 0.35)
      else if (bestSide === "bottom") snappedY = r.y + r.height - Math.min(6, r.height * 0.35)
      else if (bestSide === "left") snappedX = r.x + Math.min(6, r.width * 0.35)
      else snappedX = r.x + r.width - Math.min(6, r.width * 0.35)
    }

    groups[bestSide].push({ part, anchorX: snappedX, anchorY: snappedY })
  }

  const out: CalloutLayout[] = []
  const marginOffset = 42
  const minGap = 28
  const edgePad = 24

  // Top badges
  if (groups.top.length > 0) {
    groups.top.sort((a, b) => a.anchorX - b.anchorX)
    const xs = relaxPositions(
      groups.top.map((g) => g.anchorX),
      minGap,
      edgePad,
      Math.max(edgePad, canvasWidth - edgePad),
    )
    const badgeY = Math.max(edgePad, minY - marginOffset)
    groups.top.forEach((g, i) => {
      const bx = xs[i]!
      out.push({
        id: g.part.id,
        index: g.part.index,
        side: "top",
        badgeX: bx,
        badgeY,
        anchorX: g.anchorX,
        anchorY: g.anchorY,
        elbowX: Math.abs(bx - g.anchorX) > 2 ? g.anchorX : undefined,
        elbowY: Math.abs(bx - g.anchorX) > 2 ? badgeY + (g.anchorY - badgeY) * 0.45 : undefined,
      })
    })
  }

  // Bottom badges
  if (groups.bottom.length > 0) {
    groups.bottom.sort((a, b) => a.anchorX - b.anchorX)
    const xs = relaxPositions(
      groups.bottom.map((g) => g.anchorX),
      minGap,
      edgePad,
      Math.max(edgePad, canvasWidth - edgePad),
    )
    const badgeY = Math.min(canvasHeight - edgePad, maxY + marginOffset)
    groups.bottom.forEach((g, i) => {
      const bx = xs[i]!
      out.push({
        id: g.part.id,
        index: g.part.index,
        side: "bottom",
        badgeX: bx,
        badgeY,
        anchorX: g.anchorX,
        anchorY: g.anchorY,
        elbowX: Math.abs(bx - g.anchorX) > 2 ? g.anchorX : undefined,
        elbowY: Math.abs(bx - g.anchorX) > 2 ? badgeY - (badgeY - g.anchorY) * 0.45 : undefined,
      })
    })
  }

  // Left badges
  if (groups.left.length > 0) {
    groups.left.sort((a, b) => a.anchorY - b.anchorY)
    const ys = relaxPositions(
      groups.left.map((g) => g.anchorY),
      minGap,
      edgePad,
      Math.max(edgePad, canvasHeight - edgePad),
    )
    const badgeX = Math.max(edgePad, minX - marginOffset)
    groups.left.forEach((g, i) => {
      const by = ys[i]!
      out.push({
        id: g.part.id,
        index: g.part.index,
        side: "left",
        badgeX,
        badgeY: by,
        anchorX: g.anchorX,
        anchorY: g.anchorY,
        elbowX: Math.abs(by - g.anchorY) > 2 ? badgeX + (g.anchorX - badgeX) * 0.45 : undefined,
        elbowY: Math.abs(by - g.anchorY) > 2 ? g.anchorY : undefined,
      })
    })
  }

  // Right badges
  if (groups.right.length > 0) {
    groups.right.sort((a, b) => a.anchorY - b.anchorY)
    const ys = relaxPositions(
      groups.right.map((g) => g.anchorY),
      minGap,
      edgePad,
      Math.max(edgePad, canvasHeight - edgePad),
    )
    const badgeX = Math.min(canvasWidth - edgePad, maxX + marginOffset)
    groups.right.forEach((g, i) => {
      const by = ys[i]!
      out.push({
        id: g.part.id,
        index: g.part.index,
        side: "right",
        badgeX,
        badgeY: by,
        anchorX: g.anchorX,
        anchorY: g.anchorY,
        elbowX: Math.abs(by - g.anchorY) > 2 ? badgeX - (badgeX - g.anchorX) * 0.45 : undefined,
        elbowY: Math.abs(by - g.anchorY) > 2 ? g.anchorY : undefined,
      })
    })
  }

  return out
}

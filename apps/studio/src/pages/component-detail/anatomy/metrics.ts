import {
  POSITION_PROPERTIES,
  cleanSelectorDisplay,
  extractActiveVarRefs,
  formatPx,
  parsePx,
  traceVariableChain,
} from "./css-tracer"
import type {
  BoxSides,
  CanvasHighlightTarget,
  ElementGeometry,
  ElementInspection,
  IndexedRule,
  MetricSource,
  MetricValueSlot,
  OverviewMetric,
  PropertyTrace,
  TokenTraceStep,
} from "./types"

function formatSidesCompact(sides: BoxSides): string {
  const { top, right, bottom, left } = sides
  if (top === 0 && right === 0 && bottom === 0 && left === 0) return "0"
  if (top === right && right === bottom && bottom === left) return `${formatPx(top)}px`
  if (top === bottom && left === right) return `${formatPx(top)}px ${formatPx(right)}px`
  return `${formatPx(top)} ${formatPx(right)} ${formatPx(bottom)} ${formatPx(left)}px`
}

export function primaryTokenFromTrace(trace?: PropertyTrace): TokenTraceStep | null {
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

function positionMetric(
  element: Element,
  computed: CSSStyleDeclaration,
  traces: Map<string, PropertyTrace>,
  ancestors: ElementInspection["ancestors"],
): OverviewMetric {
  const mode = computed.position
  const parent = mode === "absolute" && element instanceof HTMLElement ? element.offsetParent : null
  const parentName =
    ancestors.find((entry) => entry.element === parent)?.label ??
    parent?.getAttribute("data-slot") ??
    parent?.localName
  const context = parentName
    ? `${parentName} padding edge`
    : mode === "relative"
      ? "Normal position"
      : mode === "sticky"
        ? "Nearest scrollport"
        : mode === "fixed"
          ? "Fixed containing block"
          : mode === "absolute"
            ? "Containing block"
            : "Normal flow"
  const slots: MetricValueSlot[] = [
    { key: "mode", label: "", value: mode, sourceId: "position", colorIndex: 0 },
  ]
  const sources: MetricSource[] = [
    { id: "position", appliesTo: ["from"], kind: "rule", label: context, colorIndex: 0 },
  ]
  if (mode !== "static") {
    const rtl = computed.direction === "rtl"
    const logical = {
      top: "block-start",
      right: rtl ? "inline-start" : "inline-end",
      bottom: "block-end",
      left: rtl ? "inline-end" : "inline-start",
    }
    // getComputedStyle resolves even auto insets to pixel distances. Only
    // display the edges used to position the element, not the opposite edges.
    const styleMap = element.computedStyleMap?.()
    const parentStyle = parent && getComputedStyle(parent)
    for (const side of ["top", "right", "bottom", "left"] as const) {
      const axis = logical[side].split("-")[0]
      const trace =
        traces.get(side) ??
        traces.get("inset-" + logical[side]) ??
        traces.get("inset-" + axis) ??
        traces.get("inset")
      const value = computed[side]
      if (value === "auto" || styleMap?.get(side)?.toString() === "auto" || (!styleMap && !trace))
        continue
      const info = sourceInfoFromTrace(trace)
      const border = parsePx(parentStyle?.getPropertyValue(`border-${side}-width`) ?? "0")
      const detail =
        border > 0 && value.endsWith("px")
          ? `${value} · ${formatPx(parsePx(value) + border)}px incl. ${formatPx(border)}px border`
          : info?.detail
      let source = sources.find(
        (s) => s.label === info?.label && s.detail === detail && s.id !== "position",
      )
      if (!source) {
        source = {
          id: "position-" + side,
          appliesTo: [],
          colorIndex: sources.length,
          kind: info?.kind ?? "rule",
          label: info?.label ?? value,
          token: info?.token,
          detail,
        }
        sources.push(source)
      }
      source.appliesTo.push(side)
      slots.push({
        key: side,
        label: side.toUpperCase(),
        value,
        sourceId: source.id,
        colorIndex: source.colorIndex,
      })
    }
  }
  return {
    id: "position",
    label: "Position",
    accent: "neutral",
    slots,
    sources,
    value: slots.map((slot) => [slot.label, slot.value].filter(Boolean).join(" ")).join(" · "),
    relatedProperties: POSITION_PROPERTIES,
  }
}

export function buildOverviewMetrics(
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
  const wAutoParts = [`${formatPx(geometry.cssContentSize.width)} content`]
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
    value: `${formatPx(geometry.cssSize.width)}`,
    sourceId: "size-w",
    colorIndex: wInfo ? 0 : -1,
    canvasTarget: { kind: "size", axes: ["width"] },
  })

  const hInfo = sourceInfoFromTrace(hTrace)
  const padY = geometry.padding.top + geometry.padding.bottom
  const bdrY = geometry.border.top + geometry.border.bottom
  const hAutoParts = [`${formatPx(geometry.cssContentSize.height)} content`]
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
    value: `${formatPx(geometry.cssSize.height)}`,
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
      const target: CanvasHighlightTarget = { kind: "radius", corners: ["tl", "tr", "br", "bl"] }
      radSlots.push({
        key: "all",
        label: "ALL",
        value: first.px,
        sourceId: "rad-all",
        colorIndex: cIdx,
        canvasTarget: target,
      })
      radSources.push({
        id: "rad-all",
        appliesTo: ["ALL"],
        colorIndex: cIdx,
        kind: first.info.kind,
        label: first.info.label,
        token: first.info.token,
        detail: first.info.detail,
        canvasTarget: target,
      })
    } else {
      const groupBySig = new Map<
        string,
        {
          id: string
          colorIndex: number
          corners: ("tl" | "tr" | "br" | "bl")[]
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
            corners: [],
            shorts: [],
            info: c.info,
            hasVal: c.val > 0,
          }
          groupBySig.set(c.info.sig, grp)
        }
        grp.corners.push(c.key)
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
          canvasTarget: c.val > 0 ? { kind: "radius", corners: [c.key] } : undefined,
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
          canvasTarget: grp.hasVal ? { kind: "radius", corners: grp.corners } : undefined,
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

  const typeTarget: CanvasHighlightTarget = { kind: "type" }
  const fsInfo = sourceInfoFromTrace(fsTrace)
  const fsColor = fsInfo ? nextTypeColor++ : -1
  typeSlots.push({
    key: "size",
    label: "SIZE",
    value: `${formatPx(fsNum)}`,
    sourceId: "type-size",
    colorIndex: fsColor,
    canvasTarget: typeTarget,
  })
  typeSources.push({
    id: "type-size",
    appliesTo: ["SIZE"],
    colorIndex: fsColor,
    kind: fsInfo?.kind ?? "auto",
    label: fsInfo?.label ?? (inheritedFrom ? `inherited (${inheritedFrom})` : "inherited"),
    token: fsInfo?.token,
    detail: fsInfo?.detail ?? `${formatPx(fsNum)}px`,
    canvasTarget: typeTarget,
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
    canvasTarget: typeTarget,
  })
  typeSources.push({
    id: "type-lead",
    appliesTo: ["LEAD"],
    colorIndex: lhColor,
    kind: lhInfo?.kind ?? "auto",
    label: lhInfo?.label ?? (fsNum > 0 ? `${formatPx(lhNum / fsNum)}× ratio` : "normal"),
    token: lhInfo?.token,
    detail: lhDetail ?? `${formatPx(lhNum)}px`,
    canvasTarget: typeTarget,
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

    const borderTarget: CanvasHighlightTarget = { kind: "border", sides: activeSides }
    borderSlots.push({
      key: "width",
      label: widthSlotLabel,
      value: `${formatPx(geometry.border[firstActive])}px`,
      sourceId: "bdr-w",
      colorIndex: wColor,
      canvasTarget: borderTarget,
    })
    borderSources.push({
      id: "bdr-w",
      appliesTo: widthApplies,
      colorIndex: wColor,
      kind: bInfo.kind,
      label: bInfo.label.replace(/rgba\(0,\s*0,\s*0,\s*0\)/g, "transparent"),
      token: bInfo.token,
      detail: bInfo.detail,
      canvasTarget: borderTarget,
    })

    const bcInfo = sourceInfoFromTrace(borderColorTrace)
    if (bcInfo) {
      borderSlots.push({
        key: "color",
        label: "COLOR",
        value: bcInfo.token ?? bcInfo.label,
        sourceId: "bdr-color",
        colorIndex: 1,
        canvasTarget: borderTarget,
      })
      borderSources.push({
        id: "bdr-color",
        appliesTo: ["COLOR"],
        colorIndex: 1,
        kind: bcInfo.kind,
        label: bcInfo.label,
        token: bcInfo.token,
        detail: bcInfo.detail,
        canvasTarget: borderTarget,
      })
    } else if (computed.borderTopColor === "rgba(0, 0, 0, 0)") {
      borderSlots.push({
        key: "color",
        label: "COLOR",
        value: "transparent",
        sourceId: "bdr-color",
        colorIndex: -1,
        canvasTarget: borderTarget,
      })
      borderSources.push({
        id: "bdr-color",
        appliesTo: ["COLOR"],
        colorIndex: -1,
        kind: "rule",
        label: "transparent",
        detail: "reserves 1px layout edge",
        canvasTarget: borderTarget,
      })
    }
  }

  function appearanceMetric(
    id: "background" | "shadow",
    label: string,
    relatedProperties: string[],
    values: [string, string, PropertyTrace | undefined][],
  ): OverviewMetric {
    const slots: MetricValueSlot[] = []
    const sources: MetricSource[] = []
    for (const [key, value, trace] of values) {
      const info = sourceInfoFromTrace(trace)
      const sourceId = id + "-" + key
      const colorIndex = info ? slots.length : -1
      // Tailwind fills unused shadow layers with transparent zero-length shadows.
      // Keep the complete computed value in the copied spec and tooltip.
      const summary =
        id === "shadow"
          ? value
              .split(/, (?![^()]*\))/)
              .filter((layer) => layer !== "rgba(0, 0, 0, 0) 0px 0px 0px 0px")
              .join(", ") || "none"
          : value
      slots.push({ key, label: "", value: summary, sourceId, colorIndex })
      sources.push({
        id: sourceId,
        appliesTo: [key],
        colorIndex,
        kind: info?.kind ?? "auto",
        label: info?.label ?? "default",
        token: info?.token,
        detail: info?.detail === value ? undefined : info?.detail,
      })
    }
    return {
      id,
      label,
      relatedProperties,
      slots,
      sources,
      accent: "neutral",
      value: values.map(([, value]) => value).join(" · "),
    }
  }

  const backgroundColor =
    computed.backgroundColor === "rgba(0, 0, 0, 0)" ? "transparent" : computed.backgroundColor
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
    positionMetric(element, computed, byProp, ancestors),
    appearanceMetric(
      "background",
      "Background",
      ["background-color", "background-image", "background"],
      computed.backgroundImage === "none"
        ? [["color", backgroundColor, findFirst(["background-color", "background"])]]
        : [
            ["color", backgroundColor, findFirst(["background-color", "background"])],
            ["image", computed.backgroundImage, findFirst(["background-image", "background"])],
          ],
    ),
    appearanceMetric(
      "shadow",
      "Shadow",
      ["box-shadow"],
      [["box", computed.boxShadow, byProp.get("box-shadow")]],
    ),
  ]
}

import type { ComponentMeta } from "../../../../index-component-meta"
import { formatPx, parsePx } from "./css-tracer"
import type {
  BoxRect,
  BoxSides,
  CalloutLayout,
  ContrastInfo,
  DiscoveredPart,
  DistanceBracket,
  ElementGeometry,
  GapBand,
  RelativeMeasurement,
} from "./types"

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
  zoom: number,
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

  const innerTop = containerRect.y + (border.top + padding.top) * zoom
  const innerBottom =
    containerRect.y + containerRect.height - (border.bottom + padding.bottom) * zoom
  const innerLeft = containerRect.x + (border.left + padding.left) * zoom
  const innerRight = containerRect.x + containerRect.width - (border.right + padding.right) * zoom

  const bands: GapBand[] = []
  const seen = new Set<string>()

  // Horizontal gaps between horizontally adjacent children on overlapping rows
  if (colGap > 0) {
    const scaledColGap = colGap * zoom
    const tol = 2.5 * zoom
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
        if (
          dist >= Math.max(0.5, scaledColGap - tol) &&
          dist <= scaledColGap + tol &&
          dist < bestDist
        ) {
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
            value: Math.round((w / zoom) * 10) / 10,
          })
        }
      }
    }
  }

  // Vertical gaps between vertically adjacent children in overlapping columns
  if (rowGap > 0) {
    const scaledRowGap = rowGap * zoom
    const tol = 2.5 * zoom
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
        if (
          dist >= Math.max(0.5, scaledRowGap - tol) &&
          dist <= scaledRowGap + tol &&
          dist < bestDist
        ) {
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
            value: Math.round((h / zoom) * 10) / 10,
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
  zoom = 1,
): ElementGeometry {
  const safeZoom = zoom > 0 ? zoom : 1
  const canvasRect = canvasEl.getBoundingClientRect()
  const raw = element.getBoundingClientRect()
  const style = getComputedStyle(element)

  const rect: BoxRect = {
    x: raw.left - canvasRect.left,
    y: raw.top - canvasRect.top,
    width: raw.width,
    height: raw.height,
  }
  const cssSize = {
    width: raw.width / safeZoom,
    height: raw.height / safeZoom,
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
    x: rect.x + (border.left + padding.left) * safeZoom,
    y: rect.y + (border.top + padding.top) * safeZoom,
    width: Math.max(
      0,
      rect.width - (border.left + border.right + padding.left + padding.right) * safeZoom,
    ),
    height: Math.max(
      0,
      rect.height - (border.top + border.bottom + padding.top + padding.bottom) * safeZoom,
    ),
  }
  const cssContentSize = {
    width: Math.max(0, cssSize.width - border.left - border.right - padding.left - padding.right),
    height: Math.max(0, cssSize.height - border.top - border.bottom - padding.top - padding.bottom),
  }

  const rowGap = parsePx(style.rowGap)
  const colGap = parsePx(style.columnGap)
  const gapBands = computeGapBands(element, canvasRect, rect, padding, border, style, safeZoom)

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
    const leftDist = (rect.x - leftEdge) / safeZoom
    const rightDist = (rightEdge - (rect.x + rect.width)) / safeZoom
    const topDist = (rect.y - topEdge) / safeZoom
    const bottomDist = (bottomEdge - (rect.y + rect.height)) / safeZoom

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
    zoom: safeZoom,
    rect,
    cssSize,
    contentRect,
    cssContentSize,
    padding,
    margin,
    border,
    borderRadii: {
      tl: parsePx(style.borderTopLeftRadius),
      tr: parsePx(style.borderTopRightRadius),
      br: parsePx(style.borderBottomRightRadius),
      bl: parsePx(style.borderBottomLeftRadius),
    },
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

let contrastCanvasCtx: CanvasRenderingContext2D | null = null

function parseColorToSrgb(color: string): [number, number, number, number] | null {
  if (typeof document === "undefined" || !color || color === "transparent") return null
  if (!contrastCanvasCtx) {
    const canvas = document.createElement("canvas")
    canvas.width = 1
    canvas.height = 1
    contrastCanvasCtx = canvas.getContext("2d", { willReadFrequently: true })
  }
  const ctx = contrastCanvasCtx
  if (!ctx) return null
  ctx.clearRect(0, 0, 1, 1)
  ctx.fillStyle = "rgba(0, 0, 0, 0)"
  ctx.fillStyle = color
  ctx.fillRect(0, 0, 1, 1)
  const data = ctx.getImageData(0, 0, 1, 1).data
  return [data[0]!, data[1]!, data[2]!, data[3]! / 255]
}

function relativeLuminance(r: number, g: number, b: number): number {
  const toLinear = (c: number) => {
    const s = c / 255
    return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4
  }
  return 0.2126 * toLinear(r) + 0.7152 * toLinear(g) + 0.0722 * toLinear(b)
}

function compositeOver(
  fg: [number, number, number, number],
  bg: [number, number, number, number],
): [number, number, number, number] {
  const a = fg[3]
  const outA = a + bg[3] * (1 - a)
  if (outA <= 0) return [0, 0, 0, 0]
  return [
    Math.round((fg[0] * a + bg[0] * bg[3] * (1 - a)) / outA),
    Math.round((fg[1] * a + bg[1] * bg[3] * (1 - a)) / outA),
    Math.round((fg[2] * a + bg[2] * bg[3] * (1 - a)) / outA),
    outA,
  ]
}

export function computeContrastInfo(element: Element): ContrastInfo | null {
  if (typeof window === "undefined") return null
  const style = getComputedStyle(element)
  const fgRgba = parseColorToSrgb(style.color)
  if (!fgRgba || fgRgba[3] < 0.05) return null

  // Walk up ancestors collecting translucent background layers until an opaque layer is reached
  const layers: [number, number, number, number][] = []
  let bgCss = ""
  let cur: Element | null = element
  while (cur) {
    const bgStr = getComputedStyle(cur).backgroundColor
    const parsed = parseColorToSrgb(bgStr)
    if (parsed && parsed[3] > 0.01) {
      layers.unshift(parsed)
      if (!bgCss) bgCss = bgStr
      if (parsed[3] >= 0.99) break
    }
    cur = cur.parentElement
  }

  // Fallback page base if all ancestors were transparent
  const isDark = document.documentElement.classList.contains("dark")
  let resolvedBg: [number, number, number, number] = isDark ? [9, 9, 11, 1] : [255, 255, 255, 1]
  for (const layer of layers) {
    resolvedBg = compositeOver(layer, resolvedBg)
  }

  const resolvedFg = fgRgba[3] < 0.99 ? compositeOver(fgRgba, resolvedBg) : fgRgba
  const l1 = relativeLuminance(resolvedFg[0], resolvedFg[1], resolvedFg[2])
  const l2 = relativeLuminance(resolvedBg[0], resolvedBg[1], resolvedBg[2])
  const ratio = (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05)
  const rounded = Math.round(ratio * 10) / 10
  const fontSize = parsePx(style.fontSize)
  const fontWeight = Number.parseFloat(style.fontWeight) || 400
  const isLarge = fontSize >= 18.66 || (fontSize >= 14 && fontWeight >= 700)

  const grade: ContrastInfo["grade"] =
    ratio >= 7 ? "AAA" : ratio >= 4.5 ? "AA" : isLarge && ratio >= 3 ? "AA Large" : "Fail"

  return {
    ratio: rounded,
    grade,
    fg: style.color,
    bg: bgCss || (isDark ? "#09090b" : "#ffffff"),
  }
}

export function measureRelativeDistance(
  fromEl: Element,
  toEl: Element,
  canvasEl: Element,
  meta?: ComponentMeta,
  zoom = 1,
): RelativeMeasurement | null {
  if (fromEl === toEl) return null
  const safeZoom = zoom > 0 ? zoom : 1
  const canvasRect = canvasEl.getBoundingClientRect()
  const ar = fromEl.getBoundingClientRect()
  const br = toEl.getBoundingClientRect()
  if (ar.width < 1 || ar.height < 1 || br.width < 1 || br.height < 1) return null

  const a: BoxRect = {
    x: ar.left - canvasRect.left,
    y: ar.top - canvasRect.top,
    width: ar.width,
    height: ar.height,
  }
  const b: BoxRect = {
    x: br.left - canvasRect.left,
    y: br.top - canvasRect.top,
    width: br.width,
    height: br.height,
  }

  const calipers: DistanceBracket[] = []
  const guides: { x1: number; y1: number; x2: number; y2: number }[] = []

  const aRight = a.x + a.width
  const aBottom = a.y + a.height
  const bRight = b.x + b.width
  const bBottom = b.y + b.height

  const bInsideA =
    b.x >= a.x - 1 && bRight <= aRight + 1 && b.y >= a.y - 1 && bBottom <= aBottom + 1
  const aInsideB =
    a.x >= b.x - 1 && aRight <= bRight + 1 && a.y >= b.y - 1 && aBottom <= bBottom + 1

  if (bInsideA || aInsideB) {
    const outer = bInsideA ? a : b
    const inner = bInsideA ? b : a
    const midY = inner.y + inner.height / 2
    const midX = inner.x + inner.width / 2

    const left = (inner.x - outer.x) / safeZoom
    const right = (outer.x + outer.width - (inner.x + inner.width)) / safeZoom
    const top = (inner.y - outer.y) / safeZoom
    const bottom = (outer.y + outer.height - (inner.y + inner.height)) / safeZoom

    if (left >= 1) {
      calipers.push({
        axis: "x",
        x1: outer.x,
        y1: midY,
        x2: inner.x,
        y2: midY,
        value: left,
        label: formatPx(left),
      })
    }
    if (right >= 1) {
      calipers.push({
        axis: "x",
        x1: inner.x + inner.width,
        y1: midY,
        x2: outer.x + outer.width,
        y2: midY,
        value: right,
        label: formatPx(right),
      })
    }
    if (top >= 1) {
      calipers.push({
        axis: "y",
        x1: midX,
        y1: outer.y,
        x2: midX,
        y2: inner.y,
        value: top,
        label: formatPx(top),
      })
    }
    if (bottom >= 1) {
      calipers.push({
        axis: "y",
        x1: midX,
        y1: inner.y + inner.height,
        x2: midX,
        y2: outer.y + outer.height,
        value: bottom,
        label: formatPx(bottom),
      })
    }
  } else {
    // Disjoint or partially overlapping: measure horizontal and/or vertical separation
    const aMidX = a.x + a.width / 2
    const aMidY = a.y + a.height / 2
    const bMidX = b.x + b.width / 2
    const bMidY = b.y + b.height / 2

    // Horizontal separation
    if (b.x > aRight + 0.5) {
      const dist = (b.x - aRight) / safeZoom
      const yOverlapStart = Math.max(a.y, b.y)
      const yOverlapEnd = Math.min(aBottom, bBottom)
      const y = yOverlapEnd > yOverlapStart ? (yOverlapStart + yOverlapEnd) / 2 : aMidY
      calipers.push({
        axis: "x",
        x1: aRight,
        y1: y,
        x2: b.x,
        y2: y,
        value: dist,
        label: formatPx(dist),
      })
      if (yOverlapEnd <= yOverlapStart) {
        guides.push({ x1: b.x, y1: Math.min(y, b.y), x2: b.x, y2: Math.max(y, bBottom) })
      }
    } else if (a.x > bRight + 0.5) {
      const dist = (a.x - bRight) / safeZoom
      const yOverlapStart = Math.max(a.y, b.y)
      const yOverlapEnd = Math.min(aBottom, bBottom)
      const y = yOverlapEnd > yOverlapStart ? (yOverlapStart + yOverlapEnd) / 2 : aMidY
      calipers.push({
        axis: "x",
        x1: bRight,
        y1: y,
        x2: a.x,
        y2: y,
        value: dist,
        label: formatPx(dist),
      })
      if (yOverlapEnd <= yOverlapStart) {
        guides.push({ x1: bRight, y1: Math.min(y, b.y), x2: bRight, y2: Math.max(y, bBottom) })
      }
    }

    // Vertical separation
    if (b.y > aBottom + 0.5) {
      const dist = (b.y - aBottom) / safeZoom
      const xOverlapStart = Math.max(a.x, b.x)
      const xOverlapEnd = Math.min(aRight, bRight)
      const x = xOverlapEnd > xOverlapStart ? (xOverlapStart + xOverlapEnd) / 2 : aMidX
      calipers.push({
        axis: "y",
        x1: x,
        y1: aBottom,
        x2: x,
        y2: b.y,
        value: dist,
        label: formatPx(dist),
      })
      if (xOverlapEnd <= xOverlapStart) {
        guides.push({ x1: Math.min(x, b.x), y1: b.y, x2: Math.max(x, bRight), y2: b.y })
      }
    } else if (a.y > bBottom + 0.5) {
      const dist = (a.y - bBottom) / safeZoom
      const xOverlapStart = Math.max(a.x, b.x)
      const xOverlapEnd = Math.min(aRight, bRight)
      const x = xOverlapEnd > xOverlapStart ? (xOverlapStart + xOverlapEnd) / 2 : aMidX
      calipers.push({
        axis: "y",
        x1: x,
        y1: bBottom,
        x2: x,
        y2: a.y,
        value: dist,
        label: formatPx(dist),
      })
      if (xOverlapEnd <= xOverlapStart) {
        guides.push({ x1: Math.min(x, b.x), y1: bBottom, x2: Math.max(x, bRight), y2: bBottom })
      }
    }

    // If neither separated horizontally nor vertically (partial overlap), show center-edge offsets
    if (calipers.length === 0) {
      const dx = Math.abs(b.x - a.x) / safeZoom
      const dy = Math.abs(b.y - a.y) / safeZoom
      if (dx >= 1) {
        calipers.push({
          axis: "x",
          x1: Math.min(a.x, b.x),
          y1: bMidY,
          x2: Math.max(a.x, b.x),
          y2: bMidY,
          value: dx,
          label: formatPx(dx),
        })
      }
      if (dy >= 1) {
        calipers.push({
          axis: "y",
          x1: bMidX,
          y1: Math.min(a.y, b.y),
          x2: bMidX,
          y2: Math.max(a.y, b.y),
          value: dy,
          label: formatPx(dy),
        })
      }
    }
  }

  return {
    targetRect: b,
    targetLabel: resolvePartName(toEl, meta) ?? `<${toEl.tagName.toLowerCase()}>`,
    calipers,
    guides,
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

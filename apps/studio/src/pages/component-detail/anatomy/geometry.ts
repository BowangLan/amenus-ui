import type { ComponentMeta } from "../../../../index-component-meta"
import { formatPx, parsePx } from "./css-tracer"
import type {
  BoxRect,
  BoxSides,
  CalloutLayout,
  DiscoveredPart,
  DistanceBracket,
  ElementGeometry,
  GapBand,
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

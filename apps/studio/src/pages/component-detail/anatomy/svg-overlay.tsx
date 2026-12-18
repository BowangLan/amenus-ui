import type { ReactNode } from "react"
import { formatPx } from "./css-tracer"
import { placeMeasurements, type MeasurementLabel } from "./measurement-layout"
import type {
  DistanceBracket,
  CalloutLayout,
  CanvasHighlightTarget,
  ElementInspection,
  RelativeMeasurement,
} from "./types"

export function AnatomySvgOverlay({
  width,
  height,
  dark,
  showCallouts,
  showGuides,
  callouts,
  activePartId,
  activeInspection,
  hasActiveTarget,
  canvasHighlight,
  relativeMeasurement,
}: {
  width: number
  height: number
  dark: boolean
  showCallouts: boolean
  showGuides: boolean
  callouts: CalloutLayout[]
  activePartId: string | null
  activeInspection: ElementInspection | null
  hasActiveTarget: boolean
  canvasHighlight: CanvasHighlightTarget | null
  relativeMeasurement: RelativeMeasurement | null
}) {
  if (width <= 0 || height <= 0) return null

  const palette = dark
    ? {
        calloutBg: "#ea580c",
        calloutActive: "#fb923c",
        calloutLine: "#fb923c",
        calloutText: "#09090b",
        padFill: "rgba(74, 222, 128, 0.2)",
        padStroke: "#4ade80",
        gapFill: "rgba(251, 146, 60, 0.24)",
        gapStroke: "#fb923c",
        contentFill: "rgba(96, 165, 250, 0.16)",
        boxStroke: "#38bdf8",
        guideLine: "rgba(251, 146, 60, 0.42)",
        bracketStroke: "#f97316",
        pillBg: "rgba(24, 24, 27, 0.92)",
        pillText: "#fafafa",
        caliperStroke: "#f43f5e",
        caliperFill: "#e11d48",
        radiusStroke: "#a78bfa",
        borderSpotlight: "#38bdf8",
        typeSpotlight: "rgba(167, 139, 250, 0.22)",
      }
    : {
        calloutBg: "#c2410c",
        calloutActive: "#ea580c",
        calloutLine: "#c2410c",
        calloutText: "#ffffff",
        padFill: "rgba(22, 163, 74, 0.22)",
        padStroke: "#15803d",
        gapFill: "rgba(234, 88, 12, 0.22)",
        gapStroke: "#c2410c",
        contentFill: "rgba(59, 130, 246, 0.14)",
        boxStroke: "#0284c7",
        guideLine: "rgba(234, 88, 12, 0.34)",
        bracketStroke: "#c2410c",
        pillBg: "rgba(255, 255, 255, 0.94)",
        pillText: "#18181b",
        caliperStroke: "#e11d48",
        caliperFill: "#e11d48",
        radiusStroke: "#7c3aed",
        borderSpotlight: "#0284c7",
        typeSpotlight: "rgba(124, 58, 237, 0.14)",
      }

  const geom = hasActiveTarget ? activeInspection?.geometry : null
  const z = geom?.zoom ?? 1
  const padV = geom
    ? {
        top: geom.padding.top * z,
        right: geom.padding.right * z,
        bottom: geom.padding.bottom * z,
        left: geom.padding.left * z,
      }
    : { top: 0, right: 0, bottom: 0, left: 0 }
  const bdrV = geom
    ? {
        top: geom.border.top * z,
        right: geom.border.right * z,
        bottom: geom.border.bottom * z,
        left: geom.border.left * z,
      }
    : { top: 0, right: 0, bottom: 0, left: 0 }
  const ext = 11

  const calloutsHiddenByGuides = Boolean(showGuides && geom)

  const padSideOpacity = (side: "top" | "right" | "bottom" | "left") => {
    if (!canvasHighlight) return 1
    if (canvasHighlight.kind === "padding") {
      return canvasHighlight.sides.includes(side) ? 1 : 0.16
    }
    return 0.18
  }
  const padSideSpotlit = (side: "top" | "right" | "bottom" | "left") =>
    canvasHighlight?.kind === "padding" && canvasHighlight.sides.includes(side)

  const gapAxisOpacity = (axis: "row" | "column") => {
    if (!canvasHighlight) return 1
    if (canvasHighlight.kind === "gap") {
      return canvasHighlight.axes.includes(axis) ? 1 : 0.16
    }
    return 0.18
  }
  const gapAxisSpotlit = (axis: "row" | "column") =>
    canvasHighlight?.kind === "gap" && canvasHighlight.axes.includes(axis)

  const sizeAxisOpacity = (axis: "width" | "height") => {
    if (!canvasHighlight) return 1
    if (canvasHighlight.kind === "size") {
      return canvasHighlight.axes.includes(axis) ? 1 : 0.2
    }
    return 0.35
  }

  const readoutOpacity = (key: string) => {
    if (key === "pad-t") return padSideOpacity("top")
    if (key === "pad-b") return padSideOpacity("bottom")
    if (key === "pad-l") return padSideOpacity("left")
    if (key === "pad-r") return padSideOpacity("right")
    if (key.startsWith("gap-x-")) return gapAxisOpacity("column")
    if (key.startsWith("gap-y-")) return gapAxisOpacity("row")
    return 1
  }

  const labels: MeasurementLabel[] = []
  const brackets: (DistanceBracket & { key: string; color: string; opacity: number })[] = []
  if (showGuides && geom) {
    const { x, y, width: w, height: h } = geom.rect
    const right = x + w
    const bottom = y + h
    // Small controls near a parent edge (for example, a close button) have
    // more room outside that edge than on top of their siblings.
    const parent = geom.parentRect
    const above = parent && y >= parent.y && y - parent.y <= 24 && parent.y >= 60 && h <= 48
    const outerRight = parent ? parent.x + parent.width : right
    const rightInset = outerRight - right
    function bracket(
      key: string,
      kind: "size" | "relative" | "distance",
      line: DistanceBracket,
      color: string,
      opacity = 1,
    ) {
      brackets.push({ ...line, key, color, opacity })
      if (kind === "distance" && line.value < 10) return
      const anchorX = (line.x1 + line.x2) / 2
      const anchorY = (line.y1 + line.y2) / 2
      labels.push({
        key,
        kind,
        text: line.label,
        color,
        opacity,
        anchorX,
        anchorY,
        x:
          anchorX +
          (kind === "distance" && line.axis === "y" ? (above && line.y2 === y ? -16 : 16) : 0),
        y: anchorY - (kind === "distance" && line.axis === "x" ? 12 : 0),
      })
    }
    if (relativeMeasurement) {
      relativeMeasurement.calipers.forEach((line, i) =>
        bracket("relative-" + i, "relative", line, palette.caliperStroke),
      )
    } else {
      if (w >= 14) {
        const baseline = above ? Math.max(50, parent.y - 24) : Math.min(height - 11, bottom + 13)
        bracket(
          "width",
          "size",
          {
            axis: "x",
            x1: x,
            x2: right,
            y1: baseline,
            y2: baseline,
            value: geom.cssSize.width,
            label: formatPx(geom.cssSize.width),
          },
          palette.boxStroke,
          sizeAxisOpacity("width"),
        )
      }
      if (h >= 14) {
        const outside = rightInset >= 0 && rightInset <= 24 ? outerRight : right
        const baseline = Math.min(width - 16, outside + 18)
        bracket(
          "height",
          "size",
          {
            axis: "y",
            x1: baseline,
            x2: baseline,
            y1: y,
            y2: bottom,
            value: geom.cssSize.height,
            label: formatPx(geom.cssSize.height),
          },
          palette.boxStroke,
          sizeAxisOpacity("height"),
        )
      }
    }

    function spacing(
      key: string,
      value: number,
      anchorX: number,
      anchorY: number,
      side: "top" | "left" | "right",
    ) {
      const text = formatPx(value)
      const offset = Math.max(11, text.length * 3.25 + 5) + 3
      labels.push({
        key,
        text,
        anchorX,
        anchorY,
        kind: "spacing",
        opacity: readoutOpacity(key),
        color: key.startsWith("pad") ? palette.padStroke : palette.gapStroke,
        x: anchorX + (side === "top" ? 0 : side === "left" ? -offset : offset),
        y: anchorY - (side === "top" ? 11 : 0),
      })
    }
    const pad = geom.padding
    if (pad.left > 0.5) spacing("pad-l", pad.left, x + bdrV.left + padV.left / 2, y - ext, "top")
    if (pad.right > 0.5)
      spacing("pad-r", pad.right, right - bdrV.right - padV.right / 2, y - ext, "top")
    if (pad.top > 0.5) spacing("pad-t", pad.top, x - ext, y + bdrV.top + padV.top / 2, "left")
    if (pad.bottom > 0.5)
      spacing("pad-b", pad.bottom, x - ext, bottom - bdrV.bottom - padV.bottom / 2, "left")
    const counts = { x: 0, y: 0 }
    for (const band of geom.gapBands) {
      const i = counts[band.axis]++
      if (i >= 2) continue
      if (band.axis === "x")
        spacing("gap-x-" + i, band.value, band.x + band.width / 2, y - ext, "top")
      else spacing("gap-y-" + i, band.value, right + ext, band.y + band.height / 2, "right")
    }
    if (!relativeMeasurement)
      geom.distances.forEach((line, i) =>
        bracket("distance-" + i, "distance", line, palette.bracketStroke),
      )
  }
  const placed = geom ? placeMeasurements(labels, width, height, geom.rect) : []

  return (
    <svg
      aria-hidden="true"
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      className="pointer-events-none absolute inset-0 z-20 overflow-visible select-none"
    >
      {/* 1. Active Hover/Pin Anatomical Lines, Box Model Bands & Dimension Brackets */}
      {showGuides && geom && (
        <g>
          {/* Full-canvas dashed alignment guides along hovered element's 4 edges (HIG style) */}
          <g stroke={palette.guideLine} strokeWidth="1" strokeDasharray="4 4">
            <line x1={0} y1={geom.rect.y} x2={width} y2={geom.rect.y} />
            <line
              x1={0}
              y1={geom.rect.y + geom.rect.height}
              x2={width}
              y2={geom.rect.y + geom.rect.height}
            />
            <line x1={geom.rect.x} y1={0} x2={geom.rect.x} y2={height} />
            <line
              x1={geom.rect.x + geom.rect.width}
              y1={0}
              x2={geom.rect.x + geom.rect.width}
              y2={height}
            />
          </g>

          {/* Content box tint (Image 1 soft sky blue) */}
          <rect
            x={geom.contentRect.x}
            y={geom.contentRect.y}
            width={geom.contentRect.width}
            height={geom.contentRect.height}
            fill={palette.contentFill}
          />

          {/* Padding bands + extension hairlines (Image 1 emerald green) */}
          {geom.padding.top > 0.5 && (
            <g opacity={padSideOpacity("top")} style={{ transition: "opacity 120ms ease-out" }}>
              <rect
                x={geom.rect.x + bdrV.left}
                y={geom.rect.y + bdrV.top}
                width={Math.max(0, geom.rect.width - bdrV.left - bdrV.right)}
                height={padV.top}
                fill={palette.padFill}
                fillOpacity={padSideSpotlit("top") ? 1.5 : 1}
              />
              <line
                x1={geom.rect.x - ext}
                y1={geom.rect.y + bdrV.top}
                x2={geom.rect.x + geom.rect.width}
                y2={geom.rect.y + bdrV.top}
                stroke={palette.padStroke}
                strokeWidth={padSideSpotlit("top") ? 1.5 : 1}
              />
              <line
                x1={geom.rect.x - ext}
                y1={geom.rect.y + bdrV.top + padV.top}
                x2={geom.rect.x + geom.rect.width}
                y2={geom.rect.y + bdrV.top + padV.top}
                stroke={palette.padStroke}
                strokeWidth={padSideSpotlit("top") ? 1.5 : 1}
              />
            </g>
          )}

          {geom.padding.bottom > 0.5 && (
            <g opacity={padSideOpacity("bottom")} style={{ transition: "opacity 120ms ease-out" }}>
              <rect
                x={geom.rect.x + bdrV.left}
                y={geom.rect.y + geom.rect.height - bdrV.bottom - padV.bottom}
                width={Math.max(0, geom.rect.width - bdrV.left - bdrV.right)}
                height={padV.bottom}
                fill={palette.padFill}
                fillOpacity={padSideSpotlit("bottom") ? 1.5 : 1}
              />
              <line
                x1={geom.rect.x - ext}
                y1={geom.rect.y + geom.rect.height - bdrV.bottom - padV.bottom}
                x2={geom.rect.x + geom.rect.width}
                y2={geom.rect.y + geom.rect.height - bdrV.bottom - padV.bottom}
                stroke={palette.padStroke}
                strokeWidth={padSideSpotlit("bottom") ? 1.5 : 1}
              />
              <line
                x1={geom.rect.x - ext}
                y1={geom.rect.y + geom.rect.height - bdrV.bottom}
                x2={geom.rect.x + geom.rect.width}
                y2={geom.rect.y + geom.rect.height - bdrV.bottom}
                stroke={palette.padStroke}
                strokeWidth={padSideSpotlit("bottom") ? 1.5 : 1}
              />
            </g>
          )}

          {geom.padding.left > 0.5 && (
            <g opacity={padSideOpacity("left")} style={{ transition: "opacity 120ms ease-out" }}>
              <rect
                x={geom.rect.x + bdrV.left}
                y={geom.rect.y + bdrV.top}
                width={padV.left}
                height={Math.max(0, geom.rect.height - bdrV.top - bdrV.bottom)}
                fill={palette.padFill}
                fillOpacity={padSideSpotlit("left") ? 1.5 : 1}
              />
              <line
                x1={geom.rect.x + bdrV.left}
                y1={geom.rect.y - ext}
                x2={geom.rect.x + bdrV.left}
                y2={geom.rect.y + geom.rect.height}
                stroke={palette.padStroke}
                strokeWidth={padSideSpotlit("left") ? 1.5 : 1}
              />
              <line
                x1={geom.rect.x + bdrV.left + padV.left}
                y1={geom.rect.y - ext}
                x2={geom.rect.x + bdrV.left + padV.left}
                y2={geom.rect.y + geom.rect.height}
                stroke={palette.padStroke}
                strokeWidth={padSideSpotlit("left") ? 1.5 : 1}
              />
            </g>
          )}

          {geom.padding.right > 0.5 && (
            <g opacity={padSideOpacity("right")} style={{ transition: "opacity 120ms ease-out" }}>
              <rect
                x={geom.rect.x + geom.rect.width - bdrV.right - padV.right}
                y={geom.rect.y + bdrV.top}
                width={padV.right}
                height={Math.max(0, geom.rect.height - bdrV.top - bdrV.bottom)}
                fill={palette.padFill}
                fillOpacity={padSideSpotlit("right") ? 1.5 : 1}
              />
              <line
                x1={geom.rect.x + geom.rect.width - bdrV.right - padV.right}
                y1={geom.rect.y - ext}
                x2={geom.rect.x + geom.rect.width - bdrV.right - padV.right}
                y2={geom.rect.y + geom.rect.height}
                stroke={palette.padStroke}
                strokeWidth={padSideSpotlit("right") ? 1.5 : 1}
              />
              <line
                x1={geom.rect.x + geom.rect.width - bdrV.right}
                y1={geom.rect.y - ext}
                x2={geom.rect.x + geom.rect.width - bdrV.right}
                y2={geom.rect.y + geom.rect.height}
                stroke={palette.padStroke}
                strokeWidth={padSideSpotlit("right") ? 1.5 : 1}
              />
            </g>
          )}

          {/* Flex / Grid gap bands + extension hairlines (Image 1 orange) */}
          {geom.gapBands.map((band, idx) => {
            const axisName = band.axis === "x" ? "column" : "row"
            const spotlit = gapAxisSpotlit(axisName)
            return (
              <g
                key={`gap-${band.axis}-${idx}`}
                opacity={gapAxisOpacity(axisName)}
                style={{ transition: "opacity 120ms ease-out" }}
              >
                <rect
                  x={band.x}
                  y={band.y}
                  width={band.width}
                  height={band.height}
                  fill={palette.gapFill}
                  fillOpacity={spotlit ? 1.5 : 1}
                />
                {band.axis === "x" ? (
                  <>
                    <line
                      x1={band.x}
                      y1={geom.rect.y - ext}
                      x2={band.x}
                      y2={geom.rect.y + geom.rect.height}
                      stroke={palette.gapStroke}
                      strokeWidth={spotlit ? 1.5 : 1}
                    />
                    <line
                      x1={band.x + band.width}
                      y1={geom.rect.y - ext}
                      x2={band.x + band.width}
                      y2={geom.rect.y + geom.rect.height}
                      stroke={palette.gapStroke}
                      strokeWidth={spotlit ? 1.5 : 1}
                    />
                  </>
                ) : (
                  <>
                    <line
                      x1={geom.rect.x}
                      y1={band.y}
                      x2={geom.rect.x + geom.rect.width + ext}
                      y2={band.y}
                      stroke={palette.gapStroke}
                      strokeWidth={spotlit ? 1.5 : 1}
                    />
                    <line
                      x1={geom.rect.x}
                      y1={band.y + band.height}
                      x2={geom.rect.x + geom.rect.width + ext}
                      y2={band.y + band.height}
                      stroke={palette.gapStroke}
                      strokeWidth={spotlit ? 1.5 : 1}
                    />
                  </>
                )}
              </g>
            )
          })}

          {/* Outer element border box outline */}
          <rect
            x={geom.rect.x}
            y={geom.rect.y}
            width={geom.rect.width}
            height={geom.rect.height}
            fill="none"
            stroke={palette.boxStroke}
            strokeWidth="1.25"
          />

          {/* Corner Radius Spotlight Arcs when hovering a Radius pill/row */}
          {canvasHighlight?.kind === "radius" && (
            <g>
              {(() => {
                const maxR = Math.min(geom.rect.width, geom.rect.height) / 2
                const corners: {
                  key: "tl" | "tr" | "br" | "bl"
                  rawR: number
                  render: (r: number) => ReactNode
                }[] = [
                  {
                    key: "tl",
                    rawR: geom.borderRadii.tl,
                    render: (r) => (
                      <g key="rad-tl">
                        <path
                          d={`M ${geom.rect.x} ${geom.rect.y + r} A ${r} ${r} 0 0 1 ${geom.rect.x + r} ${geom.rect.y}`}
                          fill="none"
                          stroke={palette.radiusStroke}
                          strokeWidth="2.5"
                        />
                        <circle
                          cx={geom.rect.x + r}
                          cy={geom.rect.y + r}
                          r="2"
                          fill={palette.radiusStroke}
                        />
                        <line
                          x1={geom.rect.x + r}
                          y1={geom.rect.y + r}
                          x2={geom.rect.x + r * 0.29}
                          y2={geom.rect.y + r * 0.29}
                          stroke={palette.radiusStroke}
                          strokeWidth="1"
                          strokeDasharray="2 2"
                        />
                      </g>
                    ),
                  },
                  {
                    key: "tr",
                    rawR: geom.borderRadii.tr,
                    render: (r) => (
                      <g key="rad-tr">
                        <path
                          d={`M ${geom.rect.x + geom.rect.width - r} ${geom.rect.y} A ${r} ${r} 0 0 1 ${geom.rect.x + geom.rect.width} ${geom.rect.y + r}`}
                          fill="none"
                          stroke={palette.radiusStroke}
                          strokeWidth="2.5"
                        />
                        <circle
                          cx={geom.rect.x + geom.rect.width - r}
                          cy={geom.rect.y + r}
                          r="2"
                          fill={palette.radiusStroke}
                        />
                      </g>
                    ),
                  },
                  {
                    key: "br",
                    rawR: geom.borderRadii.br,
                    render: (r) => (
                      <g key="rad-br">
                        <path
                          d={`M ${geom.rect.x + geom.rect.width} ${geom.rect.y + geom.rect.height - r} A ${r} ${r} 0 0 1 ${geom.rect.x + geom.rect.width - r} ${geom.rect.y + geom.rect.height}`}
                          fill="none"
                          stroke={palette.radiusStroke}
                          strokeWidth="2.5"
                        />
                        <circle
                          cx={geom.rect.x + geom.rect.width - r}
                          cy={geom.rect.y + geom.rect.height - r}
                          r="2"
                          fill={palette.radiusStroke}
                        />
                      </g>
                    ),
                  },
                  {
                    key: "bl",
                    rawR: geom.borderRadii.bl,
                    render: (r) => (
                      <g key="rad-bl">
                        <path
                          d={`M ${geom.rect.x + r} ${geom.rect.y + geom.rect.height} A ${r} ${r} 0 0 1 ${geom.rect.x} ${geom.rect.y + geom.rect.height - r}`}
                          fill="none"
                          stroke={palette.radiusStroke}
                          strokeWidth="2.5"
                        />
                        <circle
                          cx={geom.rect.x + r}
                          cy={geom.rect.y + geom.rect.height - r}
                          r="2"
                          fill={palette.radiusStroke}
                        />
                      </g>
                    ),
                  },
                ]
                return corners
                  .filter((c) => canvasHighlight.corners.includes(c.key) && c.rawR > 0.5)
                  .map((c) => c.render(Math.min(c.rawR * z, maxR)))
              })()}
            </g>
          )}

          {/* Border Stroke Spotlight when hovering a Border pill/row */}
          {canvasHighlight?.kind === "border" && (
            <g stroke={palette.borderSpotlight} strokeWidth="2.5">
              {canvasHighlight.sides.includes("top") && (
                <line
                  x1={geom.rect.x}
                  y1={geom.rect.y}
                  x2={geom.rect.x + geom.rect.width}
                  y2={geom.rect.y}
                />
              )}
              {canvasHighlight.sides.includes("bottom") && (
                <line
                  x1={geom.rect.x}
                  y1={geom.rect.y + geom.rect.height}
                  x2={geom.rect.x + geom.rect.width}
                  y2={geom.rect.y + geom.rect.height}
                />
              )}
              {canvasHighlight.sides.includes("left") && (
                <line
                  x1={geom.rect.x}
                  y1={geom.rect.y}
                  x2={geom.rect.x}
                  y2={geom.rect.y + geom.rect.height}
                />
              )}
              {canvasHighlight.sides.includes("right") && (
                <line
                  x1={geom.rect.x + geom.rect.width}
                  y1={geom.rect.y}
                  x2={geom.rect.x + geom.rect.width}
                  y2={geom.rect.y + geom.rect.height}
                />
              )}
            </g>
          )}

          {/* Typography Line-Box Spotlight when hovering a Type pill/row */}
          {canvasHighlight?.kind === "type" && (
            <g>
              <rect
                x={geom.contentRect.x}
                y={geom.contentRect.y}
                width={geom.contentRect.width}
                height={geom.contentRect.height}
                fill={palette.typeSpotlight}
                stroke={palette.radiusStroke}
                strokeWidth="1"
                strokeDasharray="3 2"
              />
            </g>
          )}
        </g>
      )}

      {/* 1b. Figma-Style Relative Distance Calipers (when an element is pinned and user hovers another element) */}
      {showGuides && relativeMeasurement && (
        <g>
          {/* Target element dashed rose outline */}
          <rect
            x={relativeMeasurement.targetRect.x}
            y={relativeMeasurement.targetRect.y}
            width={relativeMeasurement.targetRect.width}
            height={relativeMeasurement.targetRect.height}
            fill="rgba(244, 63, 94, 0.08)"
            stroke={palette.caliperStroke}
            strokeWidth="1.25"
            strokeDasharray="3 2"
          />

          {/* Dashed alignment projection guides */}
          {relativeMeasurement.guides.map((g, idx) => (
            <line
              key={`rel-guide-${idx}`}
              x1={g.x1}
              y1={g.y1}
              x2={g.x2}
              y2={g.y2}
              stroke={palette.caliperStroke}
              strokeOpacity="0.45"
              strokeWidth="1"
              strokeDasharray="3 3"
            />
          ))}
        </g>
      )}

      {brackets.map(({ key, axis, x1, y1, x2, y2, color, opacity }) => (
        <path
          key={key}
          d={
            axis === "x"
              ? `M ${x1} ${y1} H ${x2} M ${x1} ${y1 - 3.5} v 7 M ${x2} ${y2 - 3.5} v 7`
              : `M ${x1} ${y1} V ${y2} M ${x1 - 3.5} ${y1} h 7 M ${x2 - 3.5} ${y2} h 7`
          }
          stroke={color}
          strokeWidth={relativeMeasurement ? 1.25 : 1}
          opacity={opacity}
          fill="none"
        />
      ))}
      {/* Draw leaders below every label so they never run through the text. */}
      {placed.map(({ key, anchorX, anchorY, x, y, color, opacity, width: w, height: h }) =>
        Math.abs(anchorX - x) > w / 2 + 4 || Math.abs(anchorY - y) > h / 2 + 4 ? (
          <line
            key={key}
            x1={anchorX}
            y1={anchorY}
            x2={x}
            y2={y}
            stroke={color}
            opacity={opacity}
            strokeWidth="0.9"
          />
        ) : null,
      )}
      {placed.map(({ key, kind, text, x, y, width: w, height: h, color, opacity }) => (
        <g
          key={key}
          data-measurement={key}
          transform={`translate(${x} ${y})`}
          opacity={opacity}
          style={{ transition: "opacity 120ms ease-out" }}
        >
          <rect
            x={-w / 2}
            y={-h / 2}
            width={w}
            height={h}
            rx={3.5}
            fill={kind === "relative" ? palette.caliperFill : palette.pillBg}
            stroke={kind === "spacing" || kind === "relative" ? "none" : color}
            strokeWidth="0.85"
          />
          <text
            y={3.2}
            textAnchor="middle"
            fill={kind === "size" ? palette.pillText : kind === "relative" ? "#ffffff" : color}
            fontSize="9.5"
            fontWeight="700"
            fontFamily="var(--ui-mono)"
          >
            {text}
          </text>
        </g>
      ))}

      {/* 2. Numbered Anatomy Callout Pins & Leader Lines (Image 2 EightShapes style)
          Automatically cross-fades out while active hover/pin measurement guides are shown so
          callout badges and leader lines never overlap box-model redlines or numbers. */}
      {showCallouts && (
        <g
          opacity={calloutsHiddenByGuides ? 0 : 1}
          style={{ transition: "opacity 120ms ease-out" }}
        >
          {callouts.map((c) => {
            const isActive = activePartId === c.id
            const dimmed = hasActiveTarget && !isActive
            const pathD =
              c.elbowX !== undefined && c.elbowY !== undefined
                ? c.side === "top" || c.side === "bottom"
                  ? `M ${c.badgeX} ${c.badgeY} L ${c.badgeX} ${c.elbowY} L ${c.anchorX} ${c.elbowY} L ${c.anchorX} ${c.anchorY}`
                  : `M ${c.badgeX} ${c.badgeY} L ${c.elbowX} ${c.badgeY} L ${c.elbowX} ${c.anchorY} L ${c.anchorX} ${c.anchorY}`
                : `M ${c.badgeX} ${c.badgeY} L ${c.anchorX} ${c.anchorY}`

            return (
              <g
                key={c.id}
                opacity={dimmed ? 0.22 : 1}
                style={{ transition: "opacity 120ms ease-out" }}
              >
                <path
                  d={pathD}
                  fill="none"
                  stroke={isActive ? palette.calloutActive : palette.calloutLine}
                  strokeWidth={isActive ? 1.5 : 1}
                />
                <circle
                  cx={c.anchorX}
                  cy={c.anchorY}
                  r={isActive ? 3 : 2.25}
                  fill={isActive ? palette.calloutActive : palette.calloutLine}
                />
                <circle
                  cx={c.badgeX}
                  cy={c.badgeY}
                  r={isActive ? 10.5 : 9.5}
                  fill={isActive ? palette.calloutActive : palette.calloutBg}
                />
                <text
                  x={c.badgeX}
                  y={c.badgeY + 3.5}
                  textAnchor="middle"
                  fill={palette.calloutText}
                  fontSize="10"
                  fontWeight="700"
                  fontFamily="var(--ui-sans)"
                >
                  {c.index}
                </text>
              </g>
            )
          })}
        </g>
      )}
    </svg>
  )
}

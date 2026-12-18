import type { ReactNode } from "react"
import { formatPx } from "./css-tracer"
import type {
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

  // Relax 1D label coordinates so adjacent measurement readouts (e.g. left pad 10, gap 6, right pad 10
  // on a narrow button) never collide with each other.
  const relaxLabels = (
    items: { key: string; pos: number; text: string; color: string }[],
    minGap: number,
  ) => {
    if (items.length <= 1) return items.map((item) => ({ ...item, drawPos: item.pos }))
    const sorted = [...items].sort((a, b) => a.pos - b.pos)
    const coords = sorted.map((item) => item.pos)
    for (let pass = 0; pass < 6; pass++) {
      for (let i = 1; i < coords.length; i++) {
        const diff = coords[i]! - coords[i - 1]!
        if (diff < minGap) {
          const shift = (minGap - diff) / 2
          coords[i - 1]! -= shift
          coords[i]! += shift
        }
      }
    }
    return sorted.map((item, i) => ({ ...item, drawPos: coords[i]! }))
  }

  const topReadouts = geom
    ? relaxLabels(
        [
          ...(geom.padding.left > 0.5
            ? [
                {
                  key: "pad-l",
                  pos: geom.rect.x + bdrV.left + padV.left / 2,
                  text: formatPx(geom.padding.left),
                  color: palette.padStroke,
                },
              ]
            : []),
          ...geom.gapBands
            .filter((b) => b.axis === "x")
            .slice(0, 2)
            .map((band, idx) => ({
              key: `gap-x-${idx}`,
              pos: band.x + band.width / 2,
              text: formatPx(band.value),
              color: palette.gapStroke,
            })),
          ...(geom.padding.right > 0.5
            ? [
                {
                  key: "pad-r",
                  pos: geom.rect.x + geom.rect.width - bdrV.right - padV.right / 2,
                  text: formatPx(geom.padding.right),
                  color: palette.padStroke,
                },
              ]
            : []),
        ],
        20,
      )
    : []

  const leftReadouts = geom
    ? relaxLabels(
        [
          ...(geom.padding.top > 0.5
            ? [
                {
                  key: "pad-t",
                  pos: geom.rect.y + bdrV.top + padV.top / 2,
                  text: formatPx(geom.padding.top),
                  color: palette.padStroke,
                },
              ]
            : []),
          ...(geom.padding.bottom > 0.5
            ? [
                {
                  key: "pad-b",
                  pos: geom.rect.y + geom.rect.height - bdrV.bottom - padV.bottom / 2,
                  text: formatPx(geom.padding.bottom),
                  color: palette.padStroke,
                },
              ]
            : []),
        ],
        14,
      )
    : []

  const rightGapReadouts = geom
    ? relaxLabels(
        geom.gapBands
          .filter((b) => b.axis === "y")
          .slice(0, 2)
          .map((band, idx) => ({
            key: `gap-y-${idx}`,
            pos: band.y + band.height / 2,
            text: formatPx(band.value),
            color: palette.gapStroke,
          })),
        14,
      )
    : []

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

          {/* Collision-free top/left/right measurement readouts */}
          {topReadouts.map((item) => (
            <text
              key={item.key}
              x={item.drawPos}
              y={geom.rect.y - ext - 4}
              textAnchor="middle"
              fill={item.color}
              opacity={readoutOpacity(item.key)}
              fontSize="10"
              fontWeight="700"
              fontFamily="var(--ui-mono)"
              style={{ transition: "opacity 120ms ease-out" }}
            >
              {item.text}
            </text>
          ))}
          {leftReadouts.map((item) => (
            <text
              key={item.key}
              x={geom.rect.x - ext - 4}
              y={item.drawPos + 3.5}
              textAnchor="end"
              fill={item.color}
              opacity={readoutOpacity(item.key)}
              fontSize="10"
              fontWeight="700"
              fontFamily="var(--ui-mono)"
              style={{ transition: "opacity 120ms ease-out" }}
            >
              {item.text}
            </text>
          ))}
          {rightGapReadouts.map((item) => (
            <text
              key={item.key}
              x={geom.rect.x + geom.rect.width + ext + 4}
              y={item.drawPos + 3.5}
              textAnchor="start"
              fill={item.color}
              opacity={readoutOpacity(item.key)}
              fontSize="10"
              fontWeight="700"
              fontFamily="var(--ui-mono)"
              style={{ transition: "opacity 120ms ease-out" }}
            >
              {item.text}
            </text>
          ))}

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

          {/* Parent distance / inset brackets (Image 3 HIG-style I-bars; hidden during relative caliper measure) */}
          {!relativeMeasurement &&
            geom.distances.map((dist, idx) => (
              <g key={`dist-${dist.axis}-${idx}`}>
                <line
                  x1={dist.x1}
                  y1={dist.y1}
                  x2={dist.x2}
                  y2={dist.y2}
                  stroke={palette.bracketStroke}
                  strokeWidth="1"
                />
                {dist.axis === "x" ? (
                  <>
                    <line
                      x1={dist.x1}
                      y1={dist.y1 - 3.5}
                      x2={dist.x1}
                      y2={dist.y1 + 3.5}
                      stroke={palette.bracketStroke}
                      strokeWidth="1"
                    />
                    <line
                      x1={dist.x2}
                      y1={dist.y2 - 3.5}
                      x2={dist.x2}
                      y2={dist.y2 + 3.5}
                      stroke={palette.bracketStroke}
                      strokeWidth="1"
                    />
                    {dist.value >= 10 && (
                      <g transform={`translate(${(dist.x1 + dist.x2) / 2}, ${dist.y1 - 8})`}>
                        <rect
                          x={-11}
                          y={-7}
                          width={22}
                          height={13}
                          rx={3}
                          fill={palette.pillBg}
                          stroke={palette.bracketStroke}
                          strokeWidth="0.75"
                        />
                        <text
                          x={0}
                          y={2.5}
                          textAnchor="middle"
                          fill={palette.bracketStroke}
                          fontSize="9"
                          fontWeight="700"
                          fontFamily="var(--ui-mono)"
                        >
                          {dist.label}
                        </text>
                      </g>
                    )}
                  </>
                ) : (
                  <>
                    <line
                      x1={dist.x1 - 3.5}
                      y1={dist.y1}
                      x2={dist.x1 + 3.5}
                      y2={dist.y1}
                      stroke={palette.bracketStroke}
                      strokeWidth="1"
                    />
                    <line
                      x1={dist.x2 - 3.5}
                      y1={dist.y2}
                      x2={dist.x2 + 3.5}
                      y2={dist.y2}
                      stroke={palette.bracketStroke}
                      strokeWidth="1"
                    />
                    {dist.value >= 10 && (
                      <g transform={`translate(${dist.x1 + 14}, ${(dist.y1 + dist.y2) / 2})`}>
                        <rect
                          x={-11}
                          y={-6.5}
                          width={22}
                          height={13}
                          rx={3}
                          fill={palette.pillBg}
                          stroke={palette.bracketStroke}
                          strokeWidth="0.75"
                        />
                        <text
                          x={0}
                          y={3}
                          textAnchor="middle"
                          fill={palette.bracketStroke}
                          fontSize="9"
                          fontWeight="700"
                          fontFamily="var(--ui-mono)"
                        >
                          {dist.label}
                        </text>
                      </g>
                    )}
                  </>
                )}
              </g>
            ))}

          {/* Outer width & height dimension brackets (hidden during relative caliper measure to prevent pill overlap) */}
          {!relativeMeasurement && geom.rect.width >= 14 && (
            <g opacity={sizeAxisOpacity("width")} style={{ transition: "opacity 120ms ease-out" }}>
              {(() => {
                const y = Math.min(height - 10, geom.rect.y + geom.rect.height + 12)
                const midX = geom.rect.x + geom.rect.width / 2
                const label = `${formatPx(geom.cssSize.width)}`
                const pillW = Math.max(24, label.length * 6.5 + 10)
                return (
                  <>
                    <line
                      x1={geom.rect.x}
                      y1={y}
                      x2={geom.rect.x + geom.rect.width}
                      y2={y}
                      stroke={palette.boxStroke}
                      strokeWidth="1"
                    />
                    <line
                      x1={geom.rect.x}
                      y1={y - 3.5}
                      x2={geom.rect.x}
                      y2={y + 3.5}
                      stroke={palette.boxStroke}
                      strokeWidth="1"
                    />
                    <line
                      x1={geom.rect.x + geom.rect.width}
                      y1={y - 3.5}
                      x2={geom.rect.x + geom.rect.width}
                      y2={y + 3.5}
                      stroke={palette.boxStroke}
                      strokeWidth="1"
                    />
                    <rect
                      x={midX - pillW / 2}
                      y={y - 7.5}
                      width={pillW}
                      height={15}
                      rx={3.5}
                      fill={palette.pillBg}
                      stroke={palette.boxStroke}
                      strokeWidth="0.85"
                    />
                    <text
                      x={midX}
                      y={y + 3}
                      textAnchor="middle"
                      fill={palette.pillText}
                      fontSize="9.5"
                      fontWeight="600"
                      fontFamily="var(--ui-mono)"
                    >
                      {label}
                    </text>
                  </>
                )
              })()}
            </g>
          )}

          {!relativeMeasurement && geom.rect.height >= 14 && (
            <g opacity={sizeAxisOpacity("height")} style={{ transition: "opacity 120ms ease-out" }}>
              {(() => {
                const x = Math.min(width - 18, geom.rect.x + geom.rect.width + 12)
                const midY = geom.rect.y + geom.rect.height / 2
                const label = `${formatPx(geom.cssSize.height)}`
                const pillW = Math.max(24, label.length * 6.5 + 10)
                return (
                  <>
                    <line
                      x1={x}
                      y1={geom.rect.y}
                      x2={x}
                      y2={geom.rect.y + geom.rect.height}
                      stroke={palette.boxStroke}
                      strokeWidth="1"
                    />
                    <line
                      x1={x - 3.5}
                      y1={geom.rect.y}
                      x2={x + 3.5}
                      y2={geom.rect.y}
                      stroke={palette.boxStroke}
                      strokeWidth="1"
                    />
                    <line
                      x1={x - 3.5}
                      y1={geom.rect.y + geom.rect.height}
                      x2={x + 3.5}
                      y2={geom.rect.y + geom.rect.height}
                      stroke={palette.boxStroke}
                      strokeWidth="1"
                    />
                    <rect
                      x={x - pillW / 2}
                      y={midY - 7.5}
                      width={pillW}
                      height={15}
                      rx={3.5}
                      fill={palette.pillBg}
                      stroke={palette.boxStroke}
                      strokeWidth="0.85"
                    />
                    <text
                      x={x}
                      y={midY + 3}
                      textAnchor="middle"
                      fill={palette.pillText}
                      fontSize="9.5"
                      fontWeight="600"
                      fontFamily="var(--ui-mono)"
                    >
                      {label}
                    </text>
                  </>
                )
              })()}
            </g>
          )}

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

          {/* Precision rose distance calipers + solid high-contrast pixel pills */}
          {relativeMeasurement.calipers.map((c, idx) => {
            const midX = (c.x1 + c.x2) / 2
            const midY = (c.y1 + c.y2) / 2
            const pillW = Math.max(22, c.label.length * 6.2 + 8)
            return (
              <g key={`rel-cal-${idx}`}>
                <line
                  x1={c.x1}
                  y1={c.y1}
                  x2={c.x2}
                  y2={c.y2}
                  stroke={palette.caliperStroke}
                  strokeWidth="1.25"
                />
                {c.axis === "x" ? (
                  <>
                    <line
                      x1={c.x1}
                      y1={c.y1 - 4}
                      x2={c.x1}
                      y2={c.y1 + 4}
                      stroke={palette.caliperStroke}
                      strokeWidth="1.25"
                    />
                    <line
                      x1={c.x2}
                      y1={c.y2 - 4}
                      x2={c.x2}
                      y2={c.y2 + 4}
                      stroke={palette.caliperStroke}
                      strokeWidth="1.25"
                    />
                  </>
                ) : (
                  <>
                    <line
                      x1={c.x1 - 4}
                      y1={c.y1}
                      x2={c.x1 + 4}
                      y2={c.y1}
                      stroke={palette.caliperStroke}
                      strokeWidth="1.25"
                    />
                    <line
                      x1={c.x2 - 4}
                      y1={c.y2}
                      x2={c.x2 + 4}
                      y2={c.y2}
                      stroke={palette.caliperStroke}
                      strokeWidth="1.25"
                    />
                  </>
                )}
                <rect
                  x={midX - pillW / 2}
                  y={midY - 7.5}
                  width={pillW}
                  height={15}
                  rx={3.5}
                  fill={palette.caliperFill}
                />
                <text
                  x={midX}
                  y={midY + 3.2}
                  textAnchor="middle"
                  fill="#ffffff"
                  fontSize="9.5"
                  fontWeight="700"
                  fontFamily="var(--ui-mono)"
                >
                  {c.label}
                </text>
              </g>
            )
          })}
        </g>
      )}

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

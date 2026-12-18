import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type MouseEvent as ReactMouseEvent,
  type ReactNode,
} from "react"
import { Link } from "react-router"
import {
  ArrowUpRight,
  ChevronRight,
  CodeXml,
  Layers,
  Pin,
  PinOff,
  SlidersHorizontal,
} from "@amenus/ui/lib/icons"
import { Badge } from "@amenus/ui/components/badge"
import { Button } from "@amenus/ui/components/button"
import type { ComponentMeta } from "../../../index-component-meta"
import {
  discoverAnatomyParts,
  formatPx,
  inspectElement,
  layoutCalloutBadges,
  type CalloutLayout,
  type CanvasHighlightTarget,
  type DiscoveredPart,
  type ElementInspection,
  type OverviewMetric,
} from "../../lib/anatomy-inspector"
import { impactUrl } from "../../lib/impact"
import { HighlightedCodeBlock } from "./component-docs-sections"
import { systems } from "./design-systems"

function useDesignSystemState() {
  const [state, setState] = useState({
    system: "neutral",
    dark: false,
    mounted: false,
  })

  useEffect(() => {
    const root = document.documentElement
    const sync = () =>
      setState({
        system: root.dataset.designSystem || "neutral",
        dark: root.classList.contains("dark"),
        mounted: true,
      })
    sync()
    const observer = new MutationObserver(sync)
    observer.observe(root, {
      attributes: true,
      attributeFilter: ["data-design-system", "class"],
    })
    return () => observer.disconnect()
  }, [])

  return state
}

function PartKindGlyph({ kind }: { kind: DiscoveredPart["kind"] }) {
  if (kind === "text") {
    return (
      <span
        aria-hidden="true"
        className="inline-flex size-4 shrink-0 items-center justify-center font-serif text-[13px] font-semibold text-muted-foreground"
      >
        T
      </span>
    )
  }
  if (kind === "icon") {
    return (
      <svg
        aria-hidden="true"
        viewBox="0 0 12 12"
        className="size-3.5 shrink-0 text-muted-foreground"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.25"
      >
        <circle cx="6" cy="6" r="4" />
        <circle cx="6" cy="6" r="1.2" fill="currentColor" stroke="none" />
      </svg>
    )
  }
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 12 12"
      className="size-3.5 shrink-0 text-muted-foreground"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.25"
    >
      <path d="M6 1.5 10.5 6 6 10.5 1.5 6Z" />
    </svg>
  )
}

function AnatomySvgOverlay({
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
      }

  const geom = hasActiveTarget ? activeInspection?.geometry : null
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
                  pos: geom.rect.x + geom.border.left + geom.padding.left / 2,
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
                  pos: geom.rect.x + geom.rect.width - geom.border.right - geom.padding.right / 2,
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
                  pos: geom.rect.y + geom.border.top + geom.padding.top / 2,
                  text: formatPx(geom.padding.top),
                  color: palette.padStroke,
                },
              ]
            : []),
          ...(geom.padding.bottom > 0.5
            ? [
                {
                  key: "pad-b",
                  pos:
                    geom.rect.y + geom.rect.height - geom.border.bottom - geom.padding.bottom / 2,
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
                x={geom.rect.x + geom.border.left}
                y={geom.rect.y + geom.border.top}
                width={Math.max(0, geom.rect.width - geom.border.left - geom.border.right)}
                height={geom.padding.top}
                fill={palette.padFill}
                fillOpacity={padSideSpotlit("top") ? 1.5 : 1}
              />
              <line
                x1={geom.rect.x - ext}
                y1={geom.rect.y + geom.border.top}
                x2={geom.rect.x + geom.rect.width}
                y2={geom.rect.y + geom.border.top}
                stroke={palette.padStroke}
                strokeWidth={padSideSpotlit("top") ? 1.5 : 1}
              />
              <line
                x1={geom.rect.x - ext}
                y1={geom.rect.y + geom.border.top + geom.padding.top}
                x2={geom.rect.x + geom.rect.width}
                y2={geom.rect.y + geom.border.top + geom.padding.top}
                stroke={palette.padStroke}
                strokeWidth={padSideSpotlit("top") ? 1.5 : 1}
              />
            </g>
          )}

          {geom.padding.bottom > 0.5 && (
            <g opacity={padSideOpacity("bottom")} style={{ transition: "opacity 120ms ease-out" }}>
              <rect
                x={geom.rect.x + geom.border.left}
                y={geom.rect.y + geom.rect.height - geom.border.bottom - geom.padding.bottom}
                width={Math.max(0, geom.rect.width - geom.border.left - geom.border.right)}
                height={geom.padding.bottom}
                fill={palette.padFill}
                fillOpacity={padSideSpotlit("bottom") ? 1.5 : 1}
              />
              <line
                x1={geom.rect.x - ext}
                y1={geom.rect.y + geom.rect.height - geom.border.bottom - geom.padding.bottom}
                x2={geom.rect.x + geom.rect.width}
                y2={geom.rect.y + geom.rect.height - geom.border.bottom - geom.padding.bottom}
                stroke={palette.padStroke}
                strokeWidth={padSideSpotlit("bottom") ? 1.5 : 1}
              />
              <line
                x1={geom.rect.x - ext}
                y1={geom.rect.y + geom.rect.height - geom.border.bottom}
                x2={geom.rect.x + geom.rect.width}
                y2={geom.rect.y + geom.rect.height - geom.border.bottom}
                stroke={palette.padStroke}
                strokeWidth={padSideSpotlit("bottom") ? 1.5 : 1}
              />
            </g>
          )}

          {geom.padding.left > 0.5 && (
            <g opacity={padSideOpacity("left")} style={{ transition: "opacity 120ms ease-out" }}>
              <rect
                x={geom.rect.x + geom.border.left}
                y={geom.rect.y + geom.border.top}
                width={geom.padding.left}
                height={Math.max(0, geom.rect.height - geom.border.top - geom.border.bottom)}
                fill={palette.padFill}
                fillOpacity={padSideSpotlit("left") ? 1.5 : 1}
              />
              <line
                x1={geom.rect.x + geom.border.left}
                y1={geom.rect.y - ext}
                x2={geom.rect.x + geom.border.left}
                y2={geom.rect.y + geom.rect.height}
                stroke={palette.padStroke}
                strokeWidth={padSideSpotlit("left") ? 1.5 : 1}
              />
              <line
                x1={geom.rect.x + geom.border.left + geom.padding.left}
                y1={geom.rect.y - ext}
                x2={geom.rect.x + geom.border.left + geom.padding.left}
                y2={geom.rect.y + geom.rect.height}
                stroke={palette.padStroke}
                strokeWidth={padSideSpotlit("left") ? 1.5 : 1}
              />
            </g>
          )}

          {geom.padding.right > 0.5 && (
            <g opacity={padSideOpacity("right")} style={{ transition: "opacity 120ms ease-out" }}>
              <rect
                x={geom.rect.x + geom.rect.width - geom.border.right - geom.padding.right}
                y={geom.rect.y + geom.border.top}
                width={geom.padding.right}
                height={Math.max(0, geom.rect.height - geom.border.top - geom.border.bottom)}
                fill={palette.padFill}
                fillOpacity={padSideSpotlit("right") ? 1.5 : 1}
              />
              <line
                x1={geom.rect.x + geom.rect.width - geom.border.right - geom.padding.right}
                y1={geom.rect.y - ext}
                x2={geom.rect.x + geom.rect.width - geom.border.right - geom.padding.right}
                y2={geom.rect.y + geom.rect.height}
                stroke={palette.padStroke}
                strokeWidth={padSideSpotlit("right") ? 1.5 : 1}
              />
              <line
                x1={geom.rect.x + geom.rect.width - geom.border.right}
                y1={geom.rect.y - ext}
                x2={geom.rect.x + geom.rect.width - geom.border.right}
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

          {/* Parent distance / inset brackets (Image 3 HIG-style I-bars) */}
          {geom.distances.map((dist, idx) => (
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

          {/* Outer width & height dimension brackets (bottom & right of hovered element) */}
          {geom.rect.width >= 14 && (
            <g opacity={sizeAxisOpacity("width")} style={{ transition: "opacity 120ms ease-out" }}>
              {(() => {
                const y = Math.min(height - 10, geom.rect.y + geom.rect.height + 12)
                const midX = geom.rect.x + geom.rect.width / 2
                const label = `${formatPx(geom.rect.width)}`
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

          {geom.rect.height >= 14 && (
            <g opacity={sizeAxisOpacity("height")} style={{ transition: "opacity 120ms ease-out" }}>
              {(() => {
                const x = Math.min(width - 18, geom.rect.x + geom.rect.width + 12)
                const midY = geom.rect.y + geom.rect.height / 2
                const label = `${formatPx(geom.rect.height)}`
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

const METRIC_ACCENT_STYLES: Record<
  OverviewMetric["accent"],
  { dot: string; label: string; activeBorder: string }
> = {
  blue: {
    dot: "bg-sky-500",
    label: "text-sky-700 dark:text-sky-400",
    activeBorder: "border-sky-500/60 bg-sky-500/6 dark:border-sky-400/50 dark:bg-sky-400/8",
  },
  emerald: {
    dot: "bg-emerald-500",
    label: "text-emerald-700 dark:text-emerald-400",
    activeBorder:
      "border-emerald-500/60 bg-emerald-500/6 dark:border-emerald-400/50 dark:bg-emerald-400/8",
  },
  orange: {
    dot: "bg-orange-500",
    label: "text-orange-700 dark:text-orange-400",
    activeBorder:
      "border-orange-500/60 bg-orange-500/6 dark:border-orange-400/50 dark:bg-orange-400/8",
  },
  neutral: {
    dot: "bg-muted-foreground/60",
    label: "text-muted-foreground",
    activeBorder: "border-foreground/30 bg-muted/50",
  },
}

const LINK_GROUP_STYLES = [
  {
    dot: "bg-emerald-500",
    slotActive:
      "border-emerald-500/70 bg-emerald-500/15 text-foreground ring-1 ring-emerald-500/40",
    rowActive: "bg-emerald-500/10 ring-1 ring-emerald-500/35",
    badge:
      "bg-emerald-500/12 text-emerald-700 border-emerald-500/30 dark:text-emerald-300 dark:border-emerald-400/30",
  },
  {
    dot: "bg-sky-500",
    slotActive: "border-sky-500/70 bg-sky-500/15 text-foreground ring-1 ring-sky-500/40",
    rowActive: "bg-sky-500/10 ring-1 ring-sky-500/35",
    badge: "bg-sky-500/12 text-sky-700 border-sky-500/30 dark:text-sky-300 dark:border-sky-400/30",
  },
  {
    dot: "bg-amber-500",
    slotActive: "border-amber-500/70 bg-amber-500/15 text-foreground ring-1 ring-amber-500/40",
    rowActive: "bg-amber-500/10 ring-1 ring-amber-500/35",
    badge:
      "bg-amber-500/12 text-amber-700 border-amber-500/30 dark:text-amber-300 dark:border-amber-400/30",
  },
  {
    dot: "bg-violet-500",
    slotActive: "border-violet-500/70 bg-violet-500/15 text-foreground ring-1 ring-violet-500/40",
    rowActive: "bg-violet-500/10 ring-1 ring-violet-500/35",
    badge:
      "bg-violet-500/12 text-violet-700 border-violet-500/30 dark:text-violet-300 dark:border-violet-400/30",
  },
] as const

const MUTED_LINK_STYLE = {
  dot: "bg-muted-foreground/45",
  slotActive: "border-foreground/30 bg-muted text-foreground ring-1 ring-foreground/20",
  rowActive: "bg-muted/60 ring-1 ring-border",
  badge: "bg-muted/70 text-muted-foreground border-border/70",
}

function getLinkStyle(colorIndex: number) {
  if (colorIndex < 0) return MUTED_LINK_STYLE
  return LINK_GROUP_STYLES[colorIndex % LINK_GROUP_STYLES.length]!
}

function MetricProvenanceCard({
  metric,
  active,
  hasMatchingTraces,
  system,
  dark,
  onToggle,
  onCanvasHighlight,
}: {
  metric: OverviewMetric
  active: boolean
  hasMatchingTraces: boolean
  system: string
  dark: boolean
  onToggle: () => void
  onCanvasHighlight: (target: CanvasHighlightTarget | null) => void
}) {
  const accent = METRIC_ACCENT_STYLES[metric.accent]
  const [hoveredSourceId, setHoveredSourceId] = useState<string | null>(null)
  const hasMultipleSources = metric.sources.length > 1

  return (
    <div
      onMouseLeave={() => {
        setHoveredSourceId(null)
        onCanvasHighlight(null)
      }}
      className={`group grid min-w-0 content-start gap-2 rounded-lg border px-2.5 py-2 transition-colors ${
        active
          ? accent.activeBorder
          : "border-border/70 bg-muted/20 hover:border-border hover:bg-muted/30"
      }`}
    >
      {/* Top row: Metric label + interactive per-value slot pills */}
      <div className="flex min-w-0 flex-wrap items-center justify-between gap-1.5">
        <button
          type="button"
          aria-pressed={active}
          disabled={!hasMatchingTraces}
          onClick={onToggle}
          title={
            hasMatchingTraces
              ? `Filter property trace to ${metric.label.toLowerCase()}`
              : `No direct ${metric.label.toLowerCase()} CSS rules on this element`
          }
          className="inline-flex shrink-0 items-center gap-1.5 text-left text-[10px] font-semibold tracking-wide uppercase disabled:cursor-default"
        >
          <span aria-hidden="true" className={`size-1.5 shrink-0 rounded-full ${accent.dot}`} />
          <span className={accent.label}>{metric.label}</span>
        </button>

        {/* Value slots: hovering any value highlights the token/formula that computes it */}
        <div className="flex min-w-0 flex-wrap items-center justify-end gap-1">
          {metric.slots.map((slot) => {
            const style = getLinkStyle(slot.colorIndex)
            const isHighlighted = hoveredSourceId === slot.sourceId
            const isDimmed = hoveredSourceId !== null && !isHighlighted
            return (
              <span
                key={`${metric.id}-slot-${slot.key}`}
                onMouseEnter={() => {
                  setHoveredSourceId(slot.sourceId)
                  onCanvasHighlight(slot.canvasTarget ?? null)
                }}
                onMouseLeave={() => {
                  setHoveredSourceId(null)
                  onCanvasHighlight(null)
                }}
                className={`inline-flex cursor-default items-center gap-1 rounded-sm border px-1.5 py-0.5 font-mono text-[10.5px] leading-none transition-all tabular-nums ${
                  isHighlighted
                    ? style.slotActive
                    : "border-border/70 bg-background/85 text-foreground"
                } ${isDimmed ? "opacity-40" : "opacity-100"}`}
              >
                {hasMultipleSources && (
                  <span
                    aria-hidden="true"
                    className={`size-1.5 shrink-0 rounded-full ${style.dot}`}
                  />
                )}
                {slot.label !== "ALL" && slot.label !== "GAP" && (
                  <span className="text-[9px] font-medium text-muted-foreground">{slot.label}</span>
                )}
                <span className="font-semibold">{slot.value}</span>
              </span>
            )
          })}
        </div>
      </div>

      {/* Bottom rows: Each token/formula explicitly tagged with the value slot(s) it drives */}
      <div className="grid min-w-0 gap-1 border-t border-border/50 pt-1.5">
        {metric.sources.map((src) => {
          const style = getLinkStyle(src.colorIndex)
          const isHighlighted = hoveredSourceId === src.id
          const isDimmed = hoveredSourceId !== null && !isHighlighted
          return (
            <div
              key={`${metric.id}-${src.id}`}
              onMouseEnter={() => {
                setHoveredSourceId(src.id)
                onCanvasHighlight(src.canvasTarget ?? null)
              }}
              onMouseLeave={() => {
                setHoveredSourceId(null)
                onCanvasHighlight(null)
              }}
              className={`-mx-1 flex min-w-0 flex-wrap items-center gap-x-1 gap-y-0.5 rounded-sm px-1 py-0.5 font-mono text-[10px] leading-tight transition-all ${
                isHighlighted ? style.rowActive : "hover:bg-muted/40"
              } ${isDimmed ? "opacity-40" : "opacity-100"}`}
            >
              {/* Explicit slot target badges showing ALL values this token/formula controls */}
              <span className="inline-flex shrink-0 items-center gap-0.5">
                {hasMultipleSources && (
                  <span
                    aria-hidden="true"
                    className={`me-0.5 size-1.5 shrink-0 rounded-full ${style.dot}`}
                  />
                )}
                {src.appliesTo.map((target) => (
                  <span
                    key={`${src.id}-${target}`}
                    className={`rounded-[3px] border px-1 py-px text-[9px] font-semibold uppercase ${style.badge}`}
                  >
                    {target}
                  </span>
                ))}
              </span>

              {src.token ? (
                <Link
                  to={impactUrl(src.token, system, dark)}
                  className="inline-flex max-w-full items-center gap-0.5 truncate rounded-xs border border-border/80 bg-background px-1 py-0.5 text-foreground hover:bg-control-hover"
                  title={`Trace ${src.token} in Impact`}
                >
                  <span className="truncate">{src.label}</span>
                  <ArrowUpRight className="size-2.5 shrink-0 text-muted-foreground" />
                </Link>
              ) : src.kind === "formula" ? (
                <code className="max-w-full truncate rounded-xs bg-background/80 px-1 py-0.5 text-foreground">
                  {src.label}
                </code>
              ) : (
                <span
                  className={`truncate ${
                    src.kind === "auto" ? "text-muted-foreground" : "text-foreground/90"
                  }`}
                >
                  {src.label}
                </span>
              )}

              {src.detail && (
                <span className="truncate text-muted-foreground tabular-nums" title={src.detail}>
                  {src.detail.startsWith("→")
                    ? src.detail
                    : src.token || src.kind === "formula"
                      ? `= ${src.detail}`
                      : `· ${src.detail}`}
                </span>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}

function ElementTracePanel({
  inspection,
  pinned,
  system,
  dark,
  onSelectElement,
  onUnpin,
  onCanvasHighlight,
}: {
  inspection: ElementInspection | null
  pinned: boolean
  system: string
  dark: boolean
  onSelectElement: (el: Element, pin: boolean) => void
  onUnpin: () => void
  onCanvasHighlight: (target: CanvasHighlightTarget | null) => void
}) {
  const [activeMetricId, setActiveMetricId] = useState<OverviewMetric["id"] | null>(null)

  if (!inspection) {
    return (
      <div className="rounded-b-xl border-t bg-card px-4 py-3.5 text-xs text-muted-foreground">
        Hover any element in the canvas above to inspect live pixel measurements, spacing guides,
        and CSS variable traces.
      </div>
    )
  }

  const { metrics, propertyTraces, localOverrides, ancestors, tagName, slot, partName, hooks } =
    inspection

  const systemLabel =
    system === "neutral" ? "Neutral" : (systems[system as keyof typeof systems] ?? system)

  const activeMetric = activeMetricId
    ? (metrics.find((m) => m.id === activeMetricId) ?? null)
    : null
  const activeProps = activeMetric ? new Set(activeMetric.relatedProperties) : null
  const filteredTraces = activeProps
    ? propertyTraces.filter((t) => activeProps.has(t.property))
    : propertyTraces
  const visibleTraces = filteredTraces.length > 0 ? filteredTraces : propertyTraces

  return (
    <div className="grid min-w-0 divide-y border-t bg-card">
      {/* Header: DOM Breadcrumb + Pin status */}
      <div className="flex flex-wrap items-center justify-between gap-2 bg-muted/25 px-3.5 py-2">
        <div className="flex min-w-0 flex-wrap items-center gap-1 text-xs">
          {ancestors.map((item, idx) => {
            const isLast = idx === ancestors.length - 1
            return (
              <span key={`${item.label}-${idx}`} className="inline-flex items-center gap-1">
                {idx > 0 && <ChevronRight className="size-3 text-muted-foreground" />}
                <button
                  type="button"
                  onMouseEnter={() => {
                    if (!pinned) onSelectElement(item.element, false)
                  }}
                  onClick={() => onSelectElement(item.element, true)}
                  className={`rounded-sm px-1.5 py-0.5 font-mono text-[11px] transition-colors ${
                    isLast
                      ? "bg-foreground/10 font-semibold text-foreground"
                      : "text-muted-foreground hover:bg-control-hover hover:text-foreground"
                  }`}
                >
                  {item.label}
                </button>
              </span>
            )
          })}
          {!ancestors.length && (
            <span className="font-mono font-semibold text-foreground">
              {partName ?? `<${tagName}>`}
            </span>
          )}
          {slot && (
            <code className="ms-1 rounded-sm border bg-background px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground">
              data-slot="{slot}"
            </code>
          )}
          {hooks.slice(0, 3).map((hook) => (
            <Link
              key={hook}
              to={impactUrl(hook, system, dark)}
              className="rounded-sm border bg-background px-1.5 py-0.5 font-mono text-[10px] text-foreground hover:bg-control-hover"
            >
              {hook}
            </Link>
          ))}
        </div>

        <div className="flex shrink-0 items-center gap-1.5">
          <span className="font-mono text-[11px] text-muted-foreground">
            {systemLabel} · {dark ? "Dark" : "Light"}
          </span>
          {pinned && (
            <Button size="xs" variant="secondary" onClick={onUnpin}>
              <PinOff /> Unpin
            </Button>
          )}
        </div>
      </div>

      {/* Enhanced Live Measurements & Provenance Cards */}
      <div className="grid grid-cols-1 gap-2 p-3 sm:grid-cols-2 lg:grid-cols-3">
        {metrics.map((metric) => {
          const propSet = new Set(metric.relatedProperties)
          const hasMatchingTraces = propertyTraces.some((t) => propSet.has(t.property))
          const isSelected = activeMetricId === metric.id && hasMatchingTraces
          return (
            <MetricProvenanceCard
              key={metric.id}
              metric={metric}
              active={isSelected}
              hasMatchingTraces={hasMatchingTraces}
              system={system}
              dark={dark}
              onToggle={() => setActiveMetricId((prev) => (prev === metric.id ? null : metric.id))}
              onCanvasHighlight={onCanvasHighlight}
            />
          )
        })}
      </div>

      {/* Local Scoped Variable Overrides (e.g. .ui-control-sm overriding --ui-control) */}
      {localOverrides.length > 0 && (
        <div className="flex flex-wrap items-center gap-1.5 bg-muted/15 px-3.5 py-2 text-[11px]">
          <span className="font-medium text-muted-foreground">Scoped variables:</span>
          {localOverrides.slice(0, 6).map((item) => (
            <span
              key={item.name}
              className="inline-flex items-center gap-1 rounded-sm border bg-background px-1.5 py-0.5 font-mono"
            >
              <Link
                to={impactUrl(item.name, system, dark)}
                className="font-medium text-foreground hover:underline"
              >
                {item.name}
              </Link>
              <span className="text-muted-foreground">→</span>
              {item.isColor && (
                <span
                  aria-hidden="true"
                  className="size-2.5 shrink-0 rounded-[2px] border border-border"
                  style={{ backgroundColor: item.computed }}
                />
              )}
              <span className="max-w-36 truncate text-muted-foreground">{item.computed}</span>
            </span>
          ))}
        </div>
      )}

      {/* CSS Property & Token / Variable Trace Table */}
      <div className="max-h-72 overflow-auto">
        {visibleTraces.length > 0 ? (
          <table className="w-full border-collapse text-left text-xs">
            <thead className="sticky top-0 z-10 bg-card">
              <tr className="border-b bg-muted/20 text-[11px] text-muted-foreground">
                <th className="px-3.5 py-1.5 font-medium">Property</th>
                <th className="px-3.5 py-1.5 font-medium">
                  <div className="flex items-center justify-between gap-2">
                    <span>Token / Variable trace</span>
                    {activeMetric && filteredTraces.length > 0 && (
                      <button
                        type="button"
                        onClick={() => setActiveMetricId(null)}
                        className="rounded-xs border bg-background px-1.5 py-0.5 text-[10px] font-medium text-foreground hover:bg-control-hover"
                      >
                        Filtered: {activeMetric.label} · Show all ({propertyTraces.length})
                      </button>
                    )}
                  </div>
                </th>
                <th className="px-3.5 py-1.5 font-medium">Computed</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {visibleTraces.slice(0, 18).map((trace) => (
                <tr key={trace.property} className="align-middle hover:bg-muted/20">
                  <td className="px-3.5 py-1.5 align-top whitespace-nowrap">
                    <div className="font-mono text-[11px] font-medium text-foreground">
                      {trace.property}
                    </div>
                    <div
                      className="max-w-56 truncate font-mono text-[10px] text-muted-foreground"
                      title={trace.selector}
                    >
                      {trace.selector}
                    </div>
                  </td>
                  <td className="px-3.5 py-1.5">
                    {trace.tokens.length > 0 ? (
                      <div className="grid gap-1">
                        {/\b(?:calc|min|max|clamp|color-mix)\(/.test(trace.rawValue) && (
                          <code className="font-mono text-[10px] text-muted-foreground">
                            {trace.rawValue}
                          </code>
                        )}
                        {trace.tokens.map((chain, chainIdx) => (
                          <div
                            key={`${trace.property}-chain-${chainIdx}`}
                            className="flex flex-wrap items-center gap-1 font-mono text-[11px]"
                          >
                            {chain.map((step, stepIdx) => (
                              <span
                                key={`${step.token}-${stepIdx}`}
                                className="inline-flex items-center gap-1"
                              >
                                {stepIdx > 0 && (
                                  <span className="text-muted-foreground" aria-hidden="true">
                                    →
                                  </span>
                                )}
                                {step.inImpact ? (
                                  <Link
                                    to={impactUrl(step.token, system, dark)}
                                    className="inline-flex items-center gap-0.5 rounded-sm border bg-muted/50 px-1.5 py-0.5 text-foreground hover:bg-control-hover"
                                    title={`Trace ${step.token} (${step.declared}) in Impact`}
                                  >
                                    {step.isColor && (
                                      <span
                                        aria-hidden="true"
                                        className="size-2.5 shrink-0 rounded-[2px] border border-border"
                                        style={{ backgroundColor: `var(${step.token})` }}
                                      />
                                    )}
                                    {step.token}
                                    <ArrowUpRight className="size-2.5 text-muted-foreground" />
                                  </Link>
                                ) : (
                                  <code className="rounded-sm border bg-muted/30 px-1.5 py-0.5 text-muted-foreground">
                                    {step.token}
                                  </code>
                                )}
                              </span>
                            ))}
                            {chain.length > 0 && (
                              <span className="text-[10px] text-muted-foreground">
                                = {chain[chain.length - 1]!.computed}
                              </span>
                            )}
                          </div>
                        ))}
                      </div>
                    ) : (
                      <code className="font-mono text-[11px] text-muted-foreground">
                        {trace.rawValue}
                      </code>
                    )}
                  </td>
                  <td className="px-3.5 py-1.5 font-mono text-[11px] whitespace-nowrap text-foreground">
                    <span className="inline-flex items-center gap-1.5">
                      {trace.isColor && (
                        <span
                          aria-hidden="true"
                          className="size-3 shrink-0 rounded-xs border border-border"
                          style={{ backgroundColor: trace.computedValue }}
                        />
                      )}
                      <span className="max-w-36 truncate" title={trace.computedValue}>
                        {trace.computedValue}
                      </span>
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <div className="px-3.5 py-2.5 text-xs text-muted-foreground">
            No direct custom-property declarations matched this element; geometry and inherited
            typography are shown above.
          </div>
        )}
      </div>
    </div>
  )
}

export function ComponentAnatomyInspector({
  componentId,
  meta,
  specimen,
}: {
  componentId: string
  meta?: ComponentMeta
  specimen: ReactNode
}) {
  const { system, dark, mounted } = useDesignSystemState()
  const canvasRef = useRef<HTMLDivElement | null>(null)
  const specimenRef = useRef<HTMLDivElement | null>(null)

  const [showCallouts, setShowCallouts] = useState(true)
  const [showGuides, setShowGuides] = useState(true)
  const [showCode, setShowCode] = useState(false)
  const [mode, setMode] = useState<"inspect" | "interact">("inspect")

  const [canvasSize, setCanvasSize] = useState({ width: 0, height: 0 })
  const [parts, setParts] = useState<DiscoveredPart[]>([])
  const [hoveredEl, setHoveredEl] = useState<Element | null>(null)
  const [pinnedEl, setPinnedEl] = useState<Element | null>(null)
  const [activeInspection, setActiveInspection] = useState<ElementInspection | null>(null)
  const [canvasHighlight, setCanvasHighlight] = useState<CanvasHighlightTarget | null>(null)

  const targetEl = pinnedEl ?? hoveredEl

  const refreshInspection = useCallback(
    (el: Element | null) => {
      const canvasEl = canvasRef.current
      const specimenEl = specimenRef.current
      if (!el || !canvasEl || !specimenEl || !specimenEl.contains(el)) {
        setActiveInspection(null)
        return
      }
      setActiveInspection(inspectElement(el, canvasEl, specimenEl, system, dark, meta))
    },
    [system, dark, meta],
  )

  const measureAll = useCallback(() => {
    const canvasEl = canvasRef.current
    const specimenEl = specimenRef.current
    if (!canvasEl || !specimenEl) return
    const rect = canvasEl.getBoundingClientRect()
    setCanvasSize({ width: rect.width, height: rect.height })
    const discovered = discoverAnatomyParts(specimenEl, canvasEl, system, dark, meta)
    setParts(discovered)
    const active = pinnedEl ?? hoveredEl ?? discovered[0]?.element ?? null
    if (active && specimenEl.contains(active)) {
      setActiveInspection(inspectElement(active, canvasEl, specimenEl, system, dark, meta))
    } else {
      setActiveInspection(null)
    }
  }, [system, dark, meta, pinnedEl, hoveredEl])

  // Escape key clears pin
  useEffect(() => {
    if (!pinnedEl) return
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setPinnedEl(null)
        refreshInspection(hoveredEl ?? parts[0]?.element ?? null)
      }
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [pinnedEl, hoveredEl, parts, refreshInspection])

  // Re-measure on mount, resize, profile/scheme change, or DOM mutations inside specimen
  useEffect(() => {
    if (!mounted) return
    const canvasEl = canvasRef.current
    const specimenEl = specimenRef.current
    if (!canvasEl || !specimenEl) return

    let frame = requestAnimationFrame(measureAll)
    const schedule = () => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(measureAll)
    }

    const resizeObserver = new ResizeObserver(schedule)
    resizeObserver.observe(canvasEl)
    resizeObserver.observe(specimenEl)

    const mutationObserver = new MutationObserver(schedule)
    mutationObserver.observe(specimenEl, {
      subtree: true,
      childList: true,
      attributes: true,
      attributeFilter: ["class", "style", "data-state", "data-open", "aria-expanded"],
    })

    return () => {
      cancelAnimationFrame(frame)
      resizeObserver.disconnect()
      mutationObserver.disconnect()
    }
  }, [mounted, componentId, measureAll])

  const callouts = useMemo(
    () => layoutCalloutBadges(parts, canvasSize.width, canvasSize.height),
    [parts, canvasSize.width, canvasSize.height],
  )

  const activePartId = useMemo(() => {
    if (!targetEl) return null
    const direct = parts.find((p) => p.element === targetEl)
    if (direct) return direct.id
    for (const part of parts) {
      if (part.element.contains(targetEl)) return part.id
    }
    return null
  }, [targetEl, parts])

  const handleSpecimenPointerMove = useCallback(
    (event: ReactMouseEvent<HTMLDivElement>) => {
      if (pinnedEl) return
      const specimenEl = specimenRef.current
      if (!specimenEl) return
      const target = event.target instanceof Element ? event.target : null
      if (!target || target === specimenEl || !specimenEl.contains(target)) {
        setHoveredEl(null)
        refreshInspection(parts[0]?.element ?? null)
        return
      }
      // If hovering inside an SVG path/g, snap to the outer <svg> icon element
      const svgHost = target.closest("svg")
      const resolved = svgHost && specimenEl.contains(svgHost) ? svgHost : target
      if (resolved !== hoveredEl) {
        setHoveredEl(resolved)
        refreshInspection(resolved)
      }
    },
    [pinnedEl, hoveredEl, parts, refreshInspection],
  )

  const handleSpecimenPointerLeave = useCallback(() => {
    if (!pinnedEl) {
      setHoveredEl(null)
      refreshInspection(parts[0]?.element ?? null)
    }
  }, [pinnedEl, parts, refreshInspection])

  const handleSpecimenClickCapture = useCallback(
    (event: ReactMouseEvent<HTMLDivElement>) => {
      if (mode !== "inspect") return
      const specimenEl = specimenRef.current
      if (!specimenEl) return
      const target = event.target instanceof Element ? event.target : null
      if (!target || target === specimenEl || !specimenEl.contains(target)) return
      event.preventDefault()
      event.stopPropagation()
      const svgHost = target.closest("svg")
      const resolved = svgHost && specimenEl.contains(svgHost) ? svgHost : target
      const nextPin = pinnedEl === resolved ? null : resolved
      setPinnedEl(nextPin)
      setHoveredEl(resolved)
      refreshInspection(resolved)
    },
    [mode, pinnedEl, refreshInspection],
  )

  const handleSelectElement = useCallback(
    (el: Element, pin: boolean) => {
      setHoveredEl(el)
      if (pin) {
        setPinnedEl((prev) => (prev === el ? null : el))
      }
      refreshInspection(el)
    },
    [refreshInspection],
  )

  const unmountedParts = useMemo(() => {
    if (!meta) return []
    const mountedSlots = new Set(parts.map((p) => p.slot).filter(Boolean))
    return meta.parts.filter(
      (p) => p.kind === "component" && !p.slots.some((slot) => mountedSlots.has(slot)),
    )
  }, [meta, parts])

  return (
    <section
      id="anatomy"
      aria-labelledby="anatomy-heading"
      className="grid min-w-0 scroll-mt-4 gap-4"
    >
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="grid gap-1">
          <h2 id="anatomy-heading" className="text-lg font-semibold tracking-tight text-foreground">
            Anatomy
          </h2>
          <p className="text-sm text-muted-foreground">
            Hover any part or element to inspect live measurements, spacing guides, and CSS variable
            traces. Click to pin.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <Button
            size="xs"
            variant={mode === "inspect" ? "secondary" : "ghost"}
            aria-pressed={mode === "inspect"}
            onClick={() => setMode("inspect")}
          >
            <SlidersHorizontal /> Inspect
          </Button>
          <Button
            size="xs"
            variant={mode === "interact" ? "secondary" : "ghost"}
            aria-pressed={mode === "interact"}
            onClick={() => {
              setMode("interact")
              setPinnedEl(null)
            }}
          >
            Interact
          </Button>
          <span className="mx-0.5 h-3.5 w-px bg-border" aria-hidden="true" />
          <Button
            size="xs"
            variant={showCallouts ? "secondary" : "ghost"}
            aria-pressed={showCallouts}
            onClick={() => setShowCallouts((v) => !v)}
          >
            <Layers /> Callouts
          </Button>
          <Button
            size="xs"
            variant={showGuides ? "secondary" : "ghost"}
            aria-pressed={showGuides}
            onClick={() => setShowGuides((v) => !v)}
          >
            Guides
          </Button>
          {meta?.anatomyCode && (
            <Button
              size="xs"
              variant={showCode ? "secondary" : "outline"}
              aria-pressed={showCode}
              onClick={() => setShowCode((v) => !v)}
            >
              <CodeXml /> Anatomy.tsx
            </Button>
          )}
        </div>
      </div>

      {/* Main Unified Spec Card: Equal-Height Top Split (Parts | Canvas) + Full-Width Inspector Below */}
      <div className="grid min-w-0 overflow-hidden rounded-xl border bg-card">
        {/* Top Stage: Parts List & Interactive Specimen Canvas */}
        <div className="grid min-w-0 lg:grid-cols-[296px_1fr]">
          {/* Left Column: EightShapes-style Numbered Parts & Token Pills
              Uses lg:relative + lg:absolute inset-0 so its height matches the canvas exactly,
              keeping the vertical divider edge-to-edge with zero dead-end borders or empty voids. */}
          <div className="order-2 flex max-h-72 min-w-0 flex-col border-t lg:relative lg:order-1 lg:max-h-none lg:border-t-0 lg:border-e">
            <div className="flex min-h-0 flex-1 flex-col lg:absolute lg:inset-0">
              <div className="flex shrink-0 items-center justify-between border-b bg-muted/30 px-3.5 py-2 text-xs">
                <span className="font-medium text-foreground">Parts ({parts.length})</span>
                <span className="text-[11px] text-muted-foreground">
                  {pinnedEl ? "Pinned" : "Hover to trace"}
                </span>
              </div>

              <div className="grid min-h-0 flex-1 content-start gap-1 overflow-y-auto p-2">
                {parts.map((part) => {
                  const isActive = activePartId === part.id
                  const isPinned = pinnedEl === part.element
                  return (
                    <button
                      key={part.id}
                      type="button"
                      onMouseEnter={() => {
                        if (!pinnedEl) {
                          setHoveredEl(part.element)
                          refreshInspection(part.element)
                        }
                      }}
                      onMouseLeave={() => {
                        if (!pinnedEl) {
                          setHoveredEl(null)
                          refreshInspection(parts[0]?.element ?? null)
                        }
                      }}
                      onClick={() => {
                        const nextPin = pinnedEl === part.element ? null : part.element
                        setPinnedEl(nextPin)
                        setHoveredEl(part.element)
                        refreshInspection(part.element)
                      }}
                      className={`group grid min-w-0 gap-1.5 rounded-lg border px-2.5 py-2 text-left transition-colors ${
                        isActive
                          ? "border-orange-500/50 bg-orange-500/8 dark:border-orange-400/50 dark:bg-orange-400/10"
                          : "border-transparent hover:bg-muted/50"
                      }`}
                    >
                      <div className="flex min-w-0 items-center justify-between gap-2">
                        <div className="flex min-w-0 items-center gap-2">
                          <span
                            className={`inline-flex size-5 shrink-0 items-center justify-center rounded-full text-[11px] font-bold tabular-nums ${
                              isActive
                                ? "bg-orange-600 text-white dark:bg-orange-400 dark:text-zinc-950"
                                : "bg-orange-700/90 text-white dark:bg-orange-500/90 dark:text-zinc-950"
                            }`}
                          >
                            {part.index}
                          </span>
                          <PartKindGlyph kind={part.kind} />
                          <span className="truncate text-xs font-semibold text-foreground">
                            {part.name}
                          </span>
                        </div>
                        {isPinned && (
                          <Pin className="size-3 shrink-0 text-orange-600 dark:text-orange-400" />
                        )}
                      </div>

                      <div className="grid gap-1 ps-7">
                        {part.slot && (
                          <div className="flex flex-wrap items-center gap-1 text-[11px]">
                            <span className="text-muted-foreground">Slot:</span>
                            <code className="rounded-sm bg-muted/70 px-1.5 py-0.5 font-mono text-[10px] text-foreground">
                              {part.slot}
                            </code>
                          </div>
                        )}
                        {part.specs.map((spec) => (
                          <div
                            key={`${part.id}-${spec.label}`}
                            className="flex min-w-0 flex-wrap items-center gap-1 text-[11px]"
                          >
                            <span className="text-muted-foreground">{spec.label}:</span>
                            <span className="inline-flex max-w-full items-center gap-1 truncate rounded-sm bg-muted/70 px-1.5 py-0.5 font-mono text-[10px] text-foreground">
                              {spec.isColor && spec.token && (
                                <span
                                  aria-hidden="true"
                                  className="size-2 shrink-0 rounded-[2px] border border-border"
                                  style={{ backgroundColor: `var(${spec.token})` }}
                                />
                              )}
                              <span className="truncate">{spec.value}</span>
                            </span>
                          </div>
                        ))}
                      </div>
                    </button>
                  )
                })}

                {!parts.length && (
                  <div className="px-2.5 py-4 text-xs text-muted-foreground">
                    Measuring component parts…
                  </div>
                )}

                {unmountedParts.length > 0 && (
                  <div className="mt-2 grid gap-1.5 border-t px-2 pt-2.5 pb-1">
                    <span className="text-[11px] font-medium text-muted-foreground">
                      Additional exported parts
                    </span>
                    <div className="flex flex-wrap gap-1">
                      {unmountedParts.map((part) => (
                        <Badge key={part.name} variant="outline" className="font-mono text-[10px]">
                          {part.name}
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Right Column: Interactive Spec Canvas */}
          <div
            ref={canvasRef}
            className="relative order-1 flex min-h-[320px] items-center justify-center overflow-hidden bg-muted/35 px-14 py-16 sm:min-h-[380px] sm:px-24 sm:py-20 lg:order-2"
          >
            {/* Compact Top-Left Live HUD */}
            <div className="pointer-events-none absolute top-2.5 left-3 z-30 flex flex-wrap items-center gap-1.5 text-[11px]">
              {activeInspection && targetEl ? (
                <span className="inline-flex items-center gap-1.5 rounded-md border bg-background/95 px-2 py-0.5 font-mono shadow-xs backdrop-blur-xs">
                  {activePartId &&
                    (() => {
                      const activePart = parts.find((p) => p.id === activePartId)
                      return activePart ? (
                        <span className="inline-flex size-4 shrink-0 items-center justify-center rounded-full bg-orange-600 font-sans text-[10px] font-bold text-white tabular-nums dark:bg-orange-400 dark:text-zinc-950">
                          {activePart.index}
                        </span>
                      ) : null
                    })()}
                  <span className="font-semibold text-foreground">
                    {activeInspection.partName ?? `<${activeInspection.tagName}>`}
                  </span>
                  <span className="text-muted-foreground tabular-nums">
                    {formatPx(activeInspection.geometry.rect.width)} ×{" "}
                    {formatPx(activeInspection.geometry.rect.height)}px
                  </span>
                  {pinnedEl && (
                    <span className="rounded-xs bg-orange-600/15 px-1 text-[10px] font-medium text-orange-700 dark:text-orange-300">
                      Pinned
                    </span>
                  )}
                </span>
              ) : (
                <span className="rounded-md border bg-background/85 px-2 py-0.5 text-muted-foreground backdrop-blur-xs">
                  {mode === "inspect"
                    ? "Hover any element · Click to pin"
                    : "Interact mode · Hover to measure"}
                </span>
              )}
            </div>

            {/* Subtle Legend Top-Right */}
            {showGuides && (
              <div className="pointer-events-none absolute top-2.5 right-3 z-30 hidden items-center gap-2.5 rounded-md border bg-background/85 px-2 py-0.5 text-[10px] text-muted-foreground backdrop-blur-xs sm:flex">
                <span className="inline-flex items-center gap-1">
                  <span className="size-2 rounded-[2px] bg-emerald-500/70" />
                  Padding
                </span>
                <span className="inline-flex items-center gap-1">
                  <span className="size-2 rounded-[2px] bg-orange-500/70" />
                  Gap
                </span>
                <span className="inline-flex items-center gap-1">
                  <span className="size-2 rounded-[2px] bg-sky-500/60" />
                  Box
                </span>
              </div>
            )}

            {/* Mounted Specimen Wrapper */}
            <div
              ref={specimenRef}
              data-anatomy-specimen={componentId}
              onMouseMove={handleSpecimenPointerMove}
              onMouseLeave={handleSpecimenPointerLeave}
              onClickCapture={handleSpecimenClickCapture}
              className={`relative z-10 flex max-w-full items-center justify-center ${
                mode === "inspect" ? "cursor-crosshair" : ""
              }`}
            >
              {specimen}
            </div>

            {/* SVG Anatomical Overlay */}
            <AnatomySvgOverlay
              width={canvasSize.width}
              height={canvasSize.height}
              dark={dark}
              showCallouts={showCallouts}
              showGuides={showGuides}
              callouts={callouts}
              activePartId={activePartId}
              activeInspection={activeInspection}
              hasActiveTarget={Boolean(targetEl)}
              canvasHighlight={canvasHighlight}
            />
          </div>
        </div>

        {/* Full-Width Live Measurements & Token / Variable Trace Drawer */}
        <ElementTracePanel
          inspection={activeInspection}
          pinned={Boolean(pinnedEl)}
          system={system}
          dark={dark}
          onSelectElement={handleSelectElement}
          onUnpin={() => {
            setPinnedEl(null)
            setCanvasHighlight(null)
            refreshInspection(hoveredEl ?? parts[0]?.element ?? null)
          }}
          onCanvasHighlight={setCanvasHighlight}
        />
      </div>

      {/* Collapsible Anatomy.tsx blueprint */}
      {showCode && meta?.anatomyCode && (
        <HighlightedCodeBlock title="Anatomy.tsx" code={meta.anatomyCode} className="rounded-xl" />
      )}
    </section>
  )
}

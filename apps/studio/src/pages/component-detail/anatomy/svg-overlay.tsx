import { formatPx } from "./css-tracer"
import type { CalloutLayout, CanvasHighlightTarget, ElementInspection } from "./types"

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

import { useState } from "react"
import { Link } from "react-router"
import { ArrowUpRight, ChevronRight, PinOff } from "@amenus/ui/lib/icons"
import { Button } from "@amenus/ui/components/button"
import { systems } from "../../../components/showcase/design-systems"
import { impactUrl } from "../../../lib/impact"
import type { CanvasHighlightTarget, ElementInspection, OverviewMetric } from "./types"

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

export function ElementTracePanel({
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

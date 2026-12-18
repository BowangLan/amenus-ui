import { useEffect, useRef, useState } from "react"
import { Link } from "react-router"
import {
  ArrowUpRight,
  Check,
  ChevronRight,
  Copy,
  PinOff,
  SlidersHorizontal,
} from "@amenus/ui/lib/icons"
import { Button } from "@amenus/ui/components/button"
import { systems } from "../../../components/showcase/design-systems"
import { impactUrl } from "../../../lib/impact"
import { formatPx } from "./css-tracer"
import { TokenScrubber, isScrubbableTokenValue, type EditableTokenTarget } from "./token-scrubber"
import type {
  CanvasHighlightTarget,
  ContrastInfo,
  ElementInspection,
  OverviewMetric,
} from "./types"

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

const CONTRAST_STYLES: Record<ContrastInfo["grade"], string> = {
  AAA: "border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
  AA: "border-emerald-500/35 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
  "AA Large": "border-amber-500/40 bg-amber-500/10 text-amber-700 dark:text-amber-300",
  Fail: "border-red-500/40 bg-red-500/10 text-red-700 dark:text-red-300",
}

function formatSpecMarkdown(
  inspection: ElementInspection,
  systemLabel: string,
  dark: boolean,
): string {
  const title = inspection.partName ?? `<${inspection.tagName}>`
  const lines: string[] = [
    `### ${title}${inspection.slot ? ` (\`data-slot="${inspection.slot}"\`)` : ""}`,
    `- Profile: ${systemLabel} (${dark ? "Dark" : "Light"})`,
    `- Size: ${formatPx(inspection.geometry.cssSize.width)} × ${formatPx(inspection.geometry.cssSize.height)}px`,
  ]
  if (inspection.hooks.length > 0) {
    lines.push(`- Hooks: ${inspection.hooks.map((h) => `\`${h}\``).join(", ")}`)
  }
  if (inspection.contrast) {
    lines.push(
      `- Contrast: ${inspection.contrast.ratio}:1 (${inspection.contrast.grade}) · ${inspection.contrast.fg} on ${inspection.contrast.bg}`,
    )
  }
  for (const m of inspection.metrics) {
    const srcDesc = m.sources
      .map((s) => `${s.appliesTo.join("/")}: ${s.label}${s.detail ? ` (${s.detail})` : ""}`)
      .join("; ")
    lines.push(`- ${m.label}: ${m.value} — ${srcDesc}`)
  }
  if (inspection.propertyTraces.length > 0) {
    lines.push("", "| Property | Trace | Computed |", "| --- | --- | --- |")
    for (const t of inspection.propertyTraces.slice(0, 14)) {
      const traceStr =
        t.tokens.length > 0
          ? t.tokens.map((chain) => chain.map((s) => `\`${s.token}\``).join(" → ")).join(", ")
          : `\`${t.rawValue}\``
      lines.push(`| \`${t.property}\` | ${traceStr} | \`${t.computedValue}\` |`)
    }
  }
  return lines.join("\n")
}

function MetricProvenanceCard({
  metric,
  active,
  hasMatchingTraces,
  system,
  dark,
  tokenOverrides,
  tokenValues,
  onToggle,
  onCanvasHighlight,
  onEditToken,
}: {
  metric: OverviewMetric
  active: boolean
  hasMatchingTraces: boolean
  system: string
  dark: boolean
  tokenOverrides: Record<string, string>
  tokenValues: Map<string, { value: string; isColor: boolean }>
  onToggle: () => void
  onCanvasHighlight: (target: CanvasHighlightTarget | null) => void
  onEditToken: (target: EditableTokenTarget) => void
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
      className={`group grid min-h-[104px] min-w-0 content-start gap-2 rounded-lg border px-2.5 py-2 transition-colors sm:h-[128px] sm:overflow-y-auto ${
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
                className={`inline-flex min-w-0 cursor-default items-center gap-1 rounded-sm border px-1.5 py-0.5 font-mono text-[10.5px] leading-none transition-all tabular-nums ${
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
                {metric.id === "background" && slot.key === "color" && (
                  <span
                    aria-hidden="true"
                    className="size-3 shrink-0 rounded-xs border"
                    style={{ backgroundColor: slot.value }}
                  />
                )}
                {slot.label && slot.label !== "ALL" && slot.label !== "GAP" && (
                  <span className="text-[9px] font-medium text-muted-foreground">{slot.label}</span>
                )}
                <span
                  className="font-semibold [overflow-wrap:anywhere]"
                  title={metric.id === "shadow" ? metric.value : slot.value}
                >
                  {slot.value}
                </span>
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
          const isOverridden = src.token ? src.token in tokenOverrides : false
          const tunable = src.token ? tokenValues.get(src.token) : undefined
          const canTune = Boolean(
            src.token && tunable && isScrubbableTokenValue(tunable.value, tunable.isColor),
          )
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
                <span className="inline-flex max-w-full items-center gap-0.5">
                  <Link
                    to={impactUrl(src.token, system, dark)}
                    className={`inline-flex max-w-full items-center gap-0.5 truncate rounded-xs border px-1 py-0.5 text-foreground hover:bg-control-hover ${
                      isOverridden
                        ? "border-orange-500/60 bg-orange-500/10"
                        : "border-border/80 bg-background"
                    }`}
                    title={`Trace ${src.token} in Impact`}
                  >
                    {isOverridden && (
                      <span
                        aria-hidden="true"
                        className="size-1.5 shrink-0 rounded-full bg-orange-500"
                      />
                    )}
                    <span className="truncate">{src.label}</span>
                    <ArrowUpRight className="size-2.5 shrink-0 text-muted-foreground" />
                  </Link>
                  {canTune && tunable && (
                    <button
                      type="button"
                      aria-label={`Tune ${src.token} live`}
                      title={`Tune ${src.token} live on specimen`}
                      onClick={(e) => {
                        e.stopPropagation()
                        onEditToken({
                          token: src.token!,
                          baseline: tunable.value,
                          isColor: tunable.isColor,
                        })
                      }}
                      className="inline-flex size-4 shrink-0 items-center justify-center rounded-xs border border-transparent text-muted-foreground hover:border-border hover:bg-background hover:text-foreground"
                    >
                      <SlidersHorizontal className="size-2.5" />
                    </button>
                  )}
                </span>
              ) : src.kind === "formula" ? (
                <code className="max-w-full truncate rounded-xs bg-background/80 px-1 py-0.5 text-foreground">
                  {src.label}
                </code>
              ) : (
                <span
                  title={src.label}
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
  editingToken,
  tokenOverrides,
  onSelectElement,
  onUnpin,
  onCanvasHighlight,
  onEditToken,
  onChangeOverride,
  onClearOverride,
  onResetOverrides,
  onCloseScrubber,
}: {
  inspection: ElementInspection | null
  pinned: boolean
  system: string
  dark: boolean
  editingToken: EditableTokenTarget | null
  tokenOverrides: Record<string, string>
  onSelectElement: (el: Element, pin: boolean) => void
  onUnpin: () => void
  onCanvasHighlight: (target: CanvasHighlightTarget | null) => void
  onEditToken: (target: EditableTokenTarget) => void
  onChangeOverride: (token: string, value: string) => void
  onClearOverride: (token: string) => void
  onResetOverrides: () => void
  onCloseScrubber: () => void
}) {
  const [activeMetricId, setActiveMetricId] = useState<OverviewMetric["id"] | null>(null)
  const [copied, setCopied] = useState(false)
  const copyTimerRef = useRef<number | null>(null)

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current)
    }
  }, [])

  if (!inspection) {
    return (
      <div className="rounded-b-xl border-t bg-card px-4 py-3.5 text-xs text-muted-foreground">
        Hover any element in the canvas above to inspect live pixel measurements, spacing guides,
        and CSS variable traces.
      </div>
    )
  }

  const {
    metrics,
    propertyTraces,
    localOverrides,
    ancestors,
    tagName,
    slot,
    partName,
    hooks,
    contrast,
  } = inspection

  const systemLabel =
    system === "neutral" ? "Neutral" : (systems[system as keyof typeof systems] ?? system)

  // Map every traced token name to its current resolved value + color flag for live tuning
  const tokenValues = new Map<string, { value: string; isColor: boolean }>()
  for (const trace of propertyTraces) {
    for (const chain of trace.tokens) {
      const terminal = chain[chain.length - 1]
      for (const step of chain) {
        if (!tokenValues.has(step.token)) {
          const val =
            step.computed && step.computed !== "—"
              ? step.computed
              : terminal?.computed && terminal.computed !== "—"
                ? terminal.computed
                : trace.computedValue
          tokenValues.set(step.token, {
            value: val,
            isColor: step.isColor || trace.isColor,
          })
        }
      }
    }
  }

  const activeMetric = activeMetricId
    ? (metrics.find((m) => m.id === activeMetricId) ?? null)
    : null
  const activeProps = activeMetric ? new Set(activeMetric.relatedProperties) : null
  const filteredTraces = activeProps
    ? propertyTraces.filter((t) => activeProps.has(t.property))
    : propertyTraces
  const visibleTraces = filteredTraces.length > 0 ? filteredTraces : propertyTraces

  const handleCopySpec = () => {
    const md = formatSpecMarkdown(inspection, systemLabel, dark)
    if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
      void navigator.clipboard.writeText(md)
    }
    setCopied(true)
    if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current)
    copyTimerRef.current = window.setTimeout(() => setCopied(false), 1600)
  }

  return (
    <div className="grid min-w-0 grid-cols-1 divide-y border-t bg-card">
      {/* Header: DOM Breadcrumb + WCAG Contrast + Copy Spec + Pin status */}
      <div className="flex min-h-10 min-w-0 flex-wrap items-center justify-between gap-2 bg-muted/25 px-3.5 py-1.5 sm:flex-nowrap">
        <div className="flex min-w-0 basis-full items-center gap-1 overflow-x-auto sm:flex-1 text-xs whitespace-nowrap">
          {ancestors.map((item, idx) => {
            const isLast = idx === ancestors.length - 1
            return (
              <span
                key={`${item.label}-${idx}`}
                className="inline-flex shrink-0 items-center gap-1"
              >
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
            <span className="shrink-0 font-mono font-semibold text-foreground">
              {partName ?? `<${tagName}>`}
            </span>
          )}
          {slot && (
            <code className="ms-1 shrink-0 rounded-sm border bg-background px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground">
              data-slot="{slot}"
            </code>
          )}
          {hooks.slice(0, 3).map((hook) => (
            <Link
              key={hook}
              to={impactUrl(hook, system, dark)}
              className="shrink-0 rounded-sm border bg-background px-1.5 py-0.5 font-mono text-[10px] text-foreground hover:bg-control-hover"
            >
              {hook}
            </Link>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-1.5 sm:shrink-0 sm:flex-nowrap">
          {contrast && (
            <span
              title={`WCAG 2.1 contrast: ${contrast.ratio}:1 (${contrast.grade}) · ${contrast.fg} on ${contrast.bg}`}
              className={`inline-flex items-center gap-1 rounded-sm border px-1.5 py-0.5 font-mono text-[10.5px] font-medium tabular-nums ${CONTRAST_STYLES[contrast.grade]}`}
            >
              <span className="inline-flex -space-x-1" aria-hidden="true">
                <span
                  className="size-2.5 rounded-[2px] border border-black/20 dark:border-white/25"
                  style={{ backgroundColor: contrast.fg }}
                />
                <span
                  className="size-2.5 rounded-[2px] border border-black/20 dark:border-white/25"
                  style={{ backgroundColor: contrast.bg }}
                />
              </span>
              <span>{contrast.ratio}:1</span>
              <span className="font-semibold">{contrast.grade}</span>
            </span>
          )}

          <span className="font-mono text-[11px] text-muted-foreground">
            {systemLabel} · {dark ? "Dark" : "Light"}
          </span>

          <Button size="xs" variant="ghost" onClick={handleCopySpec} title="Copy Markdown spec">
            {copied ? <Check /> : <Copy />}
            {copied ? "Copied" : "Copy spec"}
          </Button>

          {pinned && (
            <Button size="xs" variant="secondary" onClick={onUnpin}>
              <PinOff /> Unpin
            </Button>
          )}
        </div>
      </div>

      {/* Enhanced Live Measurements & Provenance Cards */}
      <div className="grid auto-rows-fr grid-cols-1 gap-2 p-3 sm:grid-cols-2 lg:grid-cols-3">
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
              tokenOverrides={tokenOverrides}
              tokenValues={tokenValues}
              onToggle={() => setActiveMetricId((prev) => (prev === metric.id ? null : metric.id))}
              onCanvasHighlight={onCanvasHighlight}
              onEditToken={onEditToken}
            />
          )
        })}
      </div>

      {/* Live Inline Token Scrubber (appears when tuning a token or when live overrides are active) */}
      <TokenScrubber
        editingToken={editingToken}
        overrides={tokenOverrides}
        onChangeOverride={onChangeOverride}
        onClearOverride={onClearOverride}
        onResetAll={onResetOverrides}
        onSelectToken={onEditToken}
        onClose={onCloseScrubber}
      />

      {/* CSS Property & Token / Variable Trace Table (fixed height prevents layout jump on hover) */}
      <div className="h-64 overflow-auto">
        {localOverrides.length > 0 && (
          <div className="flex flex-wrap items-center gap-1.5 border-b bg-muted/15 px-3.5 py-1.5 text-[11px]">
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
                            {chain.map((step, stepIdx) => {
                              const isOverridden = step.token in tokenOverrides
                              const tunableVal =
                                step.computed && step.computed !== "—"
                                  ? step.computed
                                  : trace.computedValue
                              const canTune =
                                step.inImpact &&
                                isScrubbableTokenValue(tunableVal, step.isColor || trace.isColor)
                              return (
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
                                    <span className="inline-flex items-center gap-0.5">
                                      <Link
                                        to={impactUrl(step.token, system, dark)}
                                        className={`inline-flex items-center gap-0.5 rounded-sm border px-1.5 py-0.5 text-foreground hover:bg-control-hover ${
                                          isOverridden
                                            ? "border-orange-500/60 bg-orange-500/12"
                                            : "bg-muted/50"
                                        }`}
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
                                      {canTune && (
                                        <button
                                          type="button"
                                          aria-label={`Tune ${step.token} live`}
                                          title={`Tune ${step.token} live`}
                                          onClick={() =>
                                            onEditToken({
                                              token: step.token,
                                              baseline: tunableVal,
                                              isColor: step.isColor || trace.isColor,
                                            })
                                          }
                                          className="inline-flex size-4.5 items-center justify-center rounded-xs text-muted-foreground hover:bg-muted hover:text-foreground"
                                        >
                                          <SlidersHorizontal className="size-2.5" />
                                        </button>
                                      )}
                                      {system !== "neutral" && step.neutralDeclared && (
                                        <span
                                          title={`Profile override — Neutral default: ${step.neutralDeclared}`}
                                          className="rounded-xs border border-violet-500/35 bg-violet-500/10 px-1 py-px text-[9.5px] font-medium text-violet-700 dark:text-violet-300"
                                        >
                                          Δ neutral: {step.neutralDeclared}
                                        </span>
                                      )}
                                    </span>
                                  ) : (
                                    <code className="rounded-sm border bg-muted/30 px-1.5 py-0.5 text-muted-foreground">
                                      {step.token}
                                    </code>
                                  )}
                                </span>
                              )
                            })}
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

      {/* Subtle Keyboard & Relative-Measure Footer Strip */}
      <div className="hidden flex-wrap items-center justify-between gap-2 bg-muted/15 px-3.5 py-1.5 text-[10.5px] text-muted-foreground sm:flex">
        <span>
          <kbd className="rounded-xs border bg-background px-1 font-mono text-[10px]">↑↓</kbd> parts
          {" · "}
          <kbd className="rounded-xs border bg-background px-1 font-mono text-[10px]">←→</kbd> DOM
          tree
          {" · "}
          <kbd className="rounded-xs border bg-background px-1 font-mono text-[10px]">C</kbd>{" "}
          callouts
          {" · "}
          <kbd className="rounded-xs border bg-background px-1 font-mono text-[10px]">G</kbd> guides
          {" · "}
          <kbd className="rounded-xs border bg-background px-1 font-mono text-[10px]">Esc</kbd>{" "}
          unpin
        </span>
        <span>
          {pinned
            ? "Hover any other element on the canvas to measure relative distance"
            : "Click any element to pin, then hover another to measure distance"}
        </span>
      </div>
    </div>
  )
}

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type MouseEvent as ReactMouseEvent,
  type ReactNode,
} from "react"
import { CodeXml, Layers, Pin, SlidersHorizontal } from "@amenus/ui/lib/icons"
import { Badge } from "@amenus/ui/components/badge"
import { Button } from "@amenus/ui/components/button"
import type { ComponentMeta } from "../../../../index-component-meta"
import { HighlightedCodeBlock } from "../sections"
import { formatPx } from "./css-tracer"
import { layoutCalloutBadges, measureRelativeDistance } from "./geometry"
import { discoverAnatomyParts, inspectElement } from "./inspector"
import { AnatomySvgOverlay } from "./svg-overlay"
import type { EditableTokenTarget } from "./token-scrubber"
import { ElementTracePanel } from "./trace-panel"
import type {
  CanvasHighlightTarget,
  DiscoveredPart,
  ElementInspection,
  RelativeMeasurement,
} from "./types"

const ZOOM_LEVELS = [1, 1.25, 1.5] as const
type ZoomLevel = (typeof ZOOM_LEVELS)[number]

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

function findFirstVisibleChild(el: Element): Element | null {
  for (const child of el.children) {
    const cs = getComputedStyle(child)
    if (cs.display === "none" || cs.visibility === "hidden") continue
    const r = child.getBoundingClientRect()
    if (r.width >= 2 && r.height >= 2) return child
  }
  return null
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
  const [zoom, setZoom] = useState<ZoomLevel>(1)
  const [direction, setDirection] = useState<"ltr" | "rtl">("ltr")

  const [canvasSize, setCanvasSize] = useState({ width: 0, height: 0 })
  const [parts, setParts] = useState<DiscoveredPart[]>([])
  const [hoveredEl, setHoveredEl] = useState<Element | null>(null)
  const [pinnedEl, setPinnedEl] = useState<Element | null>(null)
  const [measureEl, setMeasureEl] = useState<Element | null>(null)
  const [activeInspection, setActiveInspection] = useState<ElementInspection | null>(null)
  const [relativeMeasurement, setRelativeMeasurement] = useState<RelativeMeasurement | null>(null)
  const [canvasHighlight, setCanvasHighlight] = useState<CanvasHighlightTarget | null>(null)

  const [tokenOverrides, setTokenOverrides] = useState<Record<string, string>>({})
  const [editingToken, setEditingToken] = useState<EditableTokenTarget | null>(null)

  const hoveredElRef = useRef<Element | null>(null)
  const pinnedElRef = useRef<Element | null>(null)
  const measureElRef = useRef<Element | null>(null)

  useEffect(() => {
    hoveredElRef.current = hoveredEl
    pinnedElRef.current = pinnedEl
    measureElRef.current = measureEl
  }, [hoveredEl, pinnedEl, measureEl])

  const targetEl = pinnedEl ?? hoveredEl

  const refreshInspection = useCallback(
    (el: Element | null) => {
      const canvasEl = canvasRef.current
      const specimenEl = specimenRef.current
      if (!el || !canvasEl || !specimenEl || !specimenEl.contains(el)) {
        setActiveInspection(null)
        return
      }
      setActiveInspection(inspectElement(el, canvasEl, specimenEl, system, dark, meta, zoom))
    },
    [system, dark, meta, zoom],
  )

  const refreshRelative = useCallback(
    (fromEl: Element | null, toEl: Element | null) => {
      const canvasEl = canvasRef.current
      const specimenEl = specimenRef.current
      if (
        !fromEl ||
        !toEl ||
        fromEl === toEl ||
        !canvasEl ||
        !specimenEl ||
        !specimenEl.contains(fromEl) ||
        !specimenEl.contains(toEl)
      ) {
        setRelativeMeasurement(null)
        return
      }
      setRelativeMeasurement(measureRelativeDistance(fromEl, toEl, canvasEl, meta, zoom))
    },
    [meta, zoom],
  )

  const measureAll = useCallback(() => {
    const canvasEl = canvasRef.current
    const specimenEl = specimenRef.current
    if (!canvasEl || !specimenEl) return
    const rect = canvasEl.getBoundingClientRect()
    setCanvasSize({ width: rect.width, height: rect.height })
    const discovered = discoverAnatomyParts(specimenEl, canvasEl, system, dark, meta, zoom)
    setParts(discovered)
    const curPinned = pinnedElRef.current
    const curHovered = hoveredElRef.current
    const curMeasure = measureElRef.current
    const active = curPinned ?? curHovered ?? discovered[0]?.element ?? null
    if (active && specimenEl.contains(active)) {
      setActiveInspection(inspectElement(active, canvasEl, specimenEl, system, dark, meta, zoom))
    } else {
      setActiveInspection(null)
    }
    if (
      curPinned &&
      curMeasure &&
      specimenEl.contains(curPinned) &&
      specimenEl.contains(curMeasure)
    ) {
      setRelativeMeasurement(measureRelativeDistance(curPinned, curMeasure, canvasEl, meta, zoom))
    } else {
      setRelativeMeasurement(null)
    }
  }, [system, dark, meta, zoom])

  // Keyboard navigation when pinned (↑↓ parts, ←→ DOM tree, C callouts, G guides, Esc unpin/close)
  useEffect(() => {
    if (!pinnedEl && !editingToken) return
    const onKey = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT" ||
          target.isContentEditable)
      ) {
        if (event.key === "Escape" && editingToken) {
          setEditingToken(null)
        }
        return
      }

      if (event.key === "Escape") {
        if (editingToken) {
          setEditingToken(null)
        } else if (pinnedEl) {
          setPinnedEl(null)
          setMeasureEl(null)
          setRelativeMeasurement(null)
          setCanvasHighlight(null)
          refreshInspection(hoveredEl ?? parts[0]?.element ?? null)
        }
        return
      }

      if (!pinnedEl) return
      const specimenEl = specimenRef.current
      if (!specimenEl) return

      if (event.key === "ArrowDown" || event.key === "ArrowUp") {
        if (parts.length === 0) return
        event.preventDefault()
        const curIdx = parts.findIndex((p) => p.element === pinnedEl)
        const delta = event.key === "ArrowDown" ? 1 : -1
        const nextIdx =
          curIdx === -1
            ? delta > 0
              ? 0
              : parts.length - 1
            : (curIdx + delta + parts.length) % parts.length
        const nextEl = parts[nextIdx]!.element
        setPinnedEl(nextEl)
        setHoveredEl(nextEl)
        setMeasureEl(null)
        setRelativeMeasurement(null)
        refreshInspection(nextEl)
      } else if (event.key === "ArrowLeft") {
        const parent = pinnedEl.parentElement
        if (parent && parent !== specimenEl && specimenEl.contains(parent)) {
          event.preventDefault()
          setPinnedEl(parent)
          setHoveredEl(parent)
          setMeasureEl(null)
          setRelativeMeasurement(null)
          refreshInspection(parent)
        }
      } else if (event.key === "ArrowRight") {
        const child = findFirstVisibleChild(pinnedEl)
        if (child) {
          event.preventDefault()
          setPinnedEl(child)
          setHoveredEl(child)
          setMeasureEl(null)
          setRelativeMeasurement(null)
          refreshInspection(child)
        }
      } else if (event.key === "c" || event.key === "C") {
        setShowCallouts((v) => !v)
      } else if (event.key === "g" || event.key === "G") {
        setShowGuides((v) => !v)
      }
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [pinnedEl, editingToken, hoveredEl, parts, refreshInspection])

  // Re-measure on mount, resize, zoom, RTL, token override, profile/scheme change, or specimen mutations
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
      attributeFilter: ["class", "style", "dir", "data-state", "data-open", "aria-expanded"],
    })

    return () => {
      cancelAnimationFrame(frame)
      resizeObserver.disconnect()
      mutationObserver.disconnect()
    }
  }, [mounted, componentId, zoom, direction, tokenOverrides, measureAll])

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
      const specimenEl = specimenRef.current
      if (!specimenEl) return
      const target = event.target instanceof Element ? event.target : null
      if (!target || target === specimenEl || !specimenEl.contains(target)) {
        if (pinnedEl) {
          if (measureEl !== null) {
            setMeasureEl(null)
            setRelativeMeasurement(null)
          }
        } else {
          setHoveredEl(null)
          refreshInspection(parts[0]?.element ?? null)
        }
        return
      }
      // If hovering inside an SVG path/g, snap to the outer <svg> icon element
      const svgHost = target.closest("svg")
      const resolved = svgHost && specimenEl.contains(svgHost) ? svgHost : target

      if (pinnedEl) {
        if (resolved === pinnedEl) {
          if (measureEl !== null) {
            setMeasureEl(null)
            setRelativeMeasurement(null)
          }
        } else if (resolved !== measureEl) {
          setMeasureEl(resolved)
          refreshRelative(pinnedEl, resolved)
        }
        return
      }

      if (resolved !== hoveredEl) {
        setHoveredEl(resolved)
        refreshInspection(resolved)
      }
    },
    [pinnedEl, hoveredEl, measureEl, parts, refreshInspection, refreshRelative],
  )

  const handleSpecimenPointerLeave = useCallback(() => {
    if (pinnedEl) {
      setMeasureEl(null)
      setRelativeMeasurement(null)
    } else {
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
      setMeasureEl(null)
      setRelativeMeasurement(null)
      refreshInspection(resolved)
    },
    [mode, pinnedEl, refreshInspection],
  )

  const handleSelectElement = useCallback(
    (el: Element, pin: boolean) => {
      setHoveredEl(el)
      setMeasureEl(null)
      setRelativeMeasurement(null)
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

  const specimenStyle = useMemo<CSSProperties>(() => {
    const style: Record<string, string> = { ...tokenOverrides }
    if (zoom !== 1) {
      style.transform = `scale(${zoom})`
      style.transformOrigin = "center center"
    }
    return style as CSSProperties
  }, [tokenOverrides, zoom])

  const overrideCount = Object.keys(tokenOverrides).length

  return (
    <section
      id="anatomy"
      aria-labelledby="anatomy-heading"
      className="grid min-w-0 scroll-mt-4 gap-4 [overflow-anchor:none]"
    >
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="grid gap-1">
          <h2 id="anatomy-heading" className="text-lg font-semibold tracking-tight text-foreground">
            Anatomy
          </h2>
          <p className="text-sm text-muted-foreground">
            Hover to inspect live geometry and tokens. Click to pin, then hover another element to
            measure distance.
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
              setMeasureEl(null)
              setRelativeMeasurement(null)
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
          <span className="mx-0.5 h-3.5 w-px bg-border" aria-hidden="true" />
          {/* Zoom Controls */}
          <fieldset
            aria-label="Canvas zoom"
            className="inline-flex items-center rounded-md border bg-muted/30 p-0.5"
          >
            {ZOOM_LEVELS.map((z) => (
              <button
                key={z}
                type="button"
                aria-pressed={zoom === z}
                onClick={() => setZoom(z)}
                className={`rounded-xs px-1.5 py-0.5 font-mono text-[10.5px] transition-colors tabular-nums ${
                  zoom === z
                    ? "bg-background font-semibold text-foreground shadow-2xs"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {z}×
              </button>
            ))}
          </fieldset>
          {/* Direction Toggle */}
          <Button
            size="xs"
            variant={direction === "rtl" ? "secondary" : "ghost"}
            aria-pressed={direction === "rtl"}
            aria-label={`Specimen direction: ${direction.toUpperCase()}`}
            title="Toggle LTR / RTL reading direction on specimen"
            onClick={() => setDirection((d) => (d === "ltr" ? "rtl" : "ltr"))}
          >
            {direction.toUpperCase()}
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
          {/* Left Column: EightShapes-style Numbered Parts & Token Pills */}
          <div className="order-2 flex max-h-72 min-w-0 flex-col border-t lg:relative lg:order-1 lg:max-h-none lg:border-t-0 lg:border-e">
            <div className="flex min-h-0 flex-1 flex-col lg:absolute lg:inset-0">
              <div className="flex shrink-0 items-center justify-between border-b bg-muted/30 px-3.5 py-2 text-xs">
                <span className="font-medium text-foreground">Parts ({parts.length})</span>
                <span className="text-[11px] text-muted-foreground">
                  {pinnedEl ? "Hover to measure" : "Hover to trace"}
                </span>
              </div>

              <div className="grid min-h-0 flex-1 content-start gap-1 overflow-y-auto p-2 [overflow-anchor:none] [scrollbar-gutter:stable]">
                {parts.map((part) => {
                  const isActive = activePartId === part.id
                  const isPinned = pinnedEl === part.element
                  const isMeasuring = pinnedEl !== null && measureEl === part.element
                  return (
                    <button
                      key={part.id}
                      type="button"
                      onMouseEnter={() => {
                        if (pinnedEl) {
                          if (part.element !== pinnedEl) {
                            setMeasureEl(part.element)
                            refreshRelative(pinnedEl, part.element)
                          }
                        } else {
                          setHoveredEl(part.element)
                          refreshInspection(part.element)
                        }
                      }}
                      onMouseLeave={() => {
                        if (pinnedEl) {
                          setMeasureEl(null)
                          setRelativeMeasurement(null)
                        } else {
                          setHoveredEl(null)
                          refreshInspection(parts[0]?.element ?? null)
                        }
                      }}
                      onClick={() => {
                        const nextPin = pinnedEl === part.element ? null : part.element
                        setPinnedEl(nextPin)
                        setHoveredEl(part.element)
                        setMeasureEl(null)
                        setRelativeMeasurement(null)
                        refreshInspection(part.element)
                      }}
                      className={`group grid min-w-0 gap-1.5 rounded-lg border px-2.5 py-2 text-left transition-colors ${
                        isMeasuring
                          ? "border-rose-500/50 bg-rose-500/8 dark:border-rose-400/50 dark:bg-rose-400/10"
                          : isActive
                            ? "border-orange-500/50 bg-orange-500/8 dark:border-orange-400/50 dark:bg-orange-400/10"
                            : "border-transparent hover:bg-muted/50"
                      }`}
                    >
                      <div className="flex h-5 min-w-0 items-center justify-between gap-2">
                        <div className="flex min-w-0 items-center gap-2">
                          <span
                            className={`inline-flex size-5 shrink-0 items-center justify-center rounded-full text-[11px] font-bold tabular-nums ${
                              isMeasuring
                                ? "bg-rose-600 text-white dark:bg-rose-500"
                                : isActive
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
                        <span className="inline-flex size-4 shrink-0 items-center justify-center">
                          {isPinned ? (
                            <Pin className="size-3 text-orange-600 dark:text-orange-400" />
                          ) : isMeasuring ? (
                            <span className="inline-flex size-4 items-center justify-center rounded-xs bg-rose-600/15 font-mono text-[9.5px] leading-none font-semibold text-rose-700 dark:text-rose-300">
                              Δ
                            </span>
                          ) : null}
                        </span>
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
                  {relativeMeasurement ? (
                    <>
                      <span className="text-rose-600 dark:text-rose-400">↔</span>
                      <span className="font-semibold text-rose-700 dark:text-rose-300">
                        {relativeMeasurement.targetLabel}
                      </span>
                      {relativeMeasurement.calipers.length > 0 && (
                        <span className="rounded-xs bg-rose-600/15 px-1 text-[10px] font-semibold text-rose-700 tabular-nums dark:text-rose-300">
                          {relativeMeasurement.calipers
                            .map((c) => `${c.axis.toUpperCase()} ${c.label}px`)
                            .join(" · ")}
                        </span>
                      )}
                    </>
                  ) : (
                    <>
                      <span className="text-muted-foreground tabular-nums">
                        {formatPx(activeInspection.geometry.cssSize.width)} ×{" "}
                        {formatPx(activeInspection.geometry.cssSize.height)}px
                      </span>
                      {pinnedEl && (
                        <span className="rounded-xs bg-orange-600/15 px-1 text-[10px] font-medium text-orange-700 dark:text-orange-300">
                          Pinned
                        </span>
                      )}
                    </>
                  )}
                </span>
              ) : (
                <span className="rounded-md border bg-background/85 px-2 py-0.5 text-muted-foreground backdrop-blur-xs">
                  {mode === "inspect"
                    ? "Hover any element · Click to pin"
                    : "Interact mode · Hover to measure"}
                </span>
              )}
              {overrideCount > 0 && (
                <span className="rounded-md border border-orange-500/40 bg-orange-500/15 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-orange-700 backdrop-blur-xs dark:text-orange-300">
                  {overrideCount} live override{overrideCount > 1 ? "s" : ""}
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
                {relativeMeasurement && (
                  <span className="inline-flex items-center gap-1 text-rose-700 dark:text-rose-300">
                    <span className="size-2 rounded-[2px] bg-rose-500" />
                    Distance
                  </span>
                )}
              </div>
            )}

            {/* Mounted Specimen Wrapper */}
            <div
              ref={specimenRef}
              dir={direction}
              style={specimenStyle}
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
              relativeMeasurement={relativeMeasurement}
            />
          </div>
        </div>

        {/* Full-Width Live Measurements & Token / Variable Trace Drawer */}
        <ElementTracePanel
          inspection={activeInspection}
          pinned={Boolean(pinnedEl)}
          system={system}
          dark={dark}
          editingToken={editingToken}
          tokenOverrides={tokenOverrides}
          onSelectElement={handleSelectElement}
          onUnpin={() => {
            setPinnedEl(null)
            setMeasureEl(null)
            setRelativeMeasurement(null)
            setCanvasHighlight(null)
            refreshInspection(hoveredEl ?? parts[0]?.element ?? null)
          }}
          onCanvasHighlight={setCanvasHighlight}
          onEditToken={setEditingToken}
          onChangeOverride={(token, value) =>
            setTokenOverrides((prev) => ({ ...prev, [token]: value }))
          }
          onClearOverride={(token) =>
            setTokenOverrides((prev) => {
              const next = { ...prev }
              delete next[token]
              return next
            })
          }
          onResetOverrides={() => {
            setTokenOverrides({})
            setEditingToken(null)
          }}
          onCloseScrubber={() => setEditingToken(null)}
        />
      </div>

      {/* Collapsible Anatomy.tsx blueprint */}
      {showCode && meta?.anatomyCode && (
        <HighlightedCodeBlock title="Anatomy.tsx" code={meta.anatomyCode} className="rounded-xl" />
      )}
    </section>
  )
}

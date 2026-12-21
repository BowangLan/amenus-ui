import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type MouseEvent,
  type ReactNode,
  type SyntheticEvent,
} from "react"
import { RotateCcw, X } from "@amenus/ui/lib/icons"
import { Button } from "@amenus/ui/components/button"
import { Input } from "@amenus/ui/components/input"
import { NativeSelect, NativeSelectOption } from "@amenus/ui/components/native-select"
import { Switch } from "@amenus/ui/components/switch"
import { DesignSystemScope } from "@amenus/ui/system"
import type { ComponentMeta } from "../../../../index-component-meta"
import { ensureProfileAssets, systems } from "../../../components/showcase/design-systems"
import { PreviewCell, PreviewGrid } from "../../../components/showcase/preview-matrix"
import { formatPx } from "../anatomy/css-tracer"
import { measureElementGeometry } from "../anatomy/geometry"
import { inspectElement } from "../anatomy/inspector"
import type { BoxSides, ElementGeometry } from "../anatomy/types"
import { OverrideScope, type PropOverrides } from "./overrides"
import { TokenTable, type TokenColumn } from "./token-table"
import {
  buildDomTree,
  buildReactTree,
  ownerOf,
  pathOf,
  resolvePath,
  type ReactNodeInfo,
  type TreeNode,
} from "./tree"

export interface Specimen {
  label: string
  render: () => ReactNode
}

type Compare =
  | { kind: "profiles" }
  | { kind: "prop"; type: unknown; component: string; prop: string; values: unknown[] }
  | null

interface HoverBox {
  label: string
  geometry: ElementGeometry
}

interface Snapshot {
  react: ReactNodeInfo[]
  dom: TreeNode[]
  columns: TokenColumn[]
}

const CELL = "[data-workbench-cell]"

function useDesignSystemState() {
  const [state, setState] = useState({
    system: "neutral",
    dark: true,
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

function describe(element: Element) {
  const slot = element.getAttribute("data-slot") ?? element.getAttribute("data-sidebar")
  return element.localName + (slot ? `[${slot}]` : "")
}

/** The preview element under the pointer. Popups that portal out of a preview are skipped. */
function locate(target: EventTarget | null) {
  if (!(target instanceof Element)) return null
  const root = target.closest(CELL)
  if (!root || root === target) return null
  const svg = target.closest("svg")
  const element = svg && root.contains(svg) ? svg : target
  const path = pathOf(element, root)
  return path ? { root, element, path } : null
}

function widths(sides: BoxSides) {
  return [sides.top, sides.right, sides.bottom, sides.left]
    .map((side) => `${Math.max(0, side)}px`)
    .join(" ")
}

/** The browser inspector's box model: margin, border, padding and content. */
function BoxModel({ label, geometry }: HoverBox) {
  const { rect, margin, border, padding, cssSize } = geometry
  return (
    <>
      <div
        className="absolute border-orange-400/45"
        style={{
          left: rect.x - margin.left,
          top: rect.y - margin.top,
          width: rect.width + margin.left + margin.right,
          height: rect.height + margin.top + margin.bottom,
          borderWidth: widths(margin),
        }}
      />
      <div
        className="absolute border-amber-300/60"
        style={{
          left: rect.x,
          top: rect.y,
          width: rect.width,
          height: rect.height,
          borderWidth: widths(border),
        }}
      />
      <div
        className="absolute border-emerald-500/40 bg-sky-500/30 bg-clip-padding"
        style={{
          left: rect.x + border.left,
          top: rect.y + border.top,
          width: rect.width - border.left - border.right,
          height: rect.height - border.top - border.bottom,
          borderWidth: widths(padding),
        }}
      />
      <div
        className="absolute rounded-sm bg-foreground px-1.5 py-0.5 font-mono text-[10.5px] whitespace-nowrap text-background shadow-sm"
        style={{
          left: Math.max(0, rect.x),
          top: rect.y > 28 ? rect.y - 24 : rect.y + rect.height + 6,
        }}
      >
        {label}{" "}
        <span className="opacity-70">
          {formatPx(cssSize.width)} × {formatPx(cssSize.height)}
        </span>
      </div>
    </>
  )
}

function Tree({
  nodes,
  activeId,
  component,
  onHover,
  onSelect,
}: {
  nodes: (TreeNode & { part?: unknown })[] | null
  activeId?: string
  component: boolean
  onHover: (node: TreeNode | null) => void
  onSelect: (node: TreeNode) => void
}) {
  if (!nodes?.length) {
    return (
      <p className="px-2 py-3 text-xs text-muted-foreground">
        {!nodes
          ? "Reading the preview…"
          : component
            ? "This preview is plain markup. Use the DOM tree."
            : "This preview is empty."}
      </p>
    )
  }
  return (
    <div className="grid content-start" onMouseLeave={() => onHover(null)}>
      {nodes.map((node) => (
        <button
          key={node.id}
          type="button"
          aria-current={node.id === activeId || undefined}
          onMouseEnter={() => onHover(node)}
          onFocus={() => onHover(node)}
          onBlur={() => onHover(null)}
          onClick={() => onSelect(node)}
          style={{ paddingInlineStart: 8 + node.depth * 12 }}
          className="flex min-w-0 items-baseline gap-1.5 rounded-sm py-1 pe-2 text-start font-mono text-[11px] hover:bg-muted/60 aria-[current]:bg-secondary aria-[current]:text-secondary-foreground"
        >
          <span
            className={
              component && !node.part ? "text-muted-foreground" : "font-medium text-foreground"
            }
          >
            {component ? `<${node.label}>` : node.label}
          </span>
          {node.detail && <span className="truncate text-muted-foreground">{node.detail}</span>}
        </button>
      ))}
    </div>
  )
}

interface Control {
  name: string
  type: string
  kind: "enum" | "boolean" | "number" | "string" | "other"
  options: string[]
  fallback: unknown
}

function kindOf(type: string, value: unknown): Control["kind"] {
  for (const kind of ["boolean", "number", "string"] as const)
    if (type === kind || typeof value === kind) return kind
  return "other"
}

function parseLiteral(text?: string): unknown {
  try {
    return text === undefined ? undefined : JSON.parse(text)
  } catch {
    return undefined
  }
}

/** Editable props: the documented API first, then any primitive the preview passes. */
function propControls(node: ReactNodeInfo): Control[] {
  const controls: Control[] = (node.part?.props ?? []).map((prop) => {
    const members = prop.type.split("|").map((member) => member.trim())
    const options = members.filter((member) => /^"[^"]*"$/.test(member))
    const enumerable =
      options.length > 0 &&
      members.every((member) => options.includes(member) || /^(number|string)$/.test(member))
    const fallback = node.props[prop.name] ?? parseLiteral(prop.defaultValue)
    return {
      name: prop.name,
      type: prop.type,
      kind: enumerable ? "enum" : kindOf(prop.type, fallback),
      options: enumerable ? options.map((option) => option.slice(1, -1)) : [],
      fallback,
    }
  })
  for (const [name, value] of Object.entries(node.props)) {
    if (controls.some((control) => control.name === name)) continue
    if (/^(children|className|key|ref|id|data-.*)$/.test(name)) continue
    const kind = kindOf("", value)
    if (kind !== "other")
      controls.push({ name, type: typeof value, kind, options: [], fallback: value })
  }
  return controls
}

function PropsPanel({
  node,
  values,
  compare,
  onChange,
  onCompare,
}: {
  node?: ReactNodeInfo
  values?: Record<string, unknown>
  compare: Compare
  onChange: (name: string, value: unknown) => void
  onCompare: (name: string, options: unknown[]) => void
}) {
  if (!node) {
    return (
      <p className="px-3 py-3 text-xs text-muted-foreground">
        Select a component to edit its props.
      </p>
    )
  }
  const controls = propControls(node)
  return (
    <div className="grid content-start gap-3 p-3 text-xs">
      <p className="text-muted-foreground">
        Changes apply to every{" "}
        <code className="font-mono text-foreground">&lt;{node.label}&gt;</code> in the preview.
      </p>
      {controls.map((control) => {
        const overridden = values !== undefined && control.name in values
        const value = overridden ? values[control.name] : control.fallback
        const compared =
          compare?.kind === "prop" && compare.type === node.type && compare.prop === control.name
        const options =
          control.kind === "enum"
            ? control.options
            : control.kind === "boolean"
              ? [false, true]
              : []
        const label = `${node.label} ${control.name}`
        return (
          <div key={control.name} className="grid gap-1">
            <div className="flex min-h-6 items-center justify-between gap-2">
              <code
                title={control.type}
                className={`truncate font-mono ${overridden ? "font-semibold text-foreground" : "text-muted-foreground"}`}
              >
                {control.name}
              </code>
              <div className="flex shrink-0 items-center gap-1">
                {options.length > 0 && (
                  <Button
                    size="xs"
                    variant={compared ? "secondary" : "ghost"}
                    aria-pressed={compared}
                    title={`Preview every ${control.name} value side by side`}
                    onClick={() => onCompare(control.name, options)}
                  >
                    All values
                  </Button>
                )}
                {overridden && (
                  <Button
                    size="icon-xs"
                    variant="ghost"
                    aria-label={`Reset ${label}`}
                    onClick={() => onChange(control.name, undefined)}
                  >
                    <RotateCcw />
                  </Button>
                )}
                {control.kind === "boolean" && (
                  <Switch
                    size="sm"
                    aria-label={label}
                    checked={Boolean(value)}
                    onCheckedChange={(checked) => onChange(control.name, checked)}
                  />
                )}
              </div>
            </div>
            {control.kind === "enum" && (
              <NativeSelect
                size="sm"
                aria-label={label}
                value={typeof value === "string" ? value : ""}
                onChange={(event) => onChange(control.name, event.target.value || undefined)}
              >
                <NativeSelectOption value="">—</NativeSelectOption>
                {control.options.map((option) => (
                  <NativeSelectOption key={option} value={option}>
                    {option}
                  </NativeSelectOption>
                ))}
              </NativeSelect>
            )}
            {(control.kind === "string" || control.kind === "number") && (
              <Input
                size="sm"
                aria-label={label}
                type={control.kind === "number" ? "number" : "text"}
                value={value === undefined ? "" : String(value)}
                onChange={(event) => {
                  const text = event.target.value
                  onChange(
                    control.name,
                    text === "" ? undefined : control.kind === "number" ? Number(text) : text,
                  )
                }}
              />
            )}
            {control.kind === "other" && (
              <code className="truncate font-mono text-[11px] text-muted-foreground">
                {control.type}
              </code>
            )}
          </div>
        )
      })}
      {!controls.length && <p className="text-muted-foreground">No editable props.</p>}
    </div>
  )
}

export function ComponentWorkbench({
  meta,
  specimens,
}: {
  meta?: ComponentMeta
  specimens: Specimen[]
}) {
  const { system, dark } = useDesignSystemState()
  const canvasRef = useRef<HTMLDivElement | null>(null)
  const cellsRef = useRef<HTMLDivElement | null>(null)

  const [specimenIndex, setSpecimenIndex] = useState(0)
  const [mode, setMode] = useState<"inspect" | "interact">("inspect")
  const [treeKind, setTreeKind] = useState<"react" | "dom">("react")
  // Paths and list positions survive the remount that the first override causes.
  const [selection, setSelection] = useState<{ path: string; react?: string }>({ path: "0" })
  const [hover, setHover] = useState<HoverBox | null>(null)
  const [overrides, setOverrides] = useState<PropOverrides>(() => new Map())
  const [compare, setCompare] = useState<Compare>(null)
  const [snapshot, setSnapshot] = useState<Snapshot>({ react: [], dom: [], columns: [] })

  const specimen = specimens[specimenIndex] ?? specimens[0]!

  const cells = useMemo(() => {
    if (compare?.kind === "prop") {
      return compare.values.map((value) => ({
        key: String(value),
        label: `${compare.prop}=${String(value)}`,
        system: undefined,
        overrides: new Map(overrides).set(compare.type, {
          ...overrides.get(compare.type),
          [compare.prop]: value,
        }),
      }))
    }
    if (compare?.kind === "profiles") {
      return Object.entries(systems).map(([id, label]) => ({
        key: id,
        label,
        system: id,
        overrides,
      }))
    }
    return [{ key: "single", label: "", system: undefined, overrides }]
  }, [compare, overrides])

  // Stable elements let React skip the previews when only inspector state changes.
  const previews = useMemo(
    () =>
      cells.map((cell) => {
        const preview = (
          <div data-workbench-cell="" className="flex w-full min-w-0 items-center justify-center">
            {/* shortcut: previews repeated side by side share element ids, so a label
                targets the first copy. Give each cell an id prefix if that matters. */}
            <OverrideScope overrides={cell.overrides}>{specimen.render()}</OverrideScope>
          </div>
        )
        if (!compare) return <div key={cell.key}>{preview}</div>
        return (
          <PreviewCell key={cell.key} label={cell.label}>
            {cell.system ? (
              <DesignSystemScope
                system={cell.system}
                className="rounded-lg bg-background p-4 text-foreground"
              >
                {preview}
              </DesignSystemScope>
            ) : (
              preview
            )}
          </PreviewCell>
        )
      }),
    [cells, compare, specimen],
  )

  const measure = useCallback(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const roots = [...canvas.querySelectorAll(CELL)]
    setSnapshot({
      react: roots[0] ? buildReactTree(roots[0], meta) : [],
      dom: roots[0] ? buildDomTree(roots[0]) : [],
      columns: cells.map((cell, index) => {
        const root = roots[index]
        const element = root && resolvePath(root, selection.path)
        const profile = cell.system ?? system
        return {
          key: cell.key,
          label: cell.label,
          system: profile,
          inspection: element ? inspectElement(element, canvas, root, profile, dark, meta) : null,
        }
      }),
    })
  }, [cells, selection.path, system, dark, meta])

  // Read the previews again whenever they render, resize or change state.
  useEffect(() => {
    const canvas = canvasRef.current
    const cellsEl = cellsRef.current
    if (!canvas || !cellsEl) return
    let frame = requestAnimationFrame(measure)
    const schedule = () => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(measure)
    }
    const resizeObserver = new ResizeObserver(schedule)
    resizeObserver.observe(canvas)
    // Watch the previews only. The overlay is a sibling, so drawing it cannot retrigger this.
    const mutationObserver = new MutationObserver(schedule)
    mutationObserver.observe(cellsEl, {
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
  }, [measure, previews])

  const activeNode =
    snapshot.react.find((node) => node.id === selection.react) ??
    snapshot.react.find((node) => node.part && meta?.parts.includes(node.part)) ??
    snapshot.react[0]
  const target = snapshot.columns.find((column) => column.inspection)?.inspection

  function highlight(element: Element | null | undefined, root: Element | null | undefined) {
    const canvas = canvasRef.current
    setHover(
      canvas && root && element
        ? { label: describe(element), geometry: measureElementGeometry(element, canvas, root) }
        : null,
    )
  }

  function highlightNode(node: TreeNode | null) {
    const root = canvasRef.current?.querySelector(CELL)
    highlight(root && node?.path ? resolvePath(root, node.path) : null, root)
  }

  function selectNode(node: TreeNode) {
    const react =
      treeKind === "react"
        ? node.id
        : node.path
          ? ownerOf(snapshot.react, node.path)?.id
          : undefined
    setSelection({ path: node.path ?? selection.path, react })
  }

  function handleMove(event: MouseEvent) {
    const hit = mode === "inspect" ? locate(event.target) : null
    highlight(hit?.element, hit?.root)
  }

  // Inspecting must not press buttons, open menus or move focus in the preview.
  function handleInspect(event: SyntheticEvent) {
    if (mode !== "inspect") return
    const hit = locate(event.target)
    if (!hit) return
    event.preventDefault()
    event.stopPropagation()
    if (event.type === "click")
      setSelection({ path: hit.path, react: ownerOf(snapshot.react, hit.path)?.id })
  }

  function changeProp(name: string, value: unknown) {
    if (!activeNode) return
    setOverrides((previous) => {
      const next = new Map(previous)
      const props = { ...next.get(activeNode.type), [name]: value }
      if (value === undefined) delete props[name]
      if (Object.keys(props).length) next.set(activeNode.type, props)
      else next.delete(activeNode.type)
      return next
    })
  }

  function compareProp(prop: string, values: unknown[]) {
    if (!activeNode) return
    const active =
      compare?.kind === "prop" && compare.type === activeNode.type && compare.prop === prop
    setCompare(
      active
        ? null
        : { kind: "prop", type: activeNode.type, component: activeNode.label, prop, values },
    )
  }

  const measured = snapshot.columns.length > 0
  const tree = !measured ? null : treeKind === "react" ? snapshot.react : snapshot.dom

  return (
    // The id is a test contract: catalog checks exclude `#anatomy` previews from live popups.
    <section
      id="anatomy"
      aria-labelledby="inspector-heading"
      className="grid min-w-0 scroll-mt-4 gap-3 [overflow-anchor:none]"
    >
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="grid gap-1">
          <h2 id="inspector-heading" className="text-lg font-semibold tracking-tight">
            Inspector
          </h2>
          <p className="text-sm text-muted-foreground">
            Click an element or a tree row to select it. Compare a prop's values or every profile to
            see which tokens change.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {specimens.length > 1 && (
            <NativeSelect
              size="sm"
              aria-label="Preview"
              value={specimenIndex}
              onChange={(event) => {
                setSpecimenIndex(Number(event.target.value))
                setSelection({ path: "0" })
                setOverrides(new Map())
                setCompare((value) => (value?.kind === "prop" ? null : value))
                setHover(null)
              }}
            >
              {specimens.map((entry, index) => (
                <NativeSelectOption key={entry.label + index} value={index}>
                  {entry.label}
                </NativeSelectOption>
              ))}
            </NativeSelect>
          )}
          {(["inspect", "interact"] as const).map((option) => (
            <Button
              key={option}
              size="sm"
              className="capitalize"
              variant={mode === option ? "secondary" : "ghost"}
              aria-pressed={mode === option}
              onClick={() => {
                setMode(option)
                setHover(null)
              }}
            >
              {option}
            </Button>
          ))}
          <Button
            size="sm"
            variant={compare?.kind === "profiles" ? "secondary" : "outline"}
            aria-pressed={compare?.kind === "profiles"}
            onClick={() => {
              for (const id of Object.keys(systems)) ensureProfileAssets(id)
              setCompare(compare?.kind === "profiles" ? null : { kind: "profiles" })
            }}
          >
            All profiles
          </Button>
          {compare?.kind === "prop" && (
            <Button size="sm" variant="secondary" onClick={() => setCompare(null)}>
              {compare.component}.{compare.prop} <X />
            </Button>
          )}
          {overrides.size > 0 && (
            <Button size="sm" variant="outline" onClick={() => setOverrides(new Map())}>
              <RotateCcw /> Reset props
            </Button>
          )}
        </div>
      </div>

      <div className="grid min-w-0 overflow-hidden rounded-xl border bg-card lg:grid-cols-[15rem_minmax(0,1fr)_17rem]">
        <div className="order-2 flex max-h-72 min-w-0 flex-col border-t lg:order-1 lg:max-h-[32rem] lg:border-t-0 lg:border-e">
          <div className="flex shrink-0 items-center gap-1 border-b bg-muted/30 px-2 py-1.5">
            {(
              [
                ["react", "Components"],
                ["dom", "DOM"],
              ] as const
            ).map(([kind, label]) => (
              <Button
                key={kind}
                size="xs"
                variant={treeKind === kind ? "secondary" : "ghost"}
                aria-pressed={treeKind === kind}
                onClick={() => setTreeKind(kind)}
              >
                {label}
              </Button>
            ))}
          </div>
          <div className="min-h-0 flex-1 overflow-auto p-1">
            <Tree
              nodes={tree}
              component={treeKind === "react"}
              activeId={treeKind === "react" ? activeNode?.id : selection.path}
              onHover={highlightNode}
              onSelect={selectNode}
            />
          </div>
        </div>

        <div className="order-1 min-w-0 overflow-x-auto bg-muted/35 lg:order-2">
          <div
            ref={canvasRef}
            onMouseMove={handleMove}
            onMouseLeave={() => setHover(null)}
            onPointerDownCapture={handleInspect}
            onMouseDownCapture={handleInspect}
            onClickCapture={handleInspect}
            className={`relative min-w-fit ${mode === "inspect" ? "cursor-crosshair" : ""}`}
          >
            <div ref={cellsRef} className="p-6 sm:p-10">
              {compare ? (
                <PreviewGrid min="14rem">{previews}</PreviewGrid>
              ) : (
                <div className="grid min-h-64 items-center">{previews}</div>
              )}
            </div>
            <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-20">
              {hover && <BoxModel {...hover} />}
            </div>
          </div>
        </div>

        <div className="order-3 flex max-h-96 min-w-0 flex-col border-t lg:max-h-[32rem] lg:border-t-0 lg:border-s">
          <div className="flex min-h-9 shrink-0 items-center border-b bg-muted/30 px-3 py-1.5 text-xs font-medium">
            Props
          </div>
          <div className="min-h-0 flex-1 overflow-auto">
            <PropsPanel
              node={activeNode}
              values={activeNode && overrides.get(activeNode.type)}
              compare={compare}
              onChange={changeProp}
              onCompare={compareProp}
            />
          </div>
        </div>
      </div>

      <TokenTable
        target={target ? (target.partName ?? `<${target.tagName}>`) : "nothing selected"}
        columns={snapshot.columns}
        dark={dark}
      />
    </section>
  )
}

import { RotateCcw, SlidersHorizontal, X } from "@amenus/ui/lib/icons"
import { Button } from "@amenus/ui/components/button"

export interface EditableTokenTarget {
  token: string
  baseline: string
  isColor: boolean
}

type ParsedEditable =
  | { kind: "color"; hex: string }
  | { kind: "length"; unit: "px" | "rem"; value: number; min: number; max: number; step: number }
  | { kind: "number"; value: number; min: number; max: number; step: number }

let hexCanvasCtx: CanvasRenderingContext2D | null = null

function colorToHex(color: string): string {
  const trimmed = color.trim()
  if (/^#[0-9a-f]{6}$/i.test(trimmed)) return trimmed
  if (/^#[0-9a-f]{3}$/i.test(trimmed)) {
    const [, r, g, b] = trimmed
    return `#${r}${r}${g}${g}${b}${b}`
  }
  if (typeof document === "undefined") return "#3b82f6"
  if (!hexCanvasCtx) {
    const canvas = document.createElement("canvas")
    canvas.width = 1
    canvas.height = 1
    hexCanvasCtx = canvas.getContext("2d", { willReadFrequently: true })
  }
  const ctx = hexCanvasCtx
  if (!ctx) return "#3b82f6"
  ctx.clearRect(0, 0, 1, 1)
  ctx.fillStyle = "#000000"
  ctx.fillStyle = trimmed
  ctx.fillRect(0, 0, 1, 1)
  const d = ctx.getImageData(0, 0, 1, 1).data
  const toHex = (n: number) => n.toString(16).padStart(2, "0")
  return `#${toHex(d[0]!)}${toHex(d[1]!)}${toHex(d[2]!)}`
}

export function isScrubbableTokenValue(raw: string, isColor: boolean): boolean {
  return parseEditableValue(raw, isColor) !== null
}

function parseEditableValue(raw: string, isColor: boolean): ParsedEditable | null {
  const trimmed = raw.trim()
  if (!trimmed) return null
  if (isColor) {
    if (trimmed === "transparent" || trimmed.includes("gradient(")) return null
    return { kind: "color", hex: colorToHex(trimmed) }
  }
  const pxMatch = trimmed.match(/^(-?\d+(?:\.\d+)?)px$/i)
  if (pxMatch) {
    const val = Number.parseFloat(pxMatch[1]!)
    if (!Number.isFinite(val)) return null
    // Cap pill radii (e.g. 9999px) to a practical slider range while still allowing tuning
    const clamped = val > 256 ? 48 : val
    const max = Math.max(48, Math.ceil(Math.max(clamped, 16) * 2))
    return { kind: "length", unit: "px", value: clamped, min: 0, max, step: 1 }
  }
  const remMatch = trimmed.match(/^(-?\d+(?:\.\d+)?)rem$/i)
  if (remMatch) {
    const val = Number.parseFloat(remMatch[1]!)
    if (!Number.isFinite(val)) return null
    const max = Math.max(4, Math.ceil(Math.max(val, 1) * 2))
    return { kind: "length", unit: "rem", value: val, min: 0, max, step: 0.0625 }
  }
  const numMatch = trimmed.match(/^(\d+(?:\.\d+)?)$/)
  if (numMatch) {
    const val = Number.parseFloat(numMatch[1]!)
    if (!Number.isFinite(val)) return null
    if (val >= 100 && val <= 900 && val % 100 === 0) {
      return { kind: "number", value: val, min: 100, max: 900, step: 100 }
    }
    if (val >= 0.8 && val <= 3) {
      return { kind: "number", value: val, min: 0.8, max: 2.5, step: 0.05 }
    }
  }
  return null
}

export function TokenScrubber({
  editingToken,
  overrides,
  onChangeOverride,
  onClearOverride,
  onResetAll,
  onSelectToken,
  onClose,
}: {
  editingToken: EditableTokenTarget | null
  overrides: Record<string, string>
  onChangeOverride: (token: string, value: string) => void
  onClearOverride: (token: string) => void
  onResetAll: () => void
  onSelectToken: (target: EditableTokenTarget) => void
  onClose: () => void
}) {
  const overrideEntries = Object.entries(overrides)
  if (!editingToken && overrideEntries.length === 0) return null

  const activeValue = editingToken ? (overrides[editingToken.token] ?? editingToken.baseline) : ""
  const parsed = editingToken ? parseEditableValue(activeValue, editingToken.isColor) : null
  const isOverridden = editingToken ? editingToken.token in overrides : false

  return (
    <div className="grid gap-2 bg-muted/25 px-3.5 py-2.5 text-xs">
      {editingToken && parsed && (
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex min-w-0 flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 font-medium text-foreground">
              <SlidersHorizontal className="size-3.5 text-orange-600 dark:text-orange-400" />
              <code className="rounded-xs border bg-background px-1.5 py-0.5 font-mono text-[11px]">
                {editingToken.token}
              </code>
            </span>

            {parsed.kind === "color" ? (
              <div className="inline-flex items-center gap-1.5">
                <input
                  type="color"
                  aria-label={`Pick color for ${editingToken.token}`}
                  value={parsed.hex}
                  onChange={(e) => onChangeOverride(editingToken.token, e.target.value)}
                  className="size-6 cursor-pointer rounded-xs border border-border bg-transparent p-0.5"
                />
                <input
                  type="text"
                  aria-label={`Color value for ${editingToken.token}`}
                  value={activeValue}
                  onChange={(e) => onChangeOverride(editingToken.token, e.target.value)}
                  className="h-6 w-28 rounded-xs border bg-background px-1.5 font-mono text-[11px] text-foreground"
                />
              </div>
            ) : (
              <div className="inline-flex items-center gap-2">
                <input
                  type="range"
                  aria-label={`Adjust ${editingToken.token}`}
                  min={parsed.min}
                  max={parsed.max}
                  step={parsed.step}
                  value={parsed.value}
                  onChange={(e) => {
                    const next = Number.parseFloat(e.target.value)
                    const formatted =
                      parsed.kind === "length"
                        ? `${Number(next.toFixed(4))}${parsed.unit}`
                        : `${Number(next.toFixed(2))}`
                    onChangeOverride(editingToken.token, formatted)
                  }}
                  className="h-1.5 w-36 cursor-pointer accent-orange-600 sm:w-44 dark:accent-orange-400"
                />
                <code className="min-w-14 rounded-xs border bg-background px-1.5 py-0.5 text-center font-mono text-[11px] font-semibold text-foreground tabular-nums">
                  {activeValue}
                </code>
              </div>
            )}

            {isOverridden && (
              <span className="font-mono text-[10px] text-muted-foreground tabular-nums">
                was {editingToken.baseline}
              </span>
            )}
          </div>

          <div className="flex shrink-0 items-center gap-1">
            {isOverridden && (
              <Button size="xs" variant="ghost" onClick={() => onClearOverride(editingToken.token)}>
                <RotateCcw /> Revert
              </Button>
            )}
            <Button size="xs" variant="ghost" onClick={onClose} aria-label="Close token scrubber">
              <X />
            </Button>
          </div>
        </div>
      )}

      {overrideEntries.length > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
            <span className="font-medium text-orange-700 dark:text-orange-400">
              Live overrides ({overrideEntries.length}):
            </span>
            {overrideEntries.map(([tok, val]) => {
              const isColorVal =
                val.startsWith("#") ||
                val.startsWith("rgb") ||
                val.startsWith("hsl") ||
                val.startsWith("oklch")
              return (
                <span
                  key={tok}
                  className="inline-flex items-center gap-1 rounded-sm border border-orange-500/40 bg-orange-500/10 px-1.5 py-0.5 font-mono text-[10.5px] text-foreground"
                >
                  <button
                    type="button"
                    onClick={() =>
                      onSelectToken({
                        token: tok,
                        baseline: editingToken?.token === tok ? editingToken.baseline : val,
                        isColor: isColorVal,
                      })
                    }
                    className="inline-flex items-center gap-1 hover:underline"
                  >
                    {isColorVal && (
                      <span
                        aria-hidden="true"
                        className="size-2.5 shrink-0 rounded-[2px] border border-border"
                        style={{ backgroundColor: val }}
                      />
                    )}
                    <span>{tok}</span>
                    <span className="text-muted-foreground">=</span>
                    <span className="font-semibold">{val}</span>
                  </button>
                  <button
                    type="button"
                    aria-label={`Remove override for ${tok}`}
                    onClick={() => onClearOverride(tok)}
                    className="ms-0.5 text-muted-foreground hover:text-foreground"
                  >
                    <X className="size-2.5" />
                  </button>
                </span>
              )
            })}
          </div>

          <Button size="xs" variant="secondary" onClick={onResetAll}>
            <RotateCcw /> Reset all
          </Button>
        </div>
      )}
    </div>
  )
}

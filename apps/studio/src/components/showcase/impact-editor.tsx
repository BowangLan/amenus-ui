import { useLayoutEffect, useRef, useState } from "react"
import { RotateCcw } from "@amenus/ui/lib/icons"
import { HexAlphaColorPicker } from "react-colorful"
import { Popover, PopoverContent, PopoverTrigger } from "@amenus/ui/components/popover"

const presets = {
  "font-family": [
    "system-ui",
    "Inter, sans-serif",
    "Geist, sans-serif",
    "Georgia, serif",
    "monospace",
  ],
  "box-shadow": ["none", "0 1px 3px #0002", "0 4px 12px #0003", "inset 0 0 0 1px currentColor"],
  filter: ["none", "blur(4px)", "blur(8px)", "blur(16px)"],
  margin: ["0px", "4px 0px", "4px -4px", "8px"],
  "line-height": ["normal", "1", "1.25", "1.5", "2"],
}

function valueType(name: string, value: string) {
  if (name.includes("shadow")) return "box-shadow"
  if (name.endsWith("-filter")) return "filter"
  if (name.endsWith("-cursor")) return "cursor"
  if (name.endsWith("-margin")) return "margin"
  if (/-(sans|mono)$/.test(name)) return "font-family"
  if (name.includes("weight") || /^--ui-(medium|semibold)$/.test(name)) return "font-weight"
  if (name.endsWith("leading") || name.endsWith("--line-height")) return "line-height"
  if (name.endsWith("-duration")) return "transition-duration"
  if (CSS.supports("color", value)) return "color"
  return "width"
}

// Convert CSS colors once on open. During a drag the picker owns its color,
// so live previews never write a rounded value back into the active control.
export function ColorPicker({
  label = "Pick color",
  value,
  onChange,
}: {
  label?: string
  value: string
  onChange: (value: string) => void
}) {
  const swatch = useRef<HTMLCanvasElement>(null)
  const [color, setColor] = useState("#000000ff")
  function openPicker(open: boolean) {
    if (!open) return
    const canvas = swatch.current!
    const context = canvas.getContext("2d")!
    context.clearRect(0, 0, 1, 1)
    context.fillStyle = getComputedStyle(canvas).color
    context.fillRect(0, 0, 1, 1)
    const rgba = context.getImageData(0, 0, 1, 1).data
    setColor("#" + Array.from(rgba, (part) => part.toString(16).padStart(2, "0")).join(""))
  }
  return (
    <Popover onOpenChange={openPicker}>
      <PopoverTrigger aria-label={label} className="impact-swatch">
        <canvas hidden ref={swatch} width={1} height={1} style={{ color: value }} />
        <span style={{ backgroundColor: value }} />
      </PopoverTrigger>
      <PopoverContent aria-label="Color picker" align="start" className="w-fit">
        <HexAlphaColorPicker
          color={color}
          onChange={(next) => {
            setColor(next)
            onChange(next.endsWith("ff") ? next.slice(0, 7) : next)
          }}
        />
        <code className="text-center text-xs">{color}</code>
      </PopoverContent>
    </Popover>
  )
}

export function ImpactEditor({
  name,
  initial,
  scoped,
  preview,
  onPreview,
}: {
  name: string
  initial: string
  scoped: boolean
  preview: string
  onPreview: (value: string) => void
}) {
  const [draft, setDraft] = useState(initial)
  const kind = valueType(name, initial)
  const units =
    kind === "transition-duration" ? ["ms", "s"] : ["px", "rem", "em", "ch", "%", "vw", "vh"]
  const numeric = kind === "width" || kind === "transition-duration" || kind === "font-weight"
  const number = initial.match(/^(-?[\d.]+)([a-z%]*)$/)
  const [unit, setUnit] = useState(number?.[2] ?? "")
  const valid = (value: string) =>
    !!value && !/var\(|url\(|[;{}]/i.test(value) && CSS.supports(kind, value)
  const invalid = draft !== initial && !valid(draft)
  function change(value: string) {
    setDraft(value)
    if (value !== initial && !valid(value)) return
    const next = value === initial ? "" : value
    onPreview(next)
  }
  // Root scope includes popups portaled outside the gallery. Remove the entire
  // temporary rule on reset or navigation, leaving app styles intact.
  useLayoutEffect(() => {
    if (!preview) return
    const style = document.createElement("style")
    document.head.append(style)
    const sheet = style.sheet!
    sheet.insertRule(scoped ? ":root, body * {}" : ":root {}")
    const rule = sheet.cssRules[0] as CSSStyleRule
    rule.style.setProperty(name, preview, "important")
    return () => style.remove()
  }, [name, preview, scoped])

  const choices = presets[kind as keyof typeof presets]
  const label =
    kind === "width"
      ? "Length"
      : kind === "transition-duration"
        ? "Duration"
        : kind.replace("-", " ")
  return (
    <fieldset className="impact-editor" aria-label="Preview value">
      {kind === "color" && <ColorPicker value={preview || initial} onChange={change} />}
      {kind === "cursor" ? (
        <select aria-label="Cursor" value={draft} onChange={(e) => change(e.target.value)}>
          {["default", "pointer", "auto", "text", "grab", "crosshair", "not-allowed"].map(
            (value) => (
              <option key={value}>{value}</option>
            ),
          )}
        </select>
      ) : numeric && number ? (
        <>
          <input
            aria-label={label}
            aria-invalid={invalid}
            type="number"
            min={kind === "font-weight" ? 1 : 0}
            max={kind === "font-weight" ? 1000 : undefined}
            step={
              kind === "font-weight"
                ? 50
                : unit === "ms"
                  ? 10
                  : ["em", "rem", "s"].includes(unit)
                    ? 0.05
                    : 1
            }
            value={unit ? draft.slice(0, -unit.length) : draft}
            onChange={(e) => change(e.target.value + unit)}
          />
          {unit && (
            <select
              aria-label="Unit"
              value={unit}
              onChange={(e) => {
                const next = e.target.value
                setUnit(next)
                change(draft.slice(0, -unit.length) + next)
              }}
            >
              {units.map((u) => (
                <option key={u}>{u}</option>
              ))}
            </select>
          )}
        </>
      ) : (
        <>
          {choices && (
            <select
              aria-label={label + " preset"}
              value=""
              onChange={(e) => change(e.target.value)}
            >
              <option disabled value="">
                Presets
              </option>
              {choices.map((value) => (
                <option key={value}>{value}</option>
              ))}
            </select>
          )}
          <input
            type="text"
            aria-label={label + " value"}
            aria-invalid={invalid}
            spellCheck={false}
            value={draft}
            onChange={(e) => change(e.target.value)}
            title={draft}
          />
        </>
      )}
      <button
        type="button"
        disabled={draft === initial && !preview}
        onClick={() => {
          setUnit(number?.[2] ?? "")
          change(initial)
        }}
      >
        <RotateCcw size={13} /> Reset
      </button>
      {invalid && <small role="alert">Invalid {label}. Preview unchanged.</small>}
    </fieldset>
  )
}

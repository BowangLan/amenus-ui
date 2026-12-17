import { useState } from "react"
import { RotateCcw, Search } from "@amenus/ui/lib/icons"
import type { Overrides } from "./drafts"
import { ColorPicker } from "../../components/showcase/impact-editor"

// Follow direct aliases for the control type, but keep the original expression editable.
function property(name: string, tokens: Overrides): string {
  let value = tokens[name]!
  const visited = new Set<string>()
  while (!visited.has(value)) {
    visited.add(value)
    const ref = /^var\((--[\w-]+)\)$/.exec(value)?.[1]
    if (!ref || !tokens[ref]) break
    value = tokens[ref]
  }
  if (/shadow/.test(name)) return "box-shadow"
  if (/filter$/.test(name)) return "filter"
  if (/-(sans|mono)$/.test(name)) return "font-family"
  if (/-(weight|medium|semibold)$/.test(name)) return "font-weight"
  if (/leading$/.test(name)) return "line-height"
  if (/stroke$/.test(name)) return "stroke-width"
  if (/duration$/.test(name)) return "transition-duration"
  if (/ease-/.test(name)) return "transition-timing-function"
  if (/cursor$/.test(name)) return "cursor"
  if (/margin$/.test(name)) return "margin"
  if (/radius/.test(name)) return "border-radius"
  if (CSS.supports("color", value)) return "color"
  return "width"
}

function group(name: string, kind: string) {
  if (kind === "color") {
    if (/^--(danger|warning|success|destructive)/.test(name)) return "Status colors"
    if (/^--chart/.test(name)) return "Charts"
    return name.startsWith("--ui-") ? "Component colors" : "Colors"
  }
  if (kind === "border-radius") return "Radius"
  if (/font|line-height/.test(kind) || /-text($|-)|-label$/.test(name)) return "Typography"
  if (/shadow|filter/.test(kind)) return "Effects"
  if (/transition|cursor/.test(kind)) return "Interaction"
  return "Spacing & size"
}

export function tokenList(tokens: Overrides) {
  const first = [
    "--primary",
    "--primary-foreground",
    "--background",
    "--foreground",
    "--accent",
    "--accent-foreground",
  ]
  return [...new Set([...first, ...Object.keys(tokens)])]
    .filter((name) => name in tokens)
    .map((name) => {
      const kind = property(name, tokens)
      return { name, kind, group: group(name, kind), initial: tokens[name]! }
    })
}

type Token = ReturnType<typeof tokenList>[number]

function TokenField({
  token,
  override,
  onChange,
}: {
  token: Token
  override?: string
  onChange: (value: string) => void
}) {
  const { name, kind, initial } = token
  const [editing, setEditing] = useState<string>()
  const current = override ?? initial
  const value = editing ?? current
  const label = name.replace(/^--(ui-)?/, "").replaceAll("-", " ")
  const number = /^([\d.]+)(px|rem|ms|%)$/.exec(initial)
  const unit = number?.[2]
  const amount = unit && current.endsWith(unit) ? Number(current.slice(0, -unit.length)) : NaN
  const invalid = editing !== undefined && editing.trim() !== current
  function change(raw: string) {
    setEditing(raw)
    const next = raw.trim()
    if (
      next &&
      !/[;{}\\]|\/\*|url\s*\(|!important/i.test(next) &&
      !next.includes("var(" + name + ")") &&
      CSS.supports(kind, next)
    )
      onChange(next)
  }
  return (
    <div className="pg-field">
      <label className="flex items-center gap-2" title={name} htmlFor={name}>
        <span className="capitalize">{label}</span>
        {override && <span className="size-1.5 rounded-full bg-blue-500" />}
      </label>
      {override && (
        <button
          className="pg-revert"
          aria-label={"Reset " + name}
          onClick={() => {
            setEditing(undefined)
            onChange(initial)
          }}
        >
          <RotateCcw size={14} />
        </button>
      )}
      <div className="flex items-center gap-2">
        {kind === "color" && (
          <ColorPicker
            label={"Pick color for " + name}
            value={`var(${name})`}
            onChange={(next) => {
              setEditing(undefined)
              onChange(next)
            }}
          />
        )}
        {unit && Number.isFinite(amount) && (
          <input
            type="range"
            aria-label={"Adjust " + name}
            min={0}
            max={Math.max(
              Number(number![1]) * 2,
              unit === "rem" ? 2 : unit === "%" ? 100 : 24,
              amount,
            )}
            step={unit === "rem" ? 0.025 : unit === "ms" ? 5 : 0.5}
            value={amount}
            className="min-w-0 flex-1"
            onChange={(e) => {
              setEditing(undefined)
              onChange(e.target.value + unit)
            }}
          />
        )}
        <input
          id={name}
          type="text"
          aria-label={name}
          title={value}
          spellCheck={false}
          className={unit && Number.isFinite(amount) ? "w-20" : "min-w-0 flex-1"}
          aria-invalid={invalid}
          value={value}
          onChange={(e) => change(e.target.value)}
          onBlur={() => setEditing(undefined)}
          onKeyDown={(e) => {
            if (e.key === "Escape" || e.key === "Enter") e.currentTarget.blur()
          }}
        />
      </div>
      {invalid && <small role="alert">Invalid CSS value. Preview unchanged.</small>}
    </div>
  )
}

export function TokenEditor({
  tokens,
  draft,
  onChange,
}: {
  tokens: Token[]
  draft: Overrides
  onChange: (next: Overrides) => void
}) {
  const [query, setQuery] = useState("")
  const [category, setCategory] = useState("Colors")
  const term = query.toLowerCase().trim().replaceAll(" ", "-")
  const matches = tokens.filter((token) =>
    term
      ? token.name.includes(term)
      : category === "Edited"
        ? !!draft[token.name]
        : token.group === category,
  )
  return (
    <aside aria-label="Token editor" className="pg-editor">
      <div className="grid gap-3 border-b p-4">
        <div className="relative flex items-center">
          <Search className="absolute left-2.5" size={16} />
          <input
            type="search"
            placeholder={`Search ${tokens.length} tokens`}
            aria-label="Search tokens"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
        <div className="flex items-center gap-2">
          <select
            aria-label="Token group"
            className="min-w-0 flex-1"
            value={term ? "Search" : category}
            onChange={(e) => {
              setQuery("")
              setCategory(e.target.value)
            }}
          >
            {term && (
              <option value="Search" disabled>
                Results ({matches.length})
              </option>
            )}
            {[...new Set(tokens.map((t) => t.group)), "Edited"].map((group) => (
              <option key={group}>{group}</option>
            ))}
          </select>
          <button
            className="pg-edits"
            aria-pressed={!term && category === "Edited"}
            onClick={() => {
              setQuery("")
              setCategory(category === "Edited" && !term ? "Colors" : "Edited")
            }}
          >
            Edited · {Object.keys(draft).length}
          </button>
        </div>
      </div>
      <div className="min-h-0 overflow-y-auto px-4" key={term + ":" + category}>
        {matches.map((token) => (
          <TokenField
            key={token.name}
            token={token}
            override={draft[token.name]}
            onChange={(value) => {
              const next = { ...draft }
              if (value === token.initial) delete next[token.name]
              else next[token.name] = value
              onChange(next)
            }}
          />
        ))}
        {!matches.length && (
          <p className="py-6 text-center">
            {term ? "No matching tokens" : "No edits in this mode"}
          </p>
        )}
      </div>
    </aside>
  )
}

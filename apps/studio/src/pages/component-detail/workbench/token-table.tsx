import { Fragment, useState } from "react"
import { Link } from "react-router"
import { Button } from "@amenus/ui/components/button"
import { impactUrl } from "../../../lib/impact"
import type { ElementInspection, PropertyTrace, TokenTraceStep } from "../anatomy/types"

/** One preview on the stage and what the selected element resolves to in it. */
export interface TokenColumn {
  key: string
  label: string
  system: string
  inspection: ElementInspection | null
}

type GroupBy = "token" | "property"

interface Cell {
  chains: TokenTraceStep[][]
  value: string
  isColor: boolean
  notes: string[]
  rule: string
}

interface Row {
  key: string
  category: PropertyTrace["category"]
  cells: (Cell | undefined)[]
  differs: boolean
}

const CATEGORIES: PropertyTrace["category"][] = [
  "Sizing",
  "Spacing",
  "Color",
  "Radius & Border",
  "Typography",
  "Effects",
]

function signature(cell?: Cell) {
  if (!cell) return ""
  const chains = cell.chains.map((chain) => chain.map((step) => step.token).join(">"))
  return [...chains, cell.value, ...cell.notes].join("|")
}

/** Pivots each column's property traces into rows keyed by token or by CSS property. */
export function buildTokenRows(columns: TokenColumn[], groupBy: GroupBy): Row[] {
  const rows = new Map<string, Row>()
  function cellAt(key: string, index: number, trace: PropertyTrace, value: string) {
    let row = rows.get(key)
    if (!row) {
      row = { key, category: trace.category, cells: columns.map(() => undefined), differs: false }
      rows.set(key, row)
    }
    return (row.cells[index] ??= {
      chains: [],
      value,
      isColor: trace.isColor,
      notes: [],
      rule: trace.selector,
    })
  }
  columns.forEach((column, index) => {
    for (const trace of column.inspection?.propertyTraces ?? []) {
      if (groupBy === "property") {
        const cell = cellAt(trace.property, index, trace, trace.computedValue)
        cell.chains = trace.tokens
        if (!trace.tokens.length && trace.rawValue !== trace.computedValue)
          cell.notes = [trace.rawValue]
        continue
      }
      for (const [token, ...upstream] of trace.tokens) {
        if (!token) continue
        const cell = cellAt(token.token, index, trace, token.computed)
        cell.isColor = token.isColor
        if (upstream.length && !cell.chains.length) cell.chains = [upstream]
        if (!cell.notes.includes(trace.property)) cell.notes.push(trace.property)
      }
    }
  })
  for (const row of rows.values()) {
    const first = signature(row.cells[0])
    row.differs = row.cells.some((cell) => signature(cell) !== first)
  }
  return [...rows.values()].sort(
    (a, b) =>
      CATEGORIES.indexOf(a.category) - CATEGORIES.indexOf(b.category) || a.key.localeCompare(b.key),
  )
}

function Token({ step, system, dark }: { step: TokenTraceStep; system: string; dark: boolean }) {
  const title = `${step.layer}: ${step.declared}`
  // A local step is redefined on the element or an ancestor, usually by a variant class.
  const className =
    step.layer === "local" ? "underline decoration-dotted underline-offset-2" : undefined
  return step.inImpact ? (
    <Link
      to={impactUrl(step.token, system, dark)}
      title={title}
      className={`hover:underline ${className ?? ""}`}
    >
      {step.token}
    </Link>
  ) : (
    <span title={title} className={className}>
      {step.token}
    </span>
  )
}

export function TokenTable({
  target,
  columns,
  dark,
}: {
  target: string
  columns: TokenColumn[]
  dark: boolean
}) {
  const [groupBy, setGroupBy] = useState<GroupBy>("token")
  const [onlyDiff, setOnlyDiff] = useState(true)
  const comparing = columns.length > 1
  const rows = buildTokenRows(columns, groupBy).filter(
    (row) => !comparing || !onlyDiff || row.differs,
  )

  return (
    <section
      aria-label="Token attribution"
      className="min-w-0 overflow-hidden rounded-xl border bg-card"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b bg-muted/35 px-3.5 py-2 text-xs">
        <div className="min-w-0 truncate font-medium text-foreground">
          Tokens on <code className="font-mono">{target}</code>
        </div>
        <div className="flex flex-wrap items-center gap-1">
          {(["token", "property"] as const).map((option) => (
            <Button
              key={option}
              size="xs"
              variant={groupBy === option ? "secondary" : "ghost"}
              aria-pressed={groupBy === option}
              onClick={() => setGroupBy(option)}
            >
              By {option}
            </Button>
          ))}
          {comparing && (
            <Button
              size="xs"
              variant={onlyDiff ? "secondary" : "ghost"}
              aria-pressed={onlyDiff}
              onClick={() => setOnlyDiff((value) => !value)}
            >
              Differences only
            </Button>
          )}
        </div>
      </div>

      {rows.length ? (
        <div className="max-h-[32rem] overflow-auto">
          <table className="w-full border-collapse text-left text-xs">
            <thead className="sticky top-0 z-20 bg-card">
              <tr className="border-b text-muted-foreground">
                <th className="sticky left-0 bg-card px-3.5 py-2 font-medium">
                  {groupBy === "token" ? "Token" : "Property"}
                </th>
                {columns.map((column) => (
                  <th key={column.key} className="px-3.5 py-2 font-mono font-medium">
                    {comparing ? column.label : groupBy === "token" ? "Drives" : "Resolves to"}
                  </th>
                ))}
                {!comparing && <th className="px-3.5 py-2 font-medium">Rule</th>}
              </tr>
            </thead>
            <tbody>
              {rows.map((row, index) => (
                <Fragment key={row.key}>
                  {row.category !== rows[index - 1]?.category && (
                    <tr className="border-b bg-muted/20">
                      <th
                        colSpan={columns.length + 2}
                        className="px-3.5 py-1 text-[11px] font-medium text-muted-foreground"
                      >
                        <span className="sticky left-3.5">{row.category}</span>
                      </th>
                    </tr>
                  )}
                  <tr className="border-b align-top last:border-b-0">
                    <th className="sticky left-0 z-10 bg-card px-3.5 py-2 font-mono font-medium whitespace-nowrap text-foreground">
                      {row.key}
                      {comparing && row.differs && (
                        <span className="ms-1.5 text-orange-600 dark:text-orange-400">
                          <span aria-hidden="true">●</span>
                          <span className="sr-only">differs</span>
                        </span>
                      )}
                    </th>
                    {row.cells.map((cell, column) => (
                      <td
                        key={columns[column]!.key}
                        title={cell?.rule}
                        className={`px-3.5 py-2 font-mono text-[11px] ${
                          column > 0 && signature(cell) !== signature(row.cells[0])
                            ? "bg-orange-500/10"
                            : ""
                        }`}
                      >
                        {cell ? (
                          <div className="grid gap-0.5">
                            {cell.chains.map((chain, line) => (
                              <div key={line} className="max-w-72 min-w-40 text-foreground">
                                {chain.map((step, i) => (
                                  <Fragment key={step.token}>
                                    {(i > 0 || groupBy === "token") && (
                                      <span className="text-muted-foreground"> → </span>
                                    )}
                                    <Token
                                      step={step}
                                      system={columns[column]!.system}
                                      dark={dark}
                                    />
                                  </Fragment>
                                ))}
                              </div>
                            ))}
                            <div className="flex items-center gap-1.5 text-muted-foreground">
                              {cell.isColor && (
                                <span
                                  aria-hidden="true"
                                  className="size-3 shrink-0 rounded-xs border"
                                  style={{ backgroundColor: cell.value }}
                                />
                              )}
                              <span className="max-w-56 truncate">{cell.value}</span>
                            </div>
                            {cell.notes.length > 0 && (
                              <div className="max-w-56 text-foreground">
                                {cell.notes.join(" · ")}
                              </div>
                            )}
                          </div>
                        ) : (
                          <span className="text-muted-foreground">—</span>
                        )}
                      </td>
                    ))}
                    {!comparing && (
                      <td className="max-w-64 truncate px-3.5 py-2 font-mono text-[11px] text-muted-foreground">
                        {row.cells[0]?.rule}
                      </td>
                    )}
                  </tr>
                </Fragment>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <p className="px-3.5 py-3 text-xs text-muted-foreground">
          {comparing && onlyDiff
            ? "This element resolves the same tokens in every preview."
            : "No token-driven declarations on this element."}
        </p>
      )}
    </section>
  )
}

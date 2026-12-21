import { useState } from "react"
import { Badge } from "@amenus/ui/components/badge"
import { Button } from "@amenus/ui/components/button"
import { Empty, EmptyTitle } from "@amenus/ui/components/empty"
import { Progress, ProgressValue } from "@amenus/ui/components/progress"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  TableValue,
} from "@amenus/ui/components/table"
import {
  ArrowDown,
  ArrowUp,
  ChevronDown,
  ChevronUp,
  CircleCheck,
  Clock,
  FileArchive,
  FileText,
  Pause,
  Video,
} from "@amenus/ui/lib/icons"
import { formatRate, formatSize, useTransfers } from "@amenus/ui/lib/transfers"

const columns = [
  ["name", "Name"],
  ["size", "Size"],
  ["progress", "Progress"],
  ["status", "Status"],
  ["seeds", "Seeds"],
  ["peers", "Peers"],
  ["download", "Down"],
  ["upload", "Up"],
  ["eta", "ETA"],
  ["ratio", "Ratio"],
] as const
type Sort = { key: (typeof columns)[number][0]; descending: boolean }

const states = {
  Downloading: [ArrowDown, "accent"],
  Seeding: [ArrowUp, "success"],
  Completed: [CircleCheck, "success"],
  Queued: [Clock, "neutral"],
  Paused: [Pause, "neutral"],
} as const

export default function TransferMonitor({ fill = false }: { fill?: boolean } = {}) {
  const { rows, visible, select, selected } = useTransfers()
  const [sort, setSort] = useState<Sort>()
  const sorted = sort
    ? [...visible].sort((a, b) => {
        const left = a[sort.key]
        const right = b[sort.key]
        const order =
          typeof left === "number" && typeof right === "number"
            ? left - right
            : String(left).localeCompare(String(right))
        return sort.descending ? -order : order
      })
    : visible

  return (
    <div
      className={`grid h-full w-full min-w-0 grid-rows-[minmax(0,1fr)] ${fill ? "" : "max-h-[26rem]"}`}
    >
      <Table sticky compact aria-label="Transfer monitor">
        <TableHeader>
          <TableRow>
            <TableHead aria-label="Queue position">#</TableHead>
            {columns.map(([key, label]) => {
              const active = sort?.key === key
              const numeric = key !== "name" && key !== "status" && key !== "progress"
              return (
                <TableHead
                  key={key}
                  className={numeric ? "text-end" : "text-start"}
                  aria-sort={active ? (sort.descending ? "descending" : "ascending") : undefined}
                >
                  <Button
                    variant="ghost"
                    size="xs"
                    onClick={() =>
                      setSort(active && sort.descending ? undefined : { key, descending: active })
                    }
                  >
                    {label}
                    {active && (sort.descending ? <ChevronDown /> : <ChevronUp />)}
                  </Button>
                </TableHead>
              )
            })}
          </TableRow>
        </TableHeader>
        <TableBody>
          {sorted.map((row) => {
            const [Status, intent] = states[row.status]
            const File =
              row.category === "Video" ? Video : row.category === "Linux" ? FileArchive : FileText
            const current = selected?.id === row.id
            return (
              <TableRow
                key={row.id}
                data-state={current ? "selected" : undefined}
                onClick={() => select(row.id)}
              >
                <TableCell>{rows.indexOf(row) + 1}</TableCell>
                <TableCell rowHeader>
                  <Button size="xs" variant="ghost" aria-pressed={current} title={row.name}>
                    <File />
                    <span className="max-w-44 truncate">{row.name}</span>
                  </Button>
                </TableCell>
                <TableCell className="text-end">
                  <TableValue>{formatSize(row.size)}</TableValue>
                </TableCell>
                <TableCell className="min-w-32">
                  <Progress
                    value={row.progress}
                    inset
                    highlightComplete
                    aria-label={row.name + " progress"}
                  >
                    <ProgressValue>{(_, value) => value + "%"}</ProgressValue>
                  </Progress>
                </TableCell>
                <TableCell>
                  <Badge variant="ghost" intent={intent}>
                    <Status />
                    {row.status}
                  </Badge>
                </TableCell>
                <TableCell className="text-end">
                  <TableValue>{row.seeds}</TableValue>
                </TableCell>
                <TableCell className="text-end">
                  <TableValue>{row.peers}</TableValue>
                </TableCell>
                <TableCell className="text-end">
                  <TableValue>{row.download ? formatRate(row.download) : "—"}</TableValue>
                </TableCell>
                <TableCell className="text-end">
                  <TableValue>{row.upload ? formatRate(row.upload) : "—"}</TableValue>
                </TableCell>
                <TableCell className="text-end">
                  <TableValue>
                    {row.progress === 100 ? "—" : row.download ? row.eta + " min" : "∞"}
                  </TableValue>
                </TableCell>
                <TableCell className="text-end">
                  <TableValue>{row.ratio.toFixed(2)}</TableValue>
                </TableCell>
              </TableRow>
            )
          })}
          {!sorted.length && (
            <TableRow>
              <TableCell colSpan={columns.length + 1}>
                <Empty compact>
                  <EmptyTitle>No matching transfers</EmptyTitle>
                </Empty>
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
    </div>
  )
}

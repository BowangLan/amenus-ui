import { Fragment, useState } from "react"
import { Badge } from "@amenus/ui/components/badge"
import { Card, CardContent, CardTitle } from "@amenus/ui/components/card"
import { Empty, EmptyTitle } from "@amenus/ui/components/empty"
import { InputGroup, InputGroupAddon, InputGroupInput } from "@amenus/ui/components/input-group"
import {
  Item,
  ItemButton,
  ItemContent,
  ItemDescription,
  ItemGroup,
  ItemSeparator,
  ItemTitle,
} from "@amenus/ui/components/item"
import { Progress } from "@amenus/ui/components/progress"
import { SegmentMap } from "@amenus/ui/components/segment-map"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@amenus/ui/components/select"
import { ToggleGroup, ToggleGroupItem } from "@amenus/ui/components/toggle-group"
import {
  ArrowDown,
  ArrowUp,
  CircleArrowDown,
  CircleArrowUp,
  CircleCheck,
  CirclePause,
  Clock,
  Search,
  Sprout,
} from "@amenus/ui/lib/icons"
import {
  formatRate,
  formatSize,
  matchesFilter,
  pieceSample,
  useTransfers,
  type Transfer,
} from "@amenus/ui/lib/transfers"

const icons = {
  Downloading: CircleArrowDown,
  Queued: Clock,
  Paused: CirclePause,
  Seeding: CircleArrowUp,
  Completed: CircleCheck,
}
const states = Object.keys(icons)
const seedTarget = 2

function eta(minutes: number) {
  return minutes < 60
    ? minutes + " min"
    : Math.floor(minutes / 60) + " h " + (minutes % 60) + " min"
}

function describe(row: Transfer) {
  const size = formatSize(row.size)
  if (row.status === "Queued") return "queued · " + size
  if (row.status === "Completed") return "downloaded · shared " + row.ratio.toFixed(1) + "×"
  if (row.status === "Seeding")
    return "downloaded · seeding to " + seedTarget.toFixed(1) + "× · " + row.peers + " peers"
  const transferred = formatSize((row.size * row.progress) / 100) + " of " + size
  return row.status === "Paused"
    ? transferred
    : transferred + " · " + eta(row.eta) + " left · " + row.peers + " peers"
}

/** Pieces while downloading; share ratio toward the seeding target once complete. */
function TransferBar({ row }: { row: Transfer }) {
  if (row.progress < 100)
    return <SegmentMap values={pieceSample(row, 64)} aria-label={row.name + " pieces"} />
  return (
    <div className="flex items-center gap-(--ui-space-inline)">
      <Sprout />
      <Progress
        value={Math.min(100, (row.ratio / seedTarget) * 100)}
        className="flex-1"
        aria-label={row.name + " share ratio"}
      />
      <span>{seedTarget}×</span>
    </div>
  )
}

function Rate({ row }: { row: Transfer }) {
  const [Arrow, rate] =
    row.status === "Downloading"
      ? [ArrowDown, row.download]
      : row.status === "Seeding"
        ? [ArrowUp, row.upload]
        : [null, 0]
  if (!Arrow) return <span className="text-end">{row.status === "Paused" ? "paused" : "—"}</span>
  return (
    <strong className="flex items-center justify-end gap-(--ui-space-detail)">
      <Arrow />
      {formatRate(rate)}
    </strong>
  )
}

export default function TransferList() {
  const {
    rows,
    visible,
    category,
    setCategory,
    selected,
    filter,
    setFilter,
    select,
    query,
    setQuery,
  } = useTransfers()
  const [sort, setSort] = useState("By state")
  const sorted = [...visible].sort((a, b) => {
    if (sort === "By name") return a.name.localeCompare(b.name)
    if (sort === "By size") return b.size - a.size
    return states.indexOf(a.status) - states.indexOf(b.status)
  })

  return (
    <Card size="sm" className="@container w-full">
      <CardContent className="flex flex-wrap items-center gap-(--ui-space-group)">
        <CardTitle>Torrents</CardTitle>
        <div className="min-w-0 overflow-x-auto">
          <ToggleGroup
            aria-label="Transfer status"
            size="xs"
            variant="outline"
            value={[filter]}
            onValueChange={(values) => setFilter(values[0] ?? "All")}
          >
            {["All", "Active", "Waiting", "Done"].map((state) => (
              <ToggleGroupItem key={state} value={state}>
                {state} {rows.filter((row) => matchesFilter(row, state)).length}
              </ToggleGroupItem>
            ))}
          </ToggleGroup>
        </div>
      </CardContent>
      <CardContent className="flex flex-wrap items-center gap-(--ui-space-inline)">
        <Select value={sort} onValueChange={(value) => value && setSort(value)}>
          <SelectTrigger size="sm" aria-label="Sort transfers">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {["By state", "By name", "By size"].map((name) => (
              <SelectItem key={name} value={name}>
                {name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select value={category} onValueChange={(value) => value && setCategory(value)}>
          <SelectTrigger size="sm" aria-label="Category">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {["All categories", ...new Set(rows.map((row) => row.category))].map((name) => (
              <SelectItem key={name} value={name}>
                {name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <InputGroup size="sm" className="ms-auto w-full @lg:w-48">
          <InputGroupAddon>
            <Search />
          </InputGroupAddon>
          <InputGroupInput
            aria-label="Find torrents"
            type="search"
            placeholder="Find torrents"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
        </InputGroup>
      </CardContent>
      <CardContent>
        <ItemGroup columns="minmax(0, 3fr) minmax(0, 2fr) auto auto">
          {sorted.map((row, index) => {
            const current = selected?.id === row.id
            const State = icons[row.status]
            return (
              <Fragment key={row.id}>
                {index > 0 && <ItemSeparator />}
                <Item size="sm" interactive data-selected={current}>
                  <ItemButton
                    aria-label={row.name}
                    aria-pressed={current}
                    onClick={() => select(row.id)}
                  >
                    <State />
                    <ItemContent>
                      <ItemTitle className="max-w-full">
                        <span className="truncate" title={row.name}>
                          {row.name}
                        </span>
                        {row.category !== "No category" && (
                          <Badge variant="outline" className="hidden @md:inline-flex">
                            {row.category}
                          </Badge>
                        )}
                      </ItemTitle>
                      <ItemDescription>{describe(row)}</ItemDescription>
                    </ItemContent>
                  </ItemButton>
                  <TransferBar row={row} />
                  <span className="text-end">
                    {row.progress < 100
                      ? Math.floor(row.progress) + "%"
                      : row.ratio.toFixed(2).replace(/0$/, "") + "×"}
                  </span>
                  <Rate row={row} />
                </Item>
              </Fragment>
            )
          })}
        </ItemGroup>
        {!sorted.length && (
          <Empty compact>
            <EmptyTitle>No matching transfers</EmptyTitle>
          </Empty>
        )}
      </CardContent>
    </Card>
  )
}

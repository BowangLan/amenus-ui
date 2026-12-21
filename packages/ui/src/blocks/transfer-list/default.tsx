import { useState } from "react"
import { Badge } from "@amenus/ui/components/badge"
import { Button } from "@amenus/ui/components/button"
import { Card, CardContent, CardTitle } from "@amenus/ui/components/card"
import { Empty, EmptyTitle } from "@amenus/ui/components/empty"
import { InputGroup, InputGroupAddon, InputGroupInput } from "@amenus/ui/components/input-group"
import {
  Item,
  ItemActions,
  ItemButton,
  ItemContent,
  ItemDescription,
  ItemGroup,
  ItemSeparator,
  ItemTitle,
} from "@amenus/ui/components/item"
import { NativeSelect, NativeSelectOption } from "@amenus/ui/components/native-select"
import { Progress } from "@amenus/ui/components/progress"
import { ToggleGroup, ToggleGroupItem } from "@amenus/ui/components/toggle-group"
import { ArrowDown, ArrowUp, CircleCheck, Clock, Pause, Play, Search } from "@amenus/ui/lib/icons"
import { formatSize, matchesFilter, useTransfers, type Transfer } from "@amenus/ui/lib/transfers"

const icons = {
  Downloading: ArrowDown,
  Queued: Clock,
  Paused: Pause,
  Seeding: ArrowUp,
  Completed: CircleCheck,
}
const states = Object.keys(icons)

function describe(row: Transfer) {
  const size = formatSize(row.size)
  if (row.status === "Queued") return "Queued · " + size
  if (row.status === "Completed") return "Done · shared " + row.ratio.toFixed(1) + "×"
  if (row.status === "Seeding") return "Seeding · " + row.peers + " peers"
  const transferred = formatSize((row.size * row.progress) / 100) + " of " + size
  return row.status === "Paused"
    ? "Paused · " + transferred
    : transferred + " · " + row.eta + " min left · " + row.peers + " peers"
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
    act,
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
        <NativeSelect
          size="sm"
          aria-label="Sort transfers"
          value={sort}
          onChange={(event) => setSort(event.target.value)}
        >
          <NativeSelectOption>By state</NativeSelectOption>
          <NativeSelectOption>By name</NativeSelectOption>
          <NativeSelectOption>By size</NativeSelectOption>
        </NativeSelect>
        <NativeSelect
          size="sm"
          aria-label="Category"
          value={category}
          onChange={(event) => setCategory(event.target.value)}
        >
          <NativeSelectOption>All categories</NativeSelectOption>
          {[...new Set(rows.map((row) => row.category))].map((name) => (
            <NativeSelectOption key={name}>{name}</NativeSelectOption>
          ))}
        </NativeSelect>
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
        <ItemGroup render={<ul />}>
          {sorted.map((row, index) => {
            const current = selected?.id === row.id
            const State = icons[row.status]
            const running = matchesFilter(row, "Active")
            const action = running ? "Pause" : "Start"
            return (
              <li key={row.id}>
                {index > 0 && <ItemSeparator />}
                <Item size="flush" interactive data-selected={current}>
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
                  <ItemActions className="w-1/4">
                    <Progress
                      value={row.progress}
                      className="flex-1"
                      aria-label={row.name + " progress"}
                    />
                    {current && (
                      <Button
                        size="xs"
                        iconOnly
                        variant="ghost"
                        title={action}
                        aria-label={action + " " + row.name}
                        onClick={() => act(action)}
                      >
                        {running ? <Pause /> : <Play />}
                      </Button>
                    )}
                  </ItemActions>
                </Item>
              </li>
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

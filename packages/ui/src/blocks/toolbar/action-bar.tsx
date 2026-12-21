import { useEffect, useRef, useState } from "react"
import { Button } from "@amenus/ui/components/button"
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuGroup,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@amenus/ui/components/dropdown-menu"
import { Input } from "@amenus/ui/components/input"
import { InputGroup, InputGroupAddon, InputGroupInput } from "@amenus/ui/components/input-group"
import { Kbd } from "@amenus/ui/components/kbd"
import {
  Popover,
  PopoverContent,
  PopoverTitle,
  PopoverTrigger,
  PopoverDescription,
} from "@amenus/ui/components/popover"
import { Separator } from "@amenus/ui/components/separator"
import {
  ArrowDown,
  ArrowUp,
  ChevronDown,
  ChevronUp,
  Link,
  Pause,
  Play,
  Plus,
  Search,
  SlidersHorizontal,
  Trash,
} from "@amenus/ui/lib/icons"
import { formatRate, matchesFilter, useTransfers } from "@amenus/ui/lib/transfers"

export default function ActionBar({ shortcuts }: { shortcuts?: boolean }) {
  const {
    visible,
    selected,
    query,
    setQuery,
    filter,
    setFilter,
    act,
    download,
    upload,
    inspector,
    setInspector,
  } = useTransfers()
  const search = useRef<HTMLInputElement>(null)
  const [linkOpen, setLinkOpen] = useState(false)
  const active = selected && matchesFilter(selected, "Active")
  const index = selected ? visible.indexOf(selected) : -1

  useEffect(() => {
    if (!shortcuts) return
    function handleKey(event: KeyboardEvent) {
      if (
        event.defaultPrevented ||
        !(event.ctrlKey || event.metaKey) ||
        event.key.toLowerCase() !== "f"
      )
        return
      event.preventDefault()
      search.current?.focus()
      search.current?.select()
    }
    window.addEventListener("keydown", handleKey)
    return () => window.removeEventListener("keydown", handleKey)
  }, [shortcuts])

  return (
    <section
      aria-label="Transfer actions"
      className="flex w-full flex-wrap items-center gap-(--ui-space-inline)"
    >
      <div className="flex items-center gap-(--ui-space-inline)">
        <Button size="sm" onClick={() => act("Add torrent")}>
          <Plus />
          Add torrent
        </Button>
        <Popover open={linkOpen} onOpenChange={setLinkOpen}>
          <PopoverTrigger render={<Button size="sm" variant="outline" />}>
            <Link />
            Link
          </PopoverTrigger>
          <PopoverContent align="start">
            <PopoverTitle>Add a link</PopoverTitle>
            <PopoverDescription>
              Preview a queued transfer without downloading files.
            </PopoverDescription>
            <form
              className="flex items-center gap-(--ui-space-inline)"
              onSubmit={(event) => {
                event.preventDefault()
                const url = new URL(String(new FormData(event.currentTarget).get("link")))
                act(
                  "Link",
                  url.searchParams.get("dn") || url.pathname.split("/").pop() || url.hostname,
                )
                setLinkOpen(false)
              }}
            >
              <Input
                type="url"
                name="link"
                required
                aria-label="Torrent or magnet link"
                placeholder="https://…"
              />
              <Button type="submit">Add</Button>
            </form>
          </PopoverContent>
        </Popover>
      </div>
      <div className="flex items-center gap-(--ui-space-tight)">
        <Separator orientation="vertical" className="h-4" />
        <Button
          size="sm"
          variant="ghost"
          disabled={!selected || active}
          onClick={() => act("Start")}
        >
          <Play />
          Start
        </Button>
        <Button size="sm" variant="ghost" disabled={!active} onClick={() => act("Pause")}>
          <Pause />
          Pause
        </Button>
        <Button size="sm" variant="ghost" disabled={!selected} onClick={() => act("Remove")}>
          <Trash />
          Remove
        </Button>
      </div>
      <div className="flex items-center gap-(--ui-space-tight)">
        <Separator orientation="vertical" className="h-4" />
        <Button
          variant="ghost"
          size="icon-sm"
          aria-label="Move up"
          title="Move up"
          disabled={index <= 0}
          onClick={() => act("Move up")}
        >
          <ChevronUp />
        </Button>
        <Button
          variant="ghost"
          size="icon-sm"
          aria-label="Move down"
          title="Move down"
          disabled={index < 0 || index === visible.length - 1}
          onClick={() => act("Move down")}
        >
          <ChevronDown />
        </Button>
      </div>
      <InputGroup size="sm" className="ms-auto min-w-36 flex-1 basis-44">
        <InputGroupAddon>
          <Search />
        </InputGroupAddon>
        <InputGroupInput
          ref={search}
          type="search"
          aria-label="Filter torrents"
          placeholder="Filter torrents"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />
        {shortcuts && (
          <InputGroupAddon align="inline-end">
            <Kbd>Ctrl+F</Kbd>
          </InputGroupAddon>
        )}
      </InputGroup>
      <div className="flex items-center gap-(--ui-space-tight)">
        <DropdownMenu>
          <DropdownMenuTrigger
            render={<Button size="icon-sm" variant="ghost" aria-label="View options" />}
          >
            <SlidersHorizontal />
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuGroup>
              <DropdownMenuLabel>Filter by state</DropdownMenuLabel>
              <DropdownMenuRadioGroup value={filter} onValueChange={setFilter}>
                {["All", "Active", "Downloading", "Seeding", "Completed", "Paused", "Queued"].map(
                  (state) => (
                    <DropdownMenuRadioItem key={state} value={state}>
                      {state}
                    </DropdownMenuRadioItem>
                  ),
                )}
              </DropdownMenuRadioGroup>
            </DropdownMenuGroup>
            <DropdownMenuSeparator />
            <DropdownMenuCheckboxItem checked={inspector} onCheckedChange={setInspector}>
              Show details
            </DropdownMenuCheckboxItem>
          </DropdownMenuContent>
        </DropdownMenu>
        <Popover>
          <PopoverTrigger
            render={<Button size="sm" variant="outline" aria-label="Transfer limits" />}
          >
            <ArrowDown />∞<ArrowUp />∞
          </PopoverTrigger>
          <PopoverContent align="end">
            <PopoverTitle>Unlimited transfer rates</PopoverTitle>
            <PopoverDescription>
              Downloading at {formatRate(download)} and uploading at {formatRate(upload)}. No speed
              limits are set.
            </PopoverDescription>
          </PopoverContent>
        </Popover>
      </div>
    </section>
  )
}

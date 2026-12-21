import { useEffect, useState } from "react"
import { Badge } from "@amenus/ui/components/badge"
import { Button } from "@amenus/ui/components/button"
import {
  Command,
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@amenus/ui/components/command"
import { Kbd } from "@amenus/ui/components/kbd"
import { StatusBadge } from "@amenus/ui/components/status-badge"
import { Tabs, TabsList, TabsTrigger } from "@amenus/ui/components/tabs"
import {
  Command as CommandIcon,
  Download,
  Minus,
  Moon,
  PieChart,
  Square,
  Sun,
  X,
} from "@amenus/ui/lib/icons"
import { useTransfers } from "@amenus/ui/lib/transfers"

type TabbedHeaderProps = {
  shortcuts?: boolean
  dark?: boolean
  onToggleTheme?: () => void
}

export default function TabbedHeader({ shortcuts, dark, onToggleTheme }: TabbedHeaderProps) {
  const { rows, view, setView, setFilter, setQuery, setCategory, act, select } = useTransfers()
  const [open, setOpen] = useState(false)
  useEffect(() => {
    if (!shortcuts) return
    function handleKey(event: KeyboardEvent) {
      if (
        event.defaultPrevented ||
        !(event.ctrlKey || event.metaKey) ||
        event.key.toLowerCase() !== "p"
      )
        return
      event.preventDefault()
      setOpen(true)
    }
    window.addEventListener("keydown", handleKey)
    return () => window.removeEventListener("keydown", handleKey)
  }, [shortcuts])

  function showTransfers() {
    setQuery("")
    setFilter("All")
    setCategory("All categories")
    setView("Torrents")
    setOpen(false)
  }

  return (
    <header className="flex w-full flex-wrap items-center gap-(--ui-space-inline)">
      <strong>BoltTorrent</strong>
      <Badge variant="outline" intent="warning">
        DEMO
      </Badge>
      <Tabs
        value={view}
        onValueChange={(value) => setView(value === "Stats" ? "Stats" : "Torrents")}
      >
        <TabsList aria-label="Workspace">
          <TabsTrigger value="Torrents">
            <Download />
            Torrents<Badge variant="secondary">{rows.length}</Badge>
          </TabsTrigger>
          <TabsTrigger value="Stats">
            <PieChart />
            Stats
          </TabsTrigger>
        </TabsList>
      </Tabs>
      <Button variant="outline" size="sm" onClick={() => setOpen(true)}>
        <CommandIcon />
        Commands{shortcuts && <Kbd>Ctrl+P</Kbd>}
      </Button>
      <CommandDialog open={open} onOpenChange={setOpen}>
        <Command>
          <CommandInput placeholder="Search commands or torrents…" />
          <CommandList>
            <CommandEmpty>No results found</CommandEmpty>
            <CommandGroup heading="Actions">
              <CommandItem
                onSelect={() => {
                  showTransfers()
                  act("Add torrent")
                }}
              >
                Add torrent
              </CommandItem>
              <CommandItem onSelect={showTransfers}>Show all torrents</CommandItem>
              <CommandItem
                onSelect={() => {
                  setView("Stats")
                  setOpen(false)
                }}
              >
                Show stats
              </CommandItem>
            </CommandGroup>
            <CommandGroup heading="Torrents">
              {rows.map((row) => (
                <CommandItem
                  key={row.id}
                  value={row.name + " " + row.id}
                  onSelect={() => {
                    showTransfers()
                    select(row.id)
                  }}
                >
                  <Download />
                  <span className="truncate">{row.name}</span>
                </CommandItem>
              ))}
            </CommandGroup>
          </CommandList>
        </Command>
      </CommandDialog>
      <div className="ms-auto flex items-center gap-(--ui-space-tight)">
        <StatusBadge tone="success">Connected</StatusBadge>
        <Button
          variant="ghost"
          size="icon-sm"
          disabled={!onToggleTheme}
          onClick={onToggleTheme}
          aria-label={dark ? "Use light theme" : "Use dark theme"}
        >
          {dark ? <Sun /> : <Moon />}
        </Button>
        <Button
          className="hidden md:inline-flex"
          variant="ghost"
          size="icon-sm"
          disabled
          aria-label="Minimize"
        >
          <Minus />
        </Button>
        <Button
          className="hidden md:inline-flex"
          variant="ghost"
          size="icon-sm"
          disabled
          aria-label="Maximize"
        >
          <Square />
        </Button>
        <Button
          className="hidden md:inline-flex"
          variant="ghost"
          size="icon-sm"
          disabled
          aria-label="Close window"
        >
          <X />
        </Button>
      </div>
    </header>
  )
}

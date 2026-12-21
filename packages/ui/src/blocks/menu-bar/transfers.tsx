import { Badge } from "@amenus/ui/components/badge"
import { Button } from "@amenus/ui/components/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@amenus/ui/components/dialog"
import {
  Menubar,
  MenubarContent,
  MenubarItem,
  MenubarMenu,
  MenubarTrigger,
} from "@amenus/ui/components/menubar"
import { Download, Minus, Square, X } from "@amenus/ui/lib/icons"
import { useTransfers } from "@amenus/ui/lib/transfers"
import { useState } from "react"

export default function MenubarHeader() {
  const { visible, selected, query, filter, setQuery, setFilter, act } = useTransfers()
  const [about, setAbout] = useState(false)
  const index = visible.findIndex((row) => row.id === selected?.id)
  const active = selected?.status === "Downloading" || selected?.status === "Seeding"
  const menus = [
    {
      label: "File",
      items: [
        { label: "Add torrent", run: () => act("Add torrent") },
        { label: "Add from link", run: () => act("Link") },
      ],
    },
    {
      label: "Edit",
      items: [
        { label: "Move up", run: () => act("Move up"), disabled: index <= 0 },
        {
          label: "Move down",
          run: () => act("Move down"),
          disabled: index < 0 || index === visible.length - 1,
        },
        { label: "Remove", run: () => act("Remove"), disabled: !selected },
      ],
    },
    {
      label: "Torrent",
      items: [
        { label: "Start", run: () => act("Start"), disabled: !selected || active },
        { label: "Pause", run: () => act("Pause"), disabled: !active },
      ],
    },
    {
      label: "View",
      items: ["All", "Active", "Paused", "Completed"].map((label) => ({
        label,
        run: () => setFilter(label),
        disabled: label === filter,
      })),
    },
    {
      label: "Tools",
      items: [
        {
          label: "Clear search and filters",
          run: () => {
            setQuery("")
            setFilter("All")
          },
          disabled: !query && filter === "All",
        },
      ],
    },
    { label: "Help", items: [{ label: "About BoltTorrent", run: () => setAbout(true) }] },
  ]

  return (
    <header className="flex w-full flex-wrap items-center gap-(--ui-space-inline)">
      <strong className="flex items-center gap-(--ui-space-tight)">
        <Badge intent="warning">
          <Download />
        </Badge>
        BoltTorrent
      </strong>
      <Menubar aria-label="Application menu" className="min-w-0 flex-wrap">
        {menus.map(({ label, items }) => (
          <MenubarMenu key={label}>
            <MenubarTrigger size="sm">{label}</MenubarTrigger>
            <MenubarContent>
              {items.map((item) => (
                <MenubarItem
                  key={item.label}
                  disabled={"disabled" in item && item.disabled}
                  onClick={item.run}
                >
                  {item.label}
                </MenubarItem>
              ))}
            </MenubarContent>
          </MenubarMenu>
        ))}
      </Menubar>
      <Badge variant="outline" intent="warning">
        DEMO
      </Badge>
      <div className="ms-auto hidden items-center md:flex gap-(--ui-space-tight)">
        <Button variant="ghost" size="icon-sm" disabled aria-label="Minimize">
          <Minus />
        </Button>
        <Button variant="ghost" size="icon-sm" disabled aria-label="Maximize">
          <Square />
        </Button>
        <Button variant="ghost" size="icon-sm" disabled aria-label="Close window">
          <X />
        </Button>
      </div>
      <Dialog open={about} onOpenChange={setAbout}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>About BoltTorrent</DialogTitle>
            <DialogDescription>
              Explore a transfer queue with sample data. Changes stay in this preview and no files
              are downloaded.
            </DialogDescription>
          </DialogHeader>
        </DialogContent>
      </Dialog>
    </header>
  )
}

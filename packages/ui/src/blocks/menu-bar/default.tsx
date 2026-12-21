import { useState } from "react"
import { Search } from "@amenus/ui/lib/icons"
import { Button } from "@amenus/ui/components/button"
import {
  Menubar,
  MenubarCheckboxItem,
  MenubarContent,
  MenubarGroup,
  MenubarItem,
  MenubarLabel,
  MenubarMenu,
  MenubarRadioGroup,
  MenubarRadioItem,
  MenubarSeparator,
  MenubarShortcut,
  MenubarSub,
  MenubarSubContent,
  MenubarSubTrigger,
  MenubarTrigger,
} from "@amenus/ui/components/menubar"

type Entry = { label: string; shortcut?: string; disabled?: boolean } | "separator"

const appEntries: Entry[] = [
  { label: "About Notes" },
  "separator",
  { label: "Settings…", shortcut: "⌘," },
  "separator",
  { label: "Hide Notes", shortcut: "⌘H" },
  { label: "Quit Notes", shortcut: "⌘Q" },
]

const editEntries: Entry[] = [
  { label: "Undo", shortcut: "⌘Z" },
  { label: "Redo", shortcut: "⇧⌘Z", disabled: true },
  "separator",
  { label: "Cut", shortcut: "⌘X" },
  { label: "Copy", shortcut: "⌘C" },
  { label: "Paste", shortcut: "⌘V" },
  { label: "Select All", shortcut: "⌘A" },
  "separator",
  { label: "Find", shortcut: "⌘F" },
]

const windowEntries: Entry[] = [
  { label: "Minimize", shortcut: "⌘M" },
  { label: "Zoom" },
  "separator",
  { label: "Bring All to Front" },
]

const recentNotes = ["Roadmap", "Meeting notes", "Ideas"]
const sortOrders = ["Date edited", "Date created", "Title"]

function Entries({ entries }: { entries: Entry[] }) {
  return entries.map((entry, index) =>
    entry === "separator" ? (
      <MenubarSeparator key={index} />
    ) : (
      <MenubarItem key={entry.label} disabled={entry.disabled}>
        {entry.label}
        {entry.shortcut && <MenubarShortcut>{entry.shortcut}</MenubarShortcut>}
      </MenubarItem>
    ),
  )
}

export default function MenuBar() {
  const [showSidebar, setShowSidebar] = useState(true)
  const [showWordCount, setShowWordCount] = useState(false)
  const [sortOrder, setSortOrder] = useState(sortOrders[0])
  return (
    <header className="flex w-full flex-wrap items-center gap-(--ui-space-inline)">
      <Menubar aria-label="Application menu" className="min-w-0 flex-wrap">
        <MenubarMenu>
          <MenubarTrigger>Notes</MenubarTrigger>
          <MenubarContent className="w-56">
            <Entries entries={appEntries} />
          </MenubarContent>
        </MenubarMenu>
        <MenubarMenu>
          <MenubarTrigger>File</MenubarTrigger>
          <MenubarContent className="w-56">
            <MenubarItem>
              New Note
              <MenubarShortcut>⌘N</MenubarShortcut>
            </MenubarItem>
            <MenubarItem>
              New Folder
              <MenubarShortcut>⇧⌘N</MenubarShortcut>
            </MenubarItem>
            <MenubarSeparator />
            <MenubarSub>
              <MenubarSubTrigger>Open Recent</MenubarSubTrigger>
              <MenubarSubContent>
                {recentNotes.map((note) => (
                  <MenubarItem key={note}>{note}</MenubarItem>
                ))}
                <MenubarSeparator />
                <MenubarItem>Clear Menu</MenubarItem>
              </MenubarSubContent>
            </MenubarSub>
            <MenubarSeparator />
            <MenubarItem>Share…</MenubarItem>
            <MenubarItem>Export as PDF…</MenubarItem>
            <MenubarSeparator />
            <MenubarItem>
              Close Window
              <MenubarShortcut>⌘W</MenubarShortcut>
            </MenubarItem>
          </MenubarContent>
        </MenubarMenu>
        <MenubarMenu>
          <MenubarTrigger>Edit</MenubarTrigger>
          <MenubarContent className="w-56">
            <Entries entries={editEntries} />
          </MenubarContent>
        </MenubarMenu>
        <MenubarMenu>
          <MenubarTrigger>View</MenubarTrigger>
          <MenubarContent className="w-56">
            <MenubarCheckboxItem checked={showSidebar} onCheckedChange={setShowSidebar}>
              Show Sidebar
              <MenubarShortcut>⌥⌘S</MenubarShortcut>
            </MenubarCheckboxItem>
            <MenubarCheckboxItem checked={showWordCount} onCheckedChange={setShowWordCount}>
              Show Word Count
            </MenubarCheckboxItem>
            <MenubarSeparator />
            <MenubarGroup>
              <MenubarLabel inset>Sort by</MenubarLabel>
              <MenubarRadioGroup value={sortOrder} onValueChange={setSortOrder}>
                {sortOrders.map((order) => (
                  <MenubarRadioItem key={order} value={order}>
                    {order}
                  </MenubarRadioItem>
                ))}
              </MenubarRadioGroup>
            </MenubarGroup>
            <MenubarSeparator />
            <MenubarItem inset>
              Zoom In
              <MenubarShortcut>⌘+</MenubarShortcut>
            </MenubarItem>
            <MenubarItem inset>
              Zoom Out
              <MenubarShortcut>⌘−</MenubarShortcut>
            </MenubarItem>
          </MenubarContent>
        </MenubarMenu>
        <MenubarMenu>
          <MenubarTrigger>Window</MenubarTrigger>
          <MenubarContent className="w-56">
            <Entries entries={windowEntries} />
          </MenubarContent>
        </MenubarMenu>
        <MenubarMenu>
          <MenubarTrigger>Help</MenubarTrigger>
          <MenubarContent className="w-56">
            <MenubarItem>Notes Help</MenubarItem>
            <MenubarItem>Keyboard Shortcuts</MenubarItem>
          </MenubarContent>
        </MenubarMenu>
      </Menubar>
      <div aria-hidden className="flex-1" />
      <Button variant="ghost" iconOnly aria-label="Search" title="Search">
        <Search />
      </Button>
      <Button variant="ghost" aria-label="Sunday, December 20, 9:41 AM">
        Sun Dec 20 9:41 AM
      </Button>
    </header>
  )
}

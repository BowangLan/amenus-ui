"use client"

import { useRef, useState } from "react"
import {
  MoreHorizontal as Ellipsis,
  FileText,
  Folder,
  FolderOpen,
  Layers,
  MessageCircle,
  Pin,
  PinOff,
  Search,
  Shapes,
  SquarePen,
  X,
} from "@amenus/ui/lib/icons"
import {
  SidebarTitle,
  SidebarMenuSub,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuAction,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@amenus/ui/components/sidebar"
import { CardStatus, Card } from "@amenus/ui/components/card"
import { Button } from "@amenus/ui/components/button"
import { Input } from "@amenus/ui/components/input"
import {
  CollapsibleChevron,
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@amenus/ui/components/collapsible"

const documents = ["Company research", "Job openings"]
const initialChats = [...documents, "Evaluate portfolio", "Design review"]
const projects = [
  {
    name: "Tourius",
    threads: [
      "Page SEO diagnosis",
      "Review pull request",
      "Go-to-market strategy",
      "Event streaming",
    ],
  },
  { name: "Career", threads: ["Portfolio case studies", "Interview prep"] },
  { name: "Learning Astro", threads: ["Content collections", "Build a blog"] },
]

function toggle(titles: string[], title: string) {
  return titles.includes(title) ? titles.filter((item) => item !== title) : [title, ...titles]
}

function focusSearch(input: HTMLInputElement | null) {
  input?.focus()
}

// Render inside the app's SidebarProvider.
export default function WorkspaceSidebar() {
  const [active, setActive] = useState("Dot")
  const [search, setSearch] = useState<string | null>(null)
  const searchButton = useRef<HTMLButtonElement>(null)
  const [chats, setChats] = useState(initialChats)
  const [pinned, setPinned] = useState(initialChats)
  const [expanded, setExpanded] = useState(["Tourius"])
  const [collapsedResults, setCollapsedResults] = useState<string[]>([])

  const query = search?.trim().toLowerCase() ?? ""
  const matches = (title: string) => title.toLowerCase().includes(query)
  const groups = [
    { label: "Pinned", titles: pinned.filter(matches) },
    { label: "Recent", titles: chats.filter((title) => !pinned.includes(title) && matches(title)) },
  ].filter((group) => group.titles.length)
  const results = projects
    .map(({ name, threads }) => ({
      name,
      threads: matches(name) ? threads : threads.filter(matches),
    }))
    .filter((project) => project.threads.length)

  function closeSearch() {
    setSearch(null)
    searchButton.current?.focus()
  }

  function row(title: string, Icon?: typeof Folder, canPin = false) {
    const isPinned = pinned.includes(title)
    const action = isPinned ? "Unpin" : "Pin"
    return (
      <SidebarMenuItem key={title}>
        <SidebarMenuButton
          isActive={title === active}
          aria-pressed={title === active}
          onClick={() => setActive(title)}
        >
          {Icon && <Icon />}
          <span>{title}</span>
        </SidebarMenuButton>
        {canPin && (
          <SidebarMenuAction
            showOnHover
            aria-label={action + " " + title}
            title={action}
            onClick={() => setPinned(toggle(pinned, title))}
          >
            {isPinned ? <PinOff /> : <Pin />}
          </SidebarMenuAction>
        )}
      </SidebarMenuItem>
    )
  }

  return (
    <Card size="sm" variant="list">
      <div className="flex items-center justify-between gap-(--ui-space-detail)">
        {search === null ? (
          <SidebarTitle>Workspace</SidebarTitle>
        ) : (
          <Input
            ref={focusSearch}
            type="search"
            placeholder="Search chats and projects"
            aria-label="Search chats and projects"
            value={search}
            onChange={(event) => {
              setSearch(event.target.value)
              setCollapsedResults([])
            }}
            onKeyDown={(event) => {
              if (event.key === "Escape") closeSearch()
            }}
          />
        )}
        <Button
          ref={searchButton}
          iconOnly
          variant="ghost"
          aria-label={search === null ? "Search workspace" : "Close search"}
          onClick={() => (search === null ? setSearch("") : closeSearch())}
        >
          {search === null ? <Search /> : <X />}
        </Button>
      </div>
      {!query && (
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              onClick={() => {
                const name = "Untitled chat " + (chats.length - initialChats.length + 1)
                setChats([name, ...chats])
                setActive(name)
                setSearch(null)
              }}
            >
              <SquarePen />
              <span>New chat</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
          {row("Dot", Shapes)}
          {row("Spaces", Layers)}
          {row("Plugins", Ellipsis)}
        </SidebarMenu>
      )}
      {groups.map(({ label, titles }) => (
        <div key={label}>
          <SidebarGroupLabel>{label}</SidebarGroupLabel>
          <SidebarMenu>
            {titles.map((title) =>
              row(title, documents.includes(title) ? FileText : MessageCircle, true),
            )}
          </SidebarMenu>
        </div>
      ))}
      {results.length > 0 && (
        <div>
          <SidebarGroupLabel>Projects</SidebarGroupLabel>
          <SidebarMenu>
            {results.map(({ name, threads }) => {
              const open = query ? !collapsedResults.includes(name) : expanded.includes(name)
              return (
                <SidebarMenuItem key={name}>
                  <Collapsible
                    open={open}
                    onOpenChange={() => {
                      if (query) setCollapsedResults(toggle(collapsedResults, name))
                      else setExpanded(toggle(expanded, name))
                    }}
                  >
                    <CollapsibleTrigger render={<SidebarMenuButton />}>
                      {open ? <FolderOpen /> : <Folder />}
                      <span>{name}</span>
                      <CollapsibleChevron />
                    </CollapsibleTrigger>
                    <CollapsibleContent>
                      <SidebarMenuSub compact>{threads.map((title) => row(title))}</SidebarMenuSub>
                    </CollapsibleContent>
                  </Collapsible>
                </SidebarMenuItem>
              )
            })}
          </SidebarMenu>
        </div>
      )}
      {!groups.length && !results.length && (
        <CardStatus className="justify-center">No matching chats or projects</CardStatus>
      )}
    </Card>
  )
}

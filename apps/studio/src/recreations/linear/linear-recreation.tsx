import { useEffect, useRef, useState, type FormEvent } from "react"
import { Badge } from "@amenus/ui/components/badge"
import { Button } from "@amenus/ui/components/button"
import {
  Collapsible,
  CollapsibleChevron,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@amenus/ui/components/collapsible"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@amenus/ui/components/dialog"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@amenus/ui/components/dropdown-menu"
import { Empty, EmptyDescription, EmptyHeader, EmptyTitle } from "@amenus/ui/components/empty"
import { Input } from "@amenus/ui/components/input"
import { ItemGroup } from "@amenus/ui/components/item"
import { SidebarProvider } from "@amenus/ui/components/sidebar"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@amenus/ui/components/tabs"
import {
  ChevronRight,
  Layers,
  PanelLeft,
  Plus,
  SlidersHorizontal,
  Star,
  StarOff,
} from "@amenus/ui/lib/icons"
import { IssueDetail, IssueRow, StatusIcon } from "./issue-view"
import { LinearSidebar, type View } from "./linear-sidebar"
import { issues as initialIssues, statuses, type Issue, type Status } from "./issues"
import "./linear.css"

const tabs = ["All Issues", "Active", "Backlog"] as const
type IssueTab = (typeof tabs)[number]
const priorities = { High: 0, Medium: 1, Low: 2 }

export function LinearRecreation() {
  const [view, setView] = useState<View>("All issues")
  const [issues, setIssues] = useState<readonly Issue[]>(initialIssues)
  const [query, setQuery] = useState("")
  const [filter, setFilter] = useState<Status | "All statuses">("All statuses")
  const [tab, setTab] = useState<IssueTab>("All Issues")
  const [byPriority, setByPriority] = useState(false)
  const [activeIssue, setActiveIssue] = useState<string | null>(null)
  const [creating, setCreating] = useState<Status | null>(null)
  const [searchOpen, setSearchOpen] = useState(false)
  const [showNavigation, setShowNavigation] = useState(false)
  const [newTitle, setNewTitle] = useState("")
  const [favorite, setFavorite] = useState(true)
  const [activity, setActivity] = useState<Record<string, string[]>>({})
  const issueTrigger = useRef<HTMLElement | null>(null)
  const selected = issues.find((issue) => issue.id === activeIssue)
  const matchesSearch = (issue: Issue) =>
    (issue.id + " " + issue.title).toLowerCase().includes(query.trim().toLowerCase())
  const filtered = issues.filter(
    (issue) =>
      (view === "All issues" ||
        (view === "My issues" && issue.assignee === "Maya Chen") ||
        (view === "Inbox" && issue.priority === "High" && issue.status !== "Done") ||
        issue.project === view) &&
      (tab === "All Issues" ||
        (tab === "Backlog"
          ? issue.status === "Backlog"
          : issue.status === "Todo" || issue.status === "In Progress")) &&
      (filter === "All statuses" || filter === issue.status),
  )
  if (byPriority) filtered.sort((a, b) => priorities[a.priority] - priorities[b.priority])

  function selectView(next: View) {
    setView(next)
    setTab("All Issues")
    setFilter("All statuses")
    setActiveIssue(null)
    setShowNavigation(false)
  }

  function openIssue(id: string) {
    issueTrigger.current =
      document.activeElement instanceof HTMLElement ? document.activeElement : null
    setSearchOpen(false)
    setActiveIssue(id)
  }

  function closeIssue() {
    setActiveIssue(null)
    requestAnimationFrame(() => {
      const trigger = issueTrigger.current
      if (trigger?.isConnected) trigger.focus()
      else document.querySelector<HTMLElement>(".lr-header h1")?.focus()
    })
  }

  useEffect(() => {
    if (!activeIssue) return
    const onEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !event.defaultPrevented && !creating && !searchOpen)
        closeIssue()
    }
    window.addEventListener("keydown", onEscape)
    return () => window.removeEventListener("keydown", onEscape)
  }, [activeIssue, creating, searchOpen])

  function createIssue(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const title = newTitle.trim()
    if (!title || !creating) return
    const issue: Issue = {
      id: "DES-" + (133 + issues.length - initialIssues.length),
      title,
      project: view === "Design System" ? "Design System" : "Studio",
      status: creating,
      priority: "Medium",
      assignee: "Maya Chen",
      date: "Today",
    }
    setIssues((previous) => [issue, ...previous])
    setCreating(null)
    setNewTitle("")
    openIssue(issue.id)
  }

  function changeStatus(id: string, next: Status) {
    setIssues((previous) =>
      previous.map((issue) => (issue.id === id ? { ...issue, status: next } : issue)),
    )
    setActivity((previous) => ({
      ...previous,
      [id]: [...(previous[id] ?? []), "changed the status to " + next],
    }))
  }

  return (
    <SidebarProvider className="lr-workspace">
      <LinearSidebar
        view={view}
        mobileOpen={showNavigation}
        favorite={favorite}
        onView={selectView}
        onSearch={() => {
          setQuery("")
          setSearchOpen(true)
        }}
        onCreate={() => setCreating("Todo")}
      />
      <main className="lr-main" aria-label="Linear issue workspace">
        <header className="lr-header">
          <Button
            className="lr-mobile-toggle"
            variant="ghost"
            size="sm"
            iconOnly
            aria-label="Workspace navigation"
            aria-expanded={showNavigation}
            onClick={() => setShowNavigation(!showNavigation)}
          >
            <PanelLeft />
          </Button>
          <Layers aria-hidden="true" className="lr-header-icon" />
          {selected ? (
            <Button variant="ghost" size="sm" onClick={closeIssue} aria-label="Back to issues">
              {view}
            </Button>
          ) : (
            <h1 tabIndex={-1}>{view}</h1>
          )}
          {selected && (
            <>
              <ChevronRight className="lr-header-icon" aria-hidden="true" />
              <span className="lr-id">{selected.id}</span>
            </>
          )}
          {!selected && (
            <Button
              className="lr-favorite"
              variant="ghost"
              size="sm"
              iconOnly
              aria-pressed={favorite}
              aria-label="Favorite all issues"
              onClick={() => setFavorite(!favorite)}
            >
              {favorite ? <Star /> : <StarOff />}
            </Button>
          )}
          <Button
            className="lr-create"
            variant="ghost"
            size="sm"
            iconOnly
            aria-label="Create issue"
            onClick={() => setCreating(tab === "Backlog" ? "Backlog" : "Todo")}
          >
            <Plus />
          </Button>
        </header>

        {selected ? (
          <IssueDetail
            issue={selected}
            activity={activity[selected.id] ?? []}
            onStatus={(next) => changeStatus(selected.id, next)}
          />
        ) : (
          <Tabs
            className="lr-tabs"
            value={tab}
            onValueChange={(value) => {
              const next = tabs.find((candidate) => candidate === value)
              if (next) {
                setTab(next)
                setFilter("All statuses")
              }
            }}
          >
            <div className="lr-toolbar">
              <TabsList aria-label="Issue views">
                {tabs.map((value) => (
                  <TabsTrigger key={value} value={value}>
                    {value}
                  </TabsTrigger>
                ))}
              </TabsList>
              <DropdownMenu>
                <DropdownMenuTrigger
                  className="lr-filter"
                  render={<Button variant="ghost" size="sm" />}
                >
                  <SlidersHorizontal /> {filter === "All statuses" ? "Filter" : filter}
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  {(["All statuses", ...statuses] as const).map((option) => (
                    <DropdownMenuItem key={option} onClick={() => setFilter(option)}>
                      {option}
                    </DropdownMenuItem>
                  ))}
                </DropdownMenuContent>
              </DropdownMenu>
              <DropdownMenu>
                <DropdownMenuTrigger render={<Button variant="outline" size="sm" />}>
                  <SlidersHorizontal /> Display
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem onClick={() => setByPriority(false)}>
                    Default order
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => setByPriority(true)}>Priority</DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>

            <TabsContent className="lr-scroll" value={tab}>
              {filtered.length === 0 && (
                <Empty className="lr-empty">
                  <EmptyHeader>
                    <EmptyTitle>No matching issues</EmptyTitle>
                    <EmptyDescription>Try another status filter.</EmptyDescription>
                  </EmptyHeader>
                </Empty>
              )}
              {statuses.map((group) => {
                const groupIssues = filtered.filter((issue) => issue.status === group)
                if (!groupIssues.length) return null
                return (
                  <section key={group} aria-label={group}>
                    <Collapsible defaultOpen>
                      <div className="lr-group-heading">
                        <h2>
                          <CollapsibleTrigger
                            className="lr-group-toggle"
                            aria-label={"Toggle " + group}
                            render={<Button variant="ghost" size="sm" />}
                          >
                            <CollapsibleChevron className="lr-group-chevron" />
                            <StatusIcon status={group} />
                            {group} <span>{groupIssues.length}</span>
                          </CollapsibleTrigger>
                        </h2>
                        <Button
                          variant="ghost"
                          size="sm"
                          iconOnly
                          aria-label={`Add issue to ${group}`}
                          onClick={() => setCreating(group)}
                        >
                          <Plus />
                        </Button>
                      </div>
                      <CollapsibleContent>
                        <ItemGroup>
                          {groupIssues.map((issue) => (
                            <IssueRow
                              key={issue.id}
                              issue={issue}
                              onOpen={() => openIssue(issue.id)}
                            />
                          ))}
                        </ItemGroup>
                      </CollapsibleContent>
                    </Collapsible>
                  </section>
                )
              })}
            </TabsContent>
          </Tabs>
        )}
      </main>

      <Dialog open={searchOpen} onOpenChange={setSearchOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Search workspace</DialogTitle>
            <DialogDescription>Find an issue by title or ID.</DialogDescription>
          </DialogHeader>
          <Input
            type="search"
            aria-label="Search issues"
            placeholder="Search issues…"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
          <ItemGroup className="lr-search-results">
            {issues.filter(matchesSearch).map((issue) => (
              <IssueRow key={issue.id} issue={issue} onOpen={() => openIssue(issue.id)} />
            ))}
          </ItemGroup>
        </DialogContent>
      </Dialog>
      <Dialog
        open={creating !== null}
        onOpenChange={(open) => {
          if (!open) setCreating(null)
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>New issue</DialogTitle>
            <DialogDescription>Add an issue to this demo workspace.</DialogDescription>
          </DialogHeader>
          {creating && (
            <Badge variant="outline">
              <StatusIcon status={creating} /> {creating}
            </Badge>
          )}
          <form className="lr-create-form" onSubmit={createIssue}>
            <Input
              aria-label="Issue title"
              placeholder="Issue title"
              required
              value={newTitle}
              onChange={(event) => setNewTitle(event.target.value)}
            />
            <Button type="submit" disabled={!newTitle.trim()}>
              Create issue
            </Button>
          </form>
        </DialogContent>
      </Dialog>
    </SidebarProvider>
  )
}

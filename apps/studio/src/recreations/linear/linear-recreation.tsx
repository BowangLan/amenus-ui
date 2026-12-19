import { useEffect, useRef, useState } from "react"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@amenus/ui/components/alert-dialog"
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
import { Textarea } from "@amenus/ui/components/textarea"
import { Item, ItemGroup } from "@amenus/ui/components/item"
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
import { IssueDetail, IssueRow } from "./issue-view"
import { IssueStatusIcon as StatusIcon } from "./issue-properties"
import { useIssueStore } from "./issue-store"
import { LinearSidebar, type View } from "./linear-sidebar"
import { priorityOptions, statuses, type Issue, type Status } from "./issues"
import "./linear.css"

const tabs = ["All Issues", "Active", "Backlog"] as const
type IssueTab = (typeof tabs)[number]
type Editor = { mode: "create"; status: Status } | { mode: "edit"; id: string }

function IssueForm({
  issue,
  onSave,
}: {
  issue?: Issue
  onSave: (title: string, description: string) => void
}) {
  const [title, setTitle] = useState(issue?.title ?? "")
  const [description, setDescription] = useState(issue?.description ?? "")
  return (
    <form
      className="lr-create-form"
      onSubmit={(event) => {
        event.preventDefault()
        if (title.trim()) onSave(title.trim(), description.trim())
      }}
    >
      <Input
        aria-label="Issue title"
        placeholder="Issue title"
        required
        maxLength={180}
        value={title}
        onChange={(event) => setTitle(event.target.value)}
      />
      <Textarea
        aria-label="Issue description"
        placeholder="Add a description…"
        rows={4}
        maxLength={4000}
        value={description}
        onChange={(event) => setDescription(event.target.value)}
      />
      <Button type="submit" disabled={!title.trim()}>
        {issue ? "Save changes" : "Create issue"}
      </Button>
    </form>
  )
}

export function LinearRecreation() {
  const [view, setView] = useState<View>("All issues")
  const { ready, issues, activity, create, update, remove } = useIssueStore()
  const [query, setQuery] = useState("")
  const [filter, setFilter] = useState<Status | "All statuses">("All statuses")
  const [tab, setTab] = useState<IssueTab>("All Issues")
  const [byPriority, setByPriority] = useState(false)
  const [activeIssue, setActiveIssue] = useState<string | null>(null)
  const [editor, setEditor] = useState<Editor | null>(null)
  const [deletingId, setDeletingId] = useState<string | null>(null)
  const [searchOpen, setSearchOpen] = useState(false)
  const [showNavigation, setShowNavigation] = useState(false)
  const [favorite, setFavorite] = useState(true)
  const issueTrigger = useRef<HTMLElement | null>(null)
  const selected = issues.find((issue) => issue.id === activeIssue)
  const editing =
    editor?.mode === "edit" ? issues.find((issue) => issue.id === editor.id) : undefined
  const deleting = issues.find((issue) => issue.id === deletingId)
  const startCreate = (status: Status) => setEditor({ mode: "create", status })
  const matchesSearch = (issue: Issue) =>
    (issue.id + " " + issue.title).toLowerCase().includes(query.trim().toLowerCase())
  const filtered = issues.filter(
    (issue) =>
      (view === "All issues" ||
        (view === "My issues" && issue.assignee === "Maya Chen") ||
        (view === "Inbox" &&
          ["Urgent", "High"].includes(issue.priority) &&
          issue.status !== "Done" &&
          issue.status !== "Canceled") ||
        issue.project === view) &&
      (tab === "All Issues" ||
        (tab === "Backlog"
          ? issue.status === "Backlog"
          : issue.status === "Todo" ||
            issue.status === "In Progress" ||
            issue.status === "In Review")) &&
      (filter === "All statuses" || filter === issue.status),
  )
  if (byPriority)
    filtered.sort(
      (a, b) => priorityOptions.indexOf(a.priority) - priorityOptions.indexOf(b.priority),
    )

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
      if (
        event.key === "Escape" &&
        !event.defaultPrevented &&
        !editor &&
        !searchOpen &&
        !deletingId &&
        !(event.target instanceof Element && event.target.closest("[data-design-system-portal]"))
      )
        closeIssue()
    }
    window.addEventListener("keydown", onEscape)
    return () => window.removeEventListener("keydown", onEscape)
  }, [activeIssue, editor, searchOpen, deletingId])

  function saveIssue(title: string, description: string) {
    if (!editor) return
    if (editor.mode === "edit") {
      update(editor.id, { title, description })
    } else {
      const id = create({
        title,
        description,
        status: editor.status,
        priority: "No priority",
        assignee: null,
        project: view === "Studio" || view === "Design System" ? view : null,
        labels: [],
      })
      openIssue(id)
    }
    setEditor(null)
  }

  function duplicateIssue(issue: Issue) {
    const id = create({
      title: (issue.title + " (copy)").slice(0, 180),
      description: issue.description,
      status: issue.status,
      priority: issue.priority,
      assignee: issue.assignee,
      project: issue.project,
      labels: issue.labels,
    })
    openIssue(id)
  }

  function renderIssue(issue: Issue) {
    return (
      <IssueRow
        key={issue.id}
        issue={issue}
        onOpen={() => openIssue(issue.id)}
        onChange={(patch) => update(issue.id, patch)}
        onEdit={() => {
          setSearchOpen(false)
          setEditor({ mode: "edit", id: issue.id })
        }}
        onDuplicate={() => duplicateIssue(issue)}
        onDelete={() => {
          setSearchOpen(false)
          setDeletingId(issue.id)
        }}
      />
    )
  }

  return (
    <SidebarProvider className="lr-workspace" data-issues-ready={ready}>
      <LinearSidebar
        view={view}
        mobileOpen={showNavigation}
        favorite={favorite}
        onView={selectView}
        onSearch={() => {
          setQuery("")
          setSearchOpen(true)
        }}
        onCreate={() => startCreate("Todo")}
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
            onClick={() => startCreate(tab === "Backlog" ? "Backlog" : "Todo")}
          >
            <Plus />
          </Button>
        </header>

        {selected ? (
          <IssueDetail
            issue={selected}
            activity={activity[selected.id] ?? []}
            onChange={(patch) => update(selected.id, patch)}
            onEdit={() => setEditor({ mode: "edit", id: selected.id })}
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
                          onClick={() => startCreate(group)}
                        >
                          <Plus />
                        </Button>
                      </div>
                      <CollapsibleContent>
                        <ItemGroup render={<ul />} className="lr-issue-rows">
                          {groupIssues.map(renderIssue)}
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
          <ItemGroup render={<ul />} className="lr-search-results">
            {issues.filter(matchesSearch).map((issue) => (
              <Item key={issue.id} render={<li />} size="flush">
                <Button
                  variant="ghost"
                  className="lr-search-result"
                  aria-label={`Open ${issue.id}: ${issue.title}`}
                  onClick={() => openIssue(issue.id)}
                >
                  <StatusIcon status={issue.status} />
                  <span>{issue.id}</span>
                  <span>{issue.title}</span>
                </Button>
              </Item>
            ))}
          </ItemGroup>
        </DialogContent>
      </Dialog>
      <Dialog
        open={editor !== null}
        onOpenChange={(open) => {
          if (!open) setEditor(null)
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editing ? "Edit issue" : "New issue"}</DialogTitle>
            <DialogDescription>
              {editing ? editing.id : "Add an issue to this local workspace."}
            </DialogDescription>
          </DialogHeader>
          {editor?.mode === "create" && (
            <Badge variant="outline">
              <StatusIcon status={editor.status} /> {editor.status}
            </Badge>
          )}
          {editor && <IssueForm key={editing?.id ?? "new"} issue={editing} onSave={saveIssue} />}
        </DialogContent>
      </Dialog>
      <AlertDialog
        open={deleting !== undefined}
        onOpenChange={(open) => {
          if (!open) setDeletingId(null)
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete issue?</AlertDialogTitle>
            <AlertDialogDescription>
              {deleting?.id}: {deleting?.title} will be removed from this browser.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              variant="destructive"
              onClick={() => {
                if (!deleting) return
                remove(deleting.id)
                if (deleting.id === activeIssue) closeIssue()
                setDeletingId(null)
              }}
            >
              Delete issue
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </SidebarProvider>
  )
}

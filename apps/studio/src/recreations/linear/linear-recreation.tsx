import { useState, type FormEvent } from "react"
import { Avatar, AvatarFallback } from "@amenus/ui/components/avatar"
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
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@amenus/ui/components/dropdown-menu"
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@amenus/ui/components/empty"
import { Input } from "@amenus/ui/components/input"
import { Item, ItemGroup } from "@amenus/ui/components/item"
import { NativeSelect, NativeSelectOption } from "@amenus/ui/components/native-select"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
} from "@amenus/ui/components/sidebar"
import {
  ArrowUp,
  ChevronDown,
  CircleCheck,
  CircleDashed,
  CircleDot,
  Component,
  FolderKanban,
  Layers,
  Mail,
  PanelLeft,
  Plus,
  Search,
  SlidersHorizontal,
  SquarePen,
  UserRound,
} from "@amenus/ui/lib/icons"

import { issues as initialIssues, statuses, type Issue, type Status } from "./issues"
import "./linear.css"

const workspaceViews = [
  { name: "All issues", icon: Layers },
  { name: "My issues", icon: UserRound },
  { name: "Inbox", icon: Mail },
] as const
const teamViews = [
  { name: "Studio", icon: FolderKanban },
  { name: "Design System", icon: Component },
] as const
type View = (typeof workspaceViews)[number]["name"] | (typeof teamViews)[number]["name"]
type Sort = "Default order" | "Priority"
const priorities = { High: 0, Medium: 1, Low: 2 }

function StatusIcon({ status }: { status: Status }) {
  const Icon = status === "Done" ? CircleCheck : status === "Backlog" ? CircleDashed : CircleDot
  return <Icon className="lr-status" data-status={status} aria-hidden="true" />
}

function Assignee({ name }: { name: Issue["assignee"] }) {
  const colorIndex = name === "Maya Chen" ? 0 : name === "Alex Rivera" ? 1 : 2
  return (
    <Avatar size="sm" className="lr-avatar" aria-hidden="true" title={name}>
      <AvatarFallback colorIndex={colorIndex}>
        {name
          .split(" ")
          .map((part) => part[0])
          .join("")}
      </AvatarFallback>
    </Avatar>
  )
}

function IssueRow({ issue, onOpen }: { issue: Issue; onOpen: () => void }) {
  return (
    <Item
      className="lr-row"
      interactive
      render={
        <button
          type="button"
          aria-label={`${issue.id}: ${issue.title}, ${issue.priority} priority, ${issue.assignee}`}
        />
      }
      onClick={onOpen}
    >
      <span
        className="lr-priority"
        title={issue.priority + " priority"}
        aria-label={issue.priority + " priority"}
      >
        {issue.priority === "High" ? (
          <ArrowUp aria-hidden="true" />
        ) : issue.priority === "Medium" ? (
          "≡"
        ) : (
          "−"
        )}
      </span>
      <span className="lr-id">{issue.id}</span>
      <StatusIcon status={issue.status} />
      <span className="lr-title">{issue.title}</span>
      {issue.label && (
        <Badge variant="outline" className="lr-label">
          {issue.label}
        </Badge>
      )}
      <span className="lr-date">{issue.date}</span>
      <Assignee name={issue.assignee} />
    </Item>
  )
}

export function LinearRecreation() {
  const [view, setView] = useState<View>("All issues")
  const [issues, setIssues] = useState<readonly Issue[]>(initialIssues)
  const [query, setQuery] = useState("")
  const [status, setStatus] = useState<Status | "All statuses">("All statuses")
  const [sort, setSort] = useState<Sort>("Default order")
  const [activeIssue, setActiveIssue] = useState<string | null>(null)
  const [creating, setCreating] = useState(false)
  const [showNavigation, setShowNavigation] = useState(false)
  const [newTitle, setNewTitle] = useState("")
  const selected = issues.find((issue) => issue.id === activeIssue)
  const search = query.trim().toLowerCase()
  const filtered = issues.filter((issue) => {
    const inView =
      view === "All issues" ||
      (view === "My issues" && issue.assignee === "Maya Chen") ||
      (view === "Inbox" && issue.priority === "High" && issue.status !== "Done") ||
      issue.project === view
    return (
      inView &&
      (status === "All statuses" || status === issue.status) &&
      (!search || (issue.id + " " + issue.title).toLowerCase().includes(search))
    )
  })
  if (sort === "Priority") filtered.sort((a, b) => priorities[a.priority] - priorities[b.priority])

  function selectView(next: View) {
    setView(next)
    setStatus("All statuses")
    setQuery("")
    setShowNavigation(false)
  }

  function createIssue(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const title = newTitle.trim()
    if (!title) return
    const issue: Issue = {
      id: "DES-" + (133 + issues.length - initialIssues.length),
      title,
      project: view === "Design System" ? "Design System" : "Studio",
      status: "Todo",
      priority: "Medium",
      assignee: "Maya Chen",
      date: "Today",
    }
    setIssues((previous) => [issue, ...previous])
    setCreating(false)
    setNewTitle("")
    setActiveIssue(issue.id)
  }

  return (
    <SidebarProvider className="lr-workspace">
      <Sidebar collapsible="none" className="lr-sidebar" data-mobile-open={showNavigation}>
        <SidebarHeader className="lr-sidebar-header">
          <div className="lr-workspace-name">
            <span className="lr-workspace-mark" aria-hidden="true">
              A
            </span>
            <strong>Amenus</strong>
          </div>
          <Button
            variant="outline"
            size="sm"
            iconOnly
            aria-label="New issue"
            onClick={() => setCreating(true)}
          >
            <SquarePen />
          </Button>
        </SidebarHeader>
        <SidebarContent>
          {[
            { label: "Workspace", items: workspaceViews },
            { label: "Your teams", items: teamViews },
          ].map((group) => (
            <SidebarGroup key={group.label}>
              <SidebarGroupLabel>{group.label}</SidebarGroupLabel>
              <SidebarMenu>
                {group.items.map(({ name, icon: Icon }) => (
                  <SidebarMenuItem key={name}>
                    <SidebarMenuButton isActive={view === name} onClick={() => selectView(name)}>
                      <Icon aria-hidden="true" />
                      <span>{name}</span>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </SidebarGroup>
          ))}
        </SidebarContent>
        <SidebarFooter className="lr-account">
          <Assignee name="Maya Chen" />
          <span>Maya Chen</span>
          <Badge variant="outline">Demo workspace</Badge>
        </SidebarFooter>
      </Sidebar>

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
          <h1>{view}</h1>
          <Button
            className="lr-create"
            variant="outline"
            size="sm"
            onClick={() => setCreating(true)}
          >
            <Plus /> New issue
          </Button>
        </header>
        <div className="lr-toolbar">
          <DropdownMenu>
            <DropdownMenuTrigger render={<Button variant="ghost" size="sm" />}>
              <SlidersHorizontal /> {status === "All statuses" ? "Filter" : status} <ChevronDown />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start">
              {(["All statuses", ...statuses] as const).map((option) => (
                <DropdownMenuItem key={option} onClick={() => setStatus(option)}>
                  {option}
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
          <div className="lr-search">
            <Search aria-hidden="true" />
            <Input
              size="sm"
              type="search"
              aria-label="Search issues"
              placeholder="Search issues…"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
            />
          </div>
          <DropdownMenu>
            <DropdownMenuTrigger
              className="lr-display"
              render={<Button variant="outline" size="sm" />}
            >
              <SlidersHorizontal /> Display
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              {(["Default order", "Priority"] as const).map((option) => (
                <DropdownMenuItem key={option} onClick={() => setSort(option)}>
                  {option}
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
        <div className="lr-scroll">
          {filtered.length === 0 && (
            <Empty className="lr-empty">
              <EmptyHeader>
                <EmptyMedia variant="icon">
                  <Search />
                </EmptyMedia>
                <EmptyTitle>No matching issues</EmptyTitle>
                <EmptyDescription>Try another search or status filter.</EmptyDescription>
              </EmptyHeader>
            </Empty>
          )}
          {statuses.map((group) => {
            const groupIssues = filtered.filter((issue) => issue.status === group)
            if (!groupIssues.length) return null
            return (
              <section key={group} aria-labelledby={"linear-" + group.replace(" ", "-")}>
                <div className="lr-group-heading">
                  <StatusIcon status={group} />
                  <h2 id={"linear-" + group.replace(" ", "-")}>{group}</h2>
                  <span>{groupIssues.length}</span>
                </div>
                <ItemGroup className="lr-rows">
                  {groupIssues.map((issue) => (
                    <IssueRow
                      key={issue.id}
                      issue={issue}
                      onOpen={() => setActiveIssue(issue.id)}
                    />
                  ))}
                </ItemGroup>
              </section>
            )
          })}
        </div>
      </main>

      <Dialog open={selected !== undefined} onOpenChange={(open) => !open && setActiveIssue(null)}>
        {selected && (
          <DialogContent className="lr-dialog">
            <DialogHeader>
              <DialogDescription>
                {selected.id} · {selected.project}
              </DialogDescription>
              <DialogTitle>{selected.title}</DialogTitle>
            </DialogHeader>
            <div className="lr-properties">
              <span>Status</span>
              <NativeSelect
                size="sm"
                value={selected.status}
                aria-label="Issue status"
                onChange={(event) => {
                  const value = statuses.find((option) => option === event.target.value)
                  if (value)
                    setIssues((previous) =>
                      previous.map((issue) =>
                        issue.id === selected.id ? { ...issue, status: value } : issue,
                      ),
                    )
                }}
              >
                {statuses.map((option) => (
                  <NativeSelectOption key={option}>{option}</NativeSelectOption>
                ))}
              </NativeSelect>
              <span>Assignee</span>
              <div>
                <Assignee name={selected.assignee} /> {selected.assignee}
              </div>
              <span>Priority</span>
              <span>{selected.priority}</span>
            </div>
          </DialogContent>
        )}
      </Dialog>
      <Dialog open={creating} onOpenChange={setCreating}>
        <DialogContent className="lr-dialog">
          <DialogHeader>
            <DialogTitle>New issue</DialogTitle>
            <DialogDescription>Add an issue to this demo workspace.</DialogDescription>
          </DialogHeader>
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

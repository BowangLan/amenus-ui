import { useEffect, useRef } from "react"
import { Button, InlineButton } from "@amenus/ui/components/button"
import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuSeparator,
  ContextMenuTrigger,
} from "@amenus/ui/components/context-menu"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@amenus/ui/components/dropdown-menu"
import { Item } from "@amenus/ui/components/item"
import { Separator } from "@amenus/ui/components/separator"
import { ArrowUpRight, Copy, MoreHorizontal, SquarePen, X } from "@amenus/ui/lib/icons"
import { IssuePropertyButton } from "./issue-properties"
import { type Issue, type IssuePropertyPatch } from "./issues"

const fields = ["status", "priority", "assignee", "labels", "project"] as const

export function IssueRow({
  issue,
  onOpen,
  onEdit,
  onDuplicate,
  onDelete,
  onChange,
}: {
  issue: Issue
  onOpen: () => void
  onEdit: () => void
  onDuplicate: () => void
  onDelete: () => void
  onChange: (patch: IssuePropertyPatch) => void
}) {
  const actions = [
    { title: "Open issue", icon: ArrowUpRight, run: onOpen },
    { title: "Edit issue", icon: SquarePen, run: onEdit },
    { title: "Duplicate issue", icon: Copy, run: onDuplicate },
  ]
  return (
    <ContextMenu>
      <ContextMenuTrigger
        render={
          <Item
            render={<li />}
            interactive
            size="default"
            className="flex-wrap lg:flex-nowrap"
            data-linear-issue-row
          />
        }
        onKeyDown={(event) => {
          if (event.key.toLowerCase() !== "l" || event.metaKey || event.ctrlKey || event.altKey)
            return
          const row = event.currentTarget
          if (!(event.target instanceof Node) || !row.contains(event.target)) return
          const button = row.querySelector<HTMLButtonElement>('[data-property="labels"]')
          if (button && button.getAttribute("aria-expanded") !== "true") {
            event.preventDefault()
            button.click()
          }
        }}
      >
        <div
          className="flex shrink-0 items-center gap-(--ui-space-tight)"
          aria-label="Issue status and priority"
        >
          <IssuePropertyButton issue={issue} field="priority" onChange={onChange} />
          <span className="inline-block min-w-16">{issue.id}</span>
          <IssuePropertyButton issue={issue} field="status" onChange={onChange} />
        </div>
        <InlineButton
          className="min-w-0 flex-1 truncate text-start"
          aria-label={`Open ${issue.id}: ${issue.title}`}
          onClick={onOpen}
        >
          {issue.title}
        </InlineButton>
        <div
          className="flex w-full flex-wrap items-center gap-(--ui-space-tight) lg:w-auto lg:shrink-0"
          aria-label="Project, labels and assignee"
        >
          <IssuePropertyButton issue={issue} field="project" onChange={onChange} />
          <IssuePropertyButton issue={issue} field="labels" onChange={onChange} />
          <IssuePropertyButton issue={issue} field="assignee" onChange={onChange} />
          <DropdownMenu>
            <DropdownMenuTrigger
              render={
                <Button variant="ghost" size="xs" iconOnly aria-label={`Actions for ${issue.id}`} />
              }
            >
              <MoreHorizontal />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              {actions.map(({ title, icon: Icon, run }) => (
                <DropdownMenuItem key={title} onClick={run}>
                  <Icon /> {title}
                </DropdownMenuItem>
              ))}
              <DropdownMenuSeparator />
              <DropdownMenuItem variant="destructive" onClick={onDelete}>
                <X /> Delete issue
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
          <span className="hidden whitespace-nowrap lg:inline">{issue.date}</span>
        </div>
      </ContextMenuTrigger>
      <ContextMenuContent aria-label={`Issue actions for ${issue.id}`}>
        {actions.map(({ title, icon: Icon, run }) => (
          <ContextMenuItem key={title} onClick={run}>
            <Icon /> {title}
          </ContextMenuItem>
        ))}
        <ContextMenuSeparator />
        <ContextMenuItem variant="destructive" onClick={onDelete}>
          <X /> Delete issue
        </ContextMenuItem>
      </ContextMenuContent>
    </ContextMenu>
  )
}

export function IssueDetail({
  issue,
  activity,
  onChange,
  onEdit,
}: {
  issue: Issue
  activity: readonly string[]
  onChange: (patch: IssuePropertyPatch) => void
  onEdit: () => void
}) {
  const heading = useRef<HTMLHeadingElement>(null)
  useEffect(() => {
    heading.current?.focus()
  }, [issue.id])
  return (
    <div
      className="grid min-h-0 flex-1 gap-(--ui-space-section) overflow-auto p-(--ui-space-section) lg:grid-cols-[minmax(0,1fr)_16rem]"
      aria-label="Issue details"
    >
      <article className="grid min-w-0 content-start gap-(--ui-space-section)">
        <h1 tabIndex={-1} ref={heading}>
          {issue.title}
        </h1>
        <section aria-label="Description">
          <h2>Description</h2>
          <p className="whitespace-pre-wrap break-words">
            {issue.description || "No additional description has been added."}
          </p>
          <Button variant="ghost" size="sm" onClick={onEdit}>
            <SquarePen /> Edit issue
          </Button>
        </section>
        <Separator />
        <section aria-label="Activity">
          <h2>Activity</h2>
          <p>
            Issue created <span>· {issue.date}</span>
          </p>
          {activity.map((entry, index) => (
            <div className="mt-(--ui-space-inline)" key={index}>
              <p>
                <strong>Maya Chen</strong> {entry}
              </p>
            </div>
          ))}
        </section>
      </article>
      <aside className="grid content-start gap-(--ui-space-inline)" aria-label="Properties">
        <h2>Properties</h2>
        <div className="grid gap-(--ui-space-tight)">
          {fields.map((field) => (
            <div
              className="grid min-w-0 grid-cols-[5rem_minmax(0,1fr)] items-center gap-(--ui-space-tight)"
              key={field}
            >
              <span>{field}</span>
              <IssuePropertyButton
                issue={issue}
                field={field}
                presentation="detail"
                onChange={onChange}
              />
            </div>
          ))}
        </div>
      </aside>
    </div>
  )
}

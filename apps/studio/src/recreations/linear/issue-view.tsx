import { useEffect, useRef } from "react"
import { Avatar, AvatarFallback } from "@amenus/ui/components/avatar"
import { Badge } from "@amenus/ui/components/badge"
import { Item } from "@amenus/ui/components/item"
import { NativeSelect, NativeSelectOption } from "@amenus/ui/components/native-select"
import { Separator } from "@amenus/ui/components/separator"
import { ArrowUp, CircleCheck, CircleDashed, CircleDot } from "@amenus/ui/lib/icons"
import { statuses, type Issue, type Status } from "./issues"

export function StatusIcon({ status }: { status: Status }) {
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

export function IssueRow({ issue, onOpen }: { issue: Issue; onOpen: () => void }) {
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
      <span className="lr-priority" title={issue.priority + " priority"} aria-hidden="true">
        {issue.priority === "High" ? <ArrowUp /> : issue.priority === "Medium" ? "≡" : "−"}
      </span>
      <span className="lr-id">{issue.id}</span>
      <StatusIcon status={issue.status} />
      <span className="lr-title">{issue.title}</span>
      <span className="lr-label-cell">
        {issue.label && (
          <Badge variant="outline" className="lr-label">
            {issue.label}
          </Badge>
        )}
      </span>
      <span className="lr-date">{issue.date}</span>
      <Assignee name={issue.assignee} />
    </Item>
  )
}

const descriptions: Partial<Record<string, string>> = {
  "DES-128":
    "Audit the command menu against the most common workspace actions. Make the keyboard flow predictable from opening the menu to choosing a result, and document the shortcuts we keep.",
  "DES-124":
    "Review focus visibility across the component gallery. Prioritize menus, overlays, and compact icon controls.",
  "DES-119":
    "Design a first-run path that helps someone open a profile and find the components it changes.",
  "DES-132":
    "Keep compact lists visually dense without making their touch targets difficult to hit.",
}

export function IssueDetail({
  issue,
  activity,
  onStatus,
}: {
  issue: Issue
  activity: readonly string[]
  onStatus: (value: Status) => void
}) {
  const heading = useRef<HTMLHeadingElement>(null)
  useEffect(() => {
    heading.current?.focus()
  }, [issue.id])
  return (
    <div className="lr-detail" aria-label="Issue details">
      <article className="lr-detail-body">
        <h1 tabIndex={-1} ref={heading}>
          {issue.title}
        </h1>
        <section aria-label="Description">
          <h2>Description</h2>
          <p>{descriptions[issue.id] ?? "No additional description has been added."}</p>
        </section>
        <Separator />
        <section aria-label="Activity">
          <h2>Activity</h2>
          <div className="lr-activity">
            <Assignee name={issue.assignee} />
            <p>
              <strong>{issue.assignee}</strong> created the issue <span>· {issue.date}</span>
            </p>
          </div>
          {activity.map((entry, index) => (
            <div className="lr-activity" key={index}>
              <Assignee name="Maya Chen" />
              <p>
                <strong>Maya Chen</strong> {entry}
              </p>
            </div>
          ))}
        </section>
      </article>
      <aside className="lr-detail-side" aria-label="Properties">
        <h2>Properties</h2>
        <div className="lr-properties">
          <span>Status</span>
          <NativeSelect
            size="sm"
            value={issue.status}
            aria-label="Issue status"
            onChange={(event) => {
              const next = statuses.find((option) => option === event.target.value)
              if (next) onStatus(next)
            }}
          >
            {statuses.map((option) => (
              <NativeSelectOption key={option}>{option}</NativeSelectOption>
            ))}
          </NativeSelect>
          <span>Priority</span>
          <span>{issue.priority}</span>
          <span>Assignee</span>
          <div>
            <Assignee name={issue.assignee} />
            {issue.assignee}
          </div>
        </div>
        <Separator />
        <h2>Project</h2>
        <p>{issue.project}</p>
        <Separator />
        <h2>Labels</h2>
        {issue.label ? <Badge variant="outline">{issue.label}</Badge> : <p>No labels</p>}
      </aside>
    </div>
  )
}

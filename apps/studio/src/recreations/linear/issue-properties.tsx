import { useId, useRef, useState, type ReactNode } from "react"
import { Avatar, AvatarFallback } from "@amenus/ui/components/avatar"
import { Badge } from "@amenus/ui/components/badge"
import { Button } from "@amenus/ui/components/button"
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@amenus/ui/components/command"
import {
  Popover,
  PopoverContent,
  PopoverTitle,
  PopoverTrigger,
} from "@amenus/ui/components/popover"
import {
  CircleCheck,
  CircleDashed,
  CircleDot,
  FolderKanban,
  Minus,
  MoreHorizontal,
  Shapes,
  TriangleAlert,
  UserRound,
  X,
} from "@amenus/ui/lib/icons"
import {
  assignees,
  labels,
  priorityOptions,
  projects,
  statuses,
  type Issue,
  type IssuePropertyPatch,
  type Label,
  type Priority,
  type Status,
} from "./issues"
import "./issue-properties.css"

type Field = keyof IssuePropertyPatch

type Option = {
  label: string
  icon: ReactNode
  checked: boolean
  change: IssuePropertyPatch
}

type Property = {
  summary: string
  content: ReactNode
  options: Option[]
}

export function IssueStatusIcon({ status }: { status: Status }) {
  const Icon =
    status === "Done"
      ? CircleCheck
      : status === "Backlog"
        ? CircleDashed
        : status === "Canceled"
          ? X
          : CircleDot
  return <Icon className="lr-status lr-property-icon" data-status={status} />
}

function PriorityIcon({ priority }: { priority: Priority }) {
  if (priority === "Urgent")
    return <TriangleAlert className="lr-property-icon" data-priority={priority} />
  if (priority === "No priority") return <MoreHorizontal className="lr-property-icon" />
  const steps = priority === "High" ? 3 : priority === "Medium" ? 2 : 1
  return (
    <svg aria-hidden="true" viewBox="0 0 16 16" className="lr-property-icon" data-ui-icon="">
      {[5, 8, 11].map((height, index) => (
        <rect
          key={height}
          x={2 + index * 4.5}
          y={14 - height}
          width="3"
          height={height}
          rx=".5"
          fill="currentColor"
          opacity={index < steps ? 1 : 0.28}
        />
      ))}
    </svg>
  )
}

function Person({ name }: { name: Issue["assignee"] }) {
  if (!name) return <UserRound className="lr-property-icon" />
  return (
    <Avatar size="sm" className="lr-property-avatar" aria-hidden>
      <AvatarFallback colorIndex={assignees.indexOf(name)}>
        {name
          .split(" ")
          .map((part) => part[0])
          .join("")}
      </AvatarFallback>
    </Avatar>
  )
}

function LabelDot({ label }: { label: Label }) {
  return <span className="lr-property-dot" data-label={label} aria-hidden />
}

function ProjectIcon({ project }: { project: Issue["project"] }) {
  return project ? (
    <FolderKanban className="lr-property-icon" />
  ) : (
    <Minus className="lr-property-icon" />
  )
}

function getProperty(issue: Issue, field: Field, detail: boolean): Property {
  const display = (icon: ReactNode, text: string) => (
    <>
      {icon}
      {detail && <span className="lr-property-value">{text}</span>}
    </>
  )

  switch (field) {
    case "status":
      return {
        summary: issue.status,
        content: display(<IssueStatusIcon status={issue.status} />, issue.status),
        options: statuses.map((status) => ({
          label: status,
          icon: <IssueStatusIcon status={status} />,
          checked: issue.status === status,
          change: { status },
        })),
      }
    case "priority":
      return {
        summary: issue.priority,
        content: display(<PriorityIcon priority={issue.priority} />, issue.priority),
        options: priorityOptions.map((priority) => ({
          label: priority,
          icon: <PriorityIcon priority={priority} />,
          checked: issue.priority === priority,
          change: { priority },
        })),
      }
    case "assignee": {
      const summary = issue.assignee ?? "Unassigned"
      return {
        summary,
        content: display(<Person name={issue.assignee} />, summary),
        options: [null, ...assignees].map((assignee) => ({
          label: assignee ?? "Unassigned",
          icon: <Person name={assignee} />,
          checked: issue.assignee === assignee,
          change: { assignee },
        })),
      }
    }
    case "labels": {
      const [first, ...rest] = issue.labels
      const summary = issue.labels.length ? issue.labels.join(", ") : "No labels"
      return {
        summary,
        content: first ? (
          <span className="lr-property-labels">
            {(detail ? issue.labels : [first]).map((label) => (
              <Badge key={label} className="lr-property-label" variant="outline">
                <LabelDot label={label} />
                {label}
              </Badge>
            ))}
            {!detail && rest.length > 0 && (
              <span className="lr-property-label-count">+{rest.length}</span>
            )}
          </span>
        ) : (
          display(<Shapes className="lr-property-icon" />, summary)
        ),
        options: labels.map((label) => {
          const checked = issue.labels.includes(label)
          return {
            label,
            icon: <LabelDot label={label} />,
            checked,
            change: {
              labels: checked
                ? issue.labels.filter((value) => value !== label)
                : [...issue.labels, label],
            },
          }
        }),
      }
    }
    case "project": {
      const summary = issue.project ?? "No project"
      return {
        summary,
        content: (
          <>
            <ProjectIcon project={issue.project} />
            {(detail || issue.project) && <span className="lr-property-value">{summary}</span>}
          </>
        ),
        options: [null, ...projects].map((project) => ({
          label: project ?? "No project",
          icon: <ProjectIcon project={project} />,
          checked: issue.project === project,
          change: { project },
        })),
      }
    }
  }
}

export function IssuePropertyButton({
  issue,
  field,
  onChange,
  presentation = "row",
}: {
  issue: Issue
  field: Field
  onChange: (patch: IssuePropertyPatch) => void
  presentation?: "row" | "detail"
}) {
  const [open, setOpen] = useState(false)
  const input = useRef<HTMLInputElement>(null)
  const description = useId()
  const { summary, content, options } = getProperty(issue, field, presentation === "detail")
  const label = `Change ${field} for ${issue.id}`
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger
        render={
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="lr-property-button"
            data-property={field}
            data-presentation={presentation}
            aria-label={label}
            aria-describedby={description}
            title={summary}
          />
        }
      >
        {content}
        <span className="sr-only" id={description}>
          {summary}
        </span>
      </PopoverTrigger>
      <PopoverContent flush align="start" className="lr-property-menu" initialFocus={input}>
        <PopoverTitle className="sr-only">{label}</PopoverTitle>
        <Command label={`Search ${field}`}>
          <CommandInput
            ref={input}
            aria-label={`Search ${field}`}
            placeholder={`Search ${field}…`}
          />
          <CommandList>
            <CommandEmpty>
              No matching{" "}
              {field === "priority"
                ? "priorities"
                : field === "status"
                  ? "statuses"
                  : field === "labels"
                    ? "labels"
                    : field + "s"}
              .
            </CommandEmpty>
            <CommandGroup>
              {options.map((option) => (
                <CommandItem
                  key={option.label}
                  value={option.label}
                  data-checked={option.checked}
                  aria-label={option.checked ? `${option.label}, selected` : option.label}
                  onSelect={() => {
                    if (!option.checked || field === "labels") onChange(option.change)
                    if (field !== "labels") setOpen(false)
                  }}
                >
                  {option.icon}
                  <span>{option.label}</span>
                </CommandItem>
              ))}
            </CommandGroup>
          </CommandList>
        </Command>
        {field === "labels" && (
          <div className="lr-property-menu-footer">
            <Button size="sm" type="button" variant="ghost" onClick={() => setOpen(false)}>
              Done
            </Button>
          </div>
        )}
      </PopoverContent>
    </Popover>
  )
}

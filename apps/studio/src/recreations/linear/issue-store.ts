import { useCallback, useEffect, useState } from "react"
import {
  assignees,
  issues as seed,
  labels,
  priorityOptions,
  projects,
  statuses,
  type Issue,
  type IssuePatch,
} from "./issues"

const STORAGE_KEY = "amenus.linear-issues.v1"
type Workspace = {
  issues: readonly Issue[]
  nextId: number
  activity: Record<string, string[]>
}
const initial: Workspace = {
  issues: seed,
  nextId: Math.max(...seed.map((issue) => Number(issue.id.slice(4)))) + 1,
  activity: {},
}

function hasValue<T extends string>(choices: readonly T[], value: unknown): value is T {
  return typeof value === "string" && choices.some((choice) => choice === value)
}

function isIssue(value: unknown): value is Issue {
  if (typeof value !== "object" || value === null) return false
  const row = value as Record<string, unknown>
  return (
    typeof row.id === "string" &&
    /^DES-\d+$/.test(row.id) &&
    typeof row.title === "string" &&
    typeof row.description === "string" &&
    typeof row.date === "string" &&
    hasValue(statuses, row.status) &&
    hasValue(priorityOptions, row.priority) &&
    (row.assignee === null || hasValue(assignees, row.assignee)) &&
    (row.project === null || hasValue(projects, row.project)) &&
    Array.isArray(row.labels) &&
    row.labels.every((label) => hasValue(labels, label))
  )
}

function loadWorkspace(): Workspace {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return initial
    const value = JSON.parse(raw) as Partial<Workspace> | null
    if (
      !value ||
      !Array.isArray(value.issues) ||
      !value.issues.every(isIssue) ||
      new Set(value.issues.map(({ id }) => id)).size !== value.issues.length ||
      typeof value.nextId !== "number" ||
      !Number.isSafeInteger(value.nextId) ||
      value.nextId <= Math.max(0, ...value.issues.map(({ id }) => Number(id.slice(4)))) ||
      !value.activity ||
      typeof value.activity !== "object" ||
      !Object.values(value.activity).every(
        (items) => Array.isArray(items) && items.every((item) => typeof item === "string"),
      )
    )
      return initial
    return { issues: value.issues, nextId: value.nextId, activity: value.activity }
  } catch {
    return initial
  }
}

type NewIssue = Omit<Issue, "id" | "date">

export function useIssueStore() {
  // Keep the initial SSR/client markup identical. Only persist after the saved
  // snapshot is loaded, so hydration cannot overwrite prior work.
  const [stored, setStored] = useState<Workspace | null>(null)
  const workspace = stored ?? initial

  useEffect(() => {
    let mounted = true
    queueMicrotask(() => {
      if (mounted) setStored((previous) => previous ?? loadWorkspace())
    })
    return () => {
      mounted = false
    }
  }, [])
  useEffect(() => {
    if (!stored) return
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(stored))
    } catch {
      // When storage is disabled the demo still works for the current session.
    }
  }, [stored])

  const create = useCallback(
    (input: NewIssue) => {
      const id = "DES-" + workspace.nextId
      setStored((prev) => {
        const current = prev ?? initial
        return {
          ...current,
          nextId: current.nextId + 1,
          issues: [{ ...input, id: "DES-" + current.nextId, date: "Today" }, ...current.issues],
        }
      })
      return id
    },
    [workspace.nextId],
  )

  const update = useCallback((id: string, patch: IssuePatch) => {
    setStored((prev) => {
      const current = prev ?? initial
      const existing = current.issues.find((issue) => issue.id === id)
      if (!existing) return current
      const changed = (Object.keys(patch) as (keyof IssuePatch)[]).filter(
        (key) => JSON.stringify(existing[key]) !== JSON.stringify(patch[key]),
      )
      if (!changed.length) return current
      const updateNote =
        changed.length === 1 && patch.status
          ? "changed the status to " + patch.status
          : "updated " + changed.join(", ")
      return {
        ...current,
        issues: current.issues.map((issue) => (issue.id === id ? { ...issue, ...patch } : issue)),
        activity: { ...current.activity, [id]: [...(current.activity[id] ?? []), updateNote] },
      }
    })
  }, [])

  const remove = useCallback((id: string) => {
    setStored((prev) => {
      const current = prev ?? initial
      const activity = { ...current.activity }
      delete activity[id]
      return { ...current, activity, issues: current.issues.filter((issue) => issue.id !== id) }
    })
  }, [])

  return {
    ready: stored !== null,
    issues: workspace.issues,
    activity: workspace.activity,
    create,
    update,
    remove,
  }
}

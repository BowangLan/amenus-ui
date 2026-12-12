import type { ReactNode } from "react"
import { StatusBadge } from "@amenus/ui/components/status-badge"

export type CategoryId =
  | "all"
  | "foundations"
  | "forms"
  | "feedback"
  | "layout"
  | "navigation"
  | "overlays"
  | "conversation"

export interface ShowcaseItem {
  id: string
  title: string
  category: Exclude<CategoryId, "all">
  status?: "published" | "in-progress"
  wide?: boolean
  render: () => ReactNode
}

export const CATEGORIES: { id: CategoryId; label: string }[] = [
  { id: "all", label: "All" },
  { id: "foundations", label: "Foundations" },
  { id: "forms", label: "Forms & inputs" },
  { id: "feedback", label: "Feedback & status" },
  { id: "layout", label: "Layout & data" },
  { id: "navigation", label: "Navigation" },
  { id: "overlays", label: "Overlays & menus" },
  { id: "conversation", label: "AI & conversation" },
]

export function ShowcaseCard({ item }: { item: ShowcaseItem }) {
  return (
    <article
      id={item.id}
      className={`flex flex-col rounded-xl border bg-card text-card-foreground ${
        item.wide ? "lg:col-span-2" : ""
      }`}
    >
      <div className="flex items-center justify-between gap-2 border-b px-4 py-3">
        <div className="flex items-baseline gap-2 min-w-0">
          <h3 className="truncate text-sm font-medium">{item.title}</h3>
          <code className="text-muted-foreground text-xs">{item.id}</code>
        </div>
        {item.status === "published" ? (
          <StatusBadge tone="success">Published</StatusBadge>
        ) : (
          <StatusBadge>In progress</StatusBadge>
        )}
      </div>
      <div className="flex flex-1 flex-col justify-center p-5">{item.render()}</div>
    </article>
  )
}

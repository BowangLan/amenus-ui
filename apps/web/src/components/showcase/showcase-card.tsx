import type { ReactNode } from "react"

export type CategoryId =
  | "all"
  | "foundations"
  | "forms"
  | "feedback"
  | "layout"
  | "navigation"
  | "overlays"
  | "conversation"

export interface ShowcaseVariant {
  label: string
  render: () => ReactNode
}

export interface ShowcaseItem {
  id: string
  title: string
  category: Exclude<CategoryId, "all">
  status?: "published" | "in-progress"
  variants?: ShowcaseVariant[]
  render?: () => ReactNode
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

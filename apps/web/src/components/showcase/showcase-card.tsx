import type { ReactNode } from "react"

export const PREVIEW_SURFACES = {
  dots: {
    label: "Dots",
    className:
      "bg-background [background-image:radial-gradient(color-mix(in_oklch,var(--border)_85%,transparent)_1px,transparent_1px)] [background-size:16px_16px]",
  },
  plain: { label: "Plain", className: "bg-background" },
  muted: { label: "Muted", className: "bg-muted/40" },
}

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

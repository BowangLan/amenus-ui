import { useMemo, useState } from "react"
import { Badge } from "@amenus/ui/components/badge"
import { Button } from "@amenus/ui/components/button"
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyTitle,
} from "@amenus/ui/components/empty"
import { Input } from "@amenus/ui/components/input"
import { StatusBadge } from "@amenus/ui/components/status-badge"

import { ALL_ITEMS, CATEGORIES, type CategoryId } from "./index"

type StatusFilter = "all" | "published" | "in-progress"

interface HomePageProps {
  dark: boolean
  onToggleTheme: () => void
  onSelectComponent: (id: string) => void
}

export function HomePage({ dark, onToggleTheme, onSelectComponent }: HomePageProps) {
  const [query, setQuery] = useState("")
  const [category, setCategory] = useState<CategoryId>("all")
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all")

  const publishedCount = useMemo(
    () => ALL_ITEMS.filter((item) => item.status === "published").length,
    [],
  )
  const inProgressCount = ALL_ITEMS.length - publishedCount

  const filteredItems = useMemo(() => {
    const q = query.trim().toLowerCase()
    return ALL_ITEMS.filter((item) => {
      const itemStatus = item.status ?? "in-progress"
      if (category !== "all" && item.category !== category) return false
      if (statusFilter !== "all" && itemStatus !== statusFilter) return false
      if (!q) return true
      return (
        item.id.toLowerCase().includes(q) ||
        item.title.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q)
      )
    })
  }, [query, category, statusFilter])

  const sections = useMemo(() => {
    const visibleCategories =
      category === "all"
        ? CATEGORIES.filter((c) => c.id !== "all")
        : CATEGORIES.filter((c) => c.id === category)

    return visibleCategories
      .map((cat) => ({
        ...cat,
        items: filteredItems.filter((item) => item.category === cat.id),
      }))
      .filter((section) => section.items.length > 0)
  }, [category, filteredItems])

  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="sticky top-0 z-30 border-b bg-background/85 backdrop-blur">
        <div className="mx-auto flex w-full max-w-5xl flex-col gap-4 px-6 py-4 sm:px-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <h1 className="text-xl font-semibold tracking-tight">Amenus UI</h1>
              <Badge variant="secondary">{ALL_ITEMS.length}</Badge>
            </div>
            <div className="flex items-center gap-2">
              <Input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search components..."
                aria-label="Search components"
                className="h-8 w-48 sm:w-64"
              />
              <Button variant="outline" size="sm" onClick={onToggleTheme}>
                {dark ? "Light" : "Dark"}
              </Button>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <nav aria-label="Component categories" className="flex flex-wrap gap-1">
              {CATEGORIES.map((cat) => {
                const count =
                  cat.id === "all"
                    ? ALL_ITEMS.length
                    : ALL_ITEMS.filter((i) => i.category === cat.id).length
                const active = category === cat.id
                return (
                  <Button
                    key={cat.id}
                    size="xs"
                    variant={active ? "default" : "ghost"}
                    onClick={() => setCategory(cat.id)}
                  >
                    {cat.label}
                    <span className="opacity-65">{count}</span>
                  </Button>
                )
              })}
            </nav>

            <div className="flex items-center gap-1">
              <Button
                size="xs"
                variant={statusFilter === "all" ? "secondary" : "ghost"}
                onClick={() => setStatusFilter("all")}
              >
                All
              </Button>
              <Button
                size="xs"
                variant={statusFilter === "published" ? "secondary" : "ghost"}
                onClick={() => setStatusFilter("published")}
              >
                Published
                <span className="opacity-65">{publishedCount}</span>
              </Button>
              <Button
                size="xs"
                variant={statusFilter === "in-progress" ? "secondary" : "ghost"}
                onClick={() => setStatusFilter("in-progress")}
              >
                In progress
                <span className="opacity-65">{inProgressCount}</span>
              </Button>
            </div>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-5xl space-y-10 px-6 py-8 sm:px-8">
        {sections.length === 0 ? (
          <Empty className="border py-16">
            <EmptyHeader>
              <EmptyTitle>No matching components</EmptyTitle>
              <EmptyDescription>
                Try clearing your search query or switching filters.
              </EmptyDescription>
            </EmptyHeader>
            <EmptyContent>
              <Button
                size="sm"
                variant="outline"
                onClick={() => {
                  setQuery("")
                  setCategory("all")
                  setStatusFilter("all")
                }}
              >
                Reset filters
              </Button>
            </EmptyContent>
          </Empty>
        ) : (
          sections.map((section) => (
            <section key={section.id} aria-labelledby={`cat-${section.id}`}>
              <div className="mb-3 flex items-baseline justify-between">
                <h2 id={`cat-${section.id}`} className="text-sm font-semibold tracking-tight">
                  {section.label}
                </h2>
                <span className="text-muted-foreground text-xs tabular-nums">
                  {section.items.length}
                </span>
              </div>

              <ul className="divide-y overflow-hidden rounded-xl border bg-card text-card-foreground">
                {section.items.map((item) => {
                  const isPublished = item.status === "published"
                  const href = `/components/${item.id}`
                  return (
                    <li key={item.id}>
                      <a
                        href={href}
                        onClick={(e) => {
                          if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) {
                            return
                          }
                          e.preventDefault()
                          onSelectComponent(item.id)
                        }}
                        className="group flex items-center justify-between gap-4 px-4 py-3 transition-colors hover:bg-muted/50 focus-visible:bg-muted/50 focus-visible:outline-none"
                      >
                        <div className="flex min-w-0 items-baseline gap-3">
                          <span className="truncate text-sm font-medium group-hover:underline group-hover:underline-offset-4">
                            {item.title}
                          </span>
                          <code className="text-muted-foreground hidden text-xs sm:inline">
                            {item.id}
                          </code>
                        </div>

                        <div className="flex shrink-0 items-center gap-3">
                          {isPublished ? (
                            <StatusBadge tone="success">Published</StatusBadge>
                          ) : (
                            <StatusBadge>In progress</StatusBadge>
                          )}
                          <span
                            aria-hidden="true"
                            className="text-muted-foreground text-xs transition-transform group-hover:translate-x-0.5"
                          >
                            →
                          </span>
                        </div>
                      </a>
                    </li>
                  )
                })}
              </ul>
            </section>
          ))
        )}
      </main>
    </div>
  )
}

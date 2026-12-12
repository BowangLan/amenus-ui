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
import { Toaster } from "@amenus/ui/components/toast"
import { TooltipProvider } from "@amenus/ui/components/tooltip"

import { conversationItems } from "./components/showcase/conversation"
import { feedbackItems } from "./components/showcase/feedback"
import { foundationsItems } from "./components/showcase/foundations"
import { formsItems } from "./components/showcase/forms"
import { layoutItems } from "./components/showcase/layout-display"
import { navigationItems } from "./components/showcase/navigation"
import { overlaysItems } from "./components/showcase/overlays"
import { CATEGORIES, ShowcaseCard, type CategoryId } from "./components/showcase/showcase-card"

const ALL_ITEMS = [
  ...foundationsItems,
  ...formsItems,
  ...feedbackItems,
  ...layoutItems,
  ...navigationItems,
  ...overlaysItems,
  ...conversationItems,
]

export function App() {
  const [query, setQuery] = useState("")
  const [category, setCategory] = useState<CategoryId>("all")
  const [dark, setDark] = useState(() => document.documentElement.classList.contains("dark"))

  const toggleTheme = () => {
    setDark((prev) => {
      const next = !prev
      document.documentElement.classList.toggle("dark", next)
      return next
    })
  }

  const filteredItems = useMemo(() => {
    const q = query.trim().toLowerCase()
    return ALL_ITEMS.filter((item) => {
      if (category !== "all" && item.category !== category) return false
      if (!q) return true
      return (
        item.id.toLowerCase().includes(q) ||
        item.title.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q)
      )
    })
  }, [query, category])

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
    <TooltipProvider>
      <Toaster>
        <div className="min-h-screen bg-background text-foreground">
          <header className="sticky top-0 z-30 border-b bg-background/85 backdrop-blur">
            <div className="mx-auto flex w-full max-w-6xl flex-col gap-4 px-6 py-4 sm:px-8">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <h1 className="text-xl font-semibold tracking-tight">Amenus UI</h1>
                  <Badge variant="secondary">{ALL_ITEMS.length} components</Badge>
                </div>
                <div className="flex items-center gap-2">
                  <Input
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Filter components..."
                    aria-label="Filter components"
                    className="h-8 w-48 sm:w-64"
                  />
                  <Button variant="outline" size="sm" onClick={toggleTheme}>
                    {dark ? "Light" : "Dark"}
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    nativeButton={false}
                    render={<a href="/r/registry.json" aria-label="Registry catalog" />}
                  >
                    Registry
                  </Button>
                </div>
              </div>

              <nav aria-label="Component categories" className="flex flex-wrap gap-1.5">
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
            </div>
          </header>

          <main className="mx-auto w-full max-w-6xl space-y-12 px-6 py-10 sm:px-8">
            {sections.length === 0 ? (
              <Empty className="border py-16">
                <EmptyHeader>
                  <EmptyTitle>No matching components</EmptyTitle>
                  <EmptyDescription>
                    No components matched &ldquo;{query}&rdquo;. Try clearing your search filter.
                  </EmptyDescription>
                </EmptyHeader>
                <EmptyContent>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => {
                      setQuery("")
                      setCategory("all")
                    }}
                  >
                    Show all components
                  </Button>
                </EmptyContent>
              </Empty>
            ) : (
              sections.map((section) => (
                <section key={section.id} aria-labelledby={`section-${section.id}`}>
                  <div className="mb-4 flex items-baseline justify-between border-b pb-2">
                    <h2
                      id={`section-${section.id}`}
                      className="text-lg font-semibold tracking-tight"
                    >
                      {section.label}
                    </h2>
                    <span className="text-muted-foreground text-xs">
                      {section.items.length} {section.items.length === 1 ? "item" : "items"}
                    </span>
                  </div>
                  <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
                    {section.items.map((item) => (
                      <ShowcaseCard key={item.id} item={item} />
                    ))}
                  </div>
                </section>
              ))
            )}
          </main>
        </div>
      </Toaster>
    </TooltipProvider>
  )
}

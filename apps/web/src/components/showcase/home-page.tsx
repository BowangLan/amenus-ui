import { useMemo, useState } from "react"
import {
  Bell,
  Boxes,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  CircleDashed,
  Compass,
  Component,
  Layers,
  LayoutList,
  MessagesSquare,
  Network,
  Moon,
  PanelsTopLeft,
  Search,
  SquarePen,
  Sun,
} from "lucide-react"
import { InputGroup, InputGroupAddon, InputGroupInput } from "@amenus/ui/components/input-group"
import { Item } from "@amenus/ui/components/item"
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarTrigger,
  useSidebar,
} from "@amenus/ui/components/sidebar"
import { Button } from "@amenus/ui/components/button"
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyTitle,
} from "@amenus/ui/components/empty"
import { toolbarVariants } from "@amenus/ui/lib/foundation"

import { SystemPicker } from "./system-picker"
import { ALL_ITEMS, CATEGORIES, type CategoryId } from "./index"

type StatusFilter = "all" | "published" | "in-progress"

const categoryIcons = {
  all: Boxes,
  foundations: Component,
  forms: SquarePen,
  feedback: Bell,
  layout: LayoutList,
  navigation: Compass,
  overlays: PanelsTopLeft,
  conversation: MessagesSquare,
}

function CatalogSidebar({
  category,
  onSelect,
}: {
  category: CategoryId
  onSelect: (id: CategoryId) => void
}) {
  const { setOpenMobile } = useSidebar()
  return (
    <Sidebar variant="inset">
      <SidebarHeader>
        <div className="flex h-(--ui-control) items-center gap-1.5 px-[5px] font-semibold tracking-[-0.1px]">
          <span className="grid size-5 place-items-center rounded-md bg-primary text-primary-foreground">
            <Layers size={14} />
          </span>
          Amenus UI
        </div>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Categories</SidebarGroupLabel>
          <nav aria-label="Component categories">
            <SidebarMenu>
              {CATEGORIES.map(({ id, label }) => {
                const Icon = categoryIcons[id]
                const count =
                  id === "all"
                    ? ALL_ITEMS.length
                    : ALL_ITEMS.filter((item) => item.category === id).length
                return (
                  <SidebarMenuItem key={id}>
                    <SidebarMenuButton
                      isActive={category === id}
                      aria-pressed={category === id}
                      onClick={() => {
                        onSelect(id)
                        setOpenMobile(false)
                      }}
                    >
                      <Icon />
                      <span>{label}</span>
                    </SidebarMenuButton>
                    <SidebarMenuBadge className="text-muted-foreground">{count}</SidebarMenuBadge>
                  </SidebarMenuItem>
                )
              })}
            </SidebarMenu>
          </nav>
        </SidebarGroup>
      </SidebarContent>
    </Sidebar>
  )
}

interface HomePageProps {
  onMap: () => void
  dark: boolean
  onToggleTheme: () => void
  onSelectComponent: (id: string) => void
}

export function HomePage({ onMap, dark, onToggleTheme, onSelectComponent }: HomePageProps) {
  const [collapsed, setCollapsed] = useState<Set<CategoryId>>(new Set())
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

  const filters: { id: StatusFilter; label: string; count: number }[] = [
    { id: "all", label: "All", count: ALL_ITEMS.length },
    { id: "published", label: "Published", count: publishedCount },
    { id: "in-progress", label: "In progress", count: inProgressCount },
  ]

  return (
    <SidebarProvider className="h-svh">
      <CatalogSidebar category={category} onSelect={setCategory} />
      <SidebarInset className="min-w-0 overflow-hidden">
        <header className="shrink-0">
          <div
            className={toolbarVariants({
              className:
                "ui-content-divider min-h-(--ui-toolbar-height) flex-wrap gap-2 px-2 py-2 sm:py-1.5",
            })}
          >
            <SidebarTrigger />
            <h1 className="mr-auto truncate font-medium text-sm">Components</h1>
            <InputGroup className="order-last w-full sm:order-none sm:w-44 lg:w-56">
              <InputGroupInput
                type="search"
                className="leading-normal"
                value={query}
                onChange={(event) => {
                  setQuery(event.target.value)
                  setCollapsed(new Set())
                }}
                placeholder="Search"
                aria-label="Search components"
              />
              <InputGroupAddon>
                <Search />
              </InputGroupAddon>
            </InputGroup>
            <Button variant="ghost" onClick={onMap} aria-label="System map" title="System map">
              <Network />
              <span className="hidden sm:inline">System map</span>
            </Button>
            <SystemPicker />
            <Button
              variant="ghost"
              iconOnly
              onClick={onToggleTheme}
              aria-label={dark ? "Switch to light mode" : "Switch to dark mode"}
            >
              {dark ? <Sun /> : <Moon />}
            </Button>
          </div>
          <fieldset
            className={toolbarVariants({
              className: "min-w-0 h-(--ui-toolbar-height) gap-2 overflow-x-auto px-2",
            })}
            aria-label="Component status"
          >
            {filters.map(({ id, label, count }) => (
              <Button
                key={id}
                variant={statusFilter === id ? "secondary" : "ghost"}
                aria-pressed={statusFilter === id}
                onClick={() => setStatusFilter(id)}
              >
                {label}
                <span className="text-muted-foreground tabular-nums">{count}</span>
              </Button>
            ))}
          </fieldset>
        </header>
        <div className="min-h-0 flex-1 space-y-0.5 overflow-y-auto px-2 pb-4">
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
                <h2 id={`cat-${section.id}`}>
                  <button
                    className="flex h-(--ui-section-height) w-full items-center gap-2 rounded-lg bg-muted px-2 text-left font-medium hover:bg-control-hover focus-visible:outline-1 focus-visible:outline-ring"
                    aria-expanded={!collapsed.has(section.id)}
                    onClick={() =>
                      setCollapsed((previous) => {
                        const next = new Set(previous)
                        if (next.has(section.id)) next.delete(section.id)
                        else next.add(section.id)
                        return next
                      })
                    }
                  >
                    {collapsed.has(section.id) ? (
                      <ChevronRight className="size-4 text-icon" />
                    ) : (
                      <ChevronDown className="size-4 text-icon" />
                    )}
                    {section.label}
                    <span className="font-normal text-muted-foreground tabular-nums">
                      {section.items.length}
                    </span>
                  </button>
                </h2>
                <ul hidden={collapsed.has(section.id)} className="py-0.5">
                  {section.items.map((item) => {
                    const published = item.status === "published"
                    return (
                      <li key={item.id}>
                        <Item
                          render={<a aria-label={item.title} href={`/components/${item.id}`} />}
                          onClick={(e) => {
                            if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0)
                              return
                            e.preventDefault()
                            onSelectComponent(item.id)
                          }}
                          className="flex-nowrap"
                        >
                          {published ? (
                            <CheckCircle2 className="size-3.5 shrink-0 text-chart-3" />
                          ) : (
                            <CircleDashed className="size-3.5 shrink-0 text-chart-4" />
                          )}
                          <span className="truncate font-medium">{item.title}</span>
                          <span className="hidden truncate tracking-[-0.02em] text-muted-foreground sm:inline">
                            {item.id}
                          </span>
                          <span className="ml-auto shrink-0 text-xs text-muted-foreground">
                            {published ? "Published" : "In progress"}
                          </span>
                          <ChevronRight className="size-3.5 shrink-0 text-icon" />
                        </Item>
                      </li>
                    )
                  })}
                </ul>
              </section>
            ))
          )}
        </div>
      </SidebarInset>
    </SidebarProvider>
  )
}

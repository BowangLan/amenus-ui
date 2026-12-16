import { useRef, useState, type MouseEventHandler } from "react"
import {
  CircleCheck as CheckCircle2,
  ChevronDown,
  CircleDashed,
  Layers,
  Moon,
  Network,
  Workflow,
  Search,
  Sun,
} from "@amenus/ui/lib/icons"
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@amenus/ui/components/breadcrumb"
import { InputGroup, InputGroupAddon, InputGroupInput } from "@amenus/ui/components/input-group"
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarTrigger,
  useSidebar,
} from "@amenus/ui/components/sidebar"
import { Button, buttonVariants } from "@amenus/ui/components/button"
import { toolbarVariants } from "@amenus/ui/lib/foundation"
import { SystemPicker } from "./system-picker"
import {
  ALL_ITEMS,
  CATEGORIES,
  getCategoryLabel,
  type CategoryId,
  type ShowcaseItem,
} from "./index"
import { ComponentDetailPage } from "./component-detail-page"
import { BlockGallery, BlockDetail } from "./block-gallery"
import type { Block } from "./blocks"

const filters = [
  { id: "all", label: "All", Icon: null },
  { id: "published", label: "Published", Icon: CheckCircle2 },
  { id: "in-progress", label: "In progress", Icon: CircleDashed },
] as const

function revealCurrentLink(link: HTMLAnchorElement | null) {
  link?.scrollIntoView({ block: "nearest" })
}

function CatalogSidebar({
  currentId,
  onLink,
}: {
  currentId?: string
  onLink: MouseEventHandler<HTMLAnchorElement>
}) {
  const { setOpenMobile } = useSidebar()
  const followLink: MouseEventHandler<HTMLAnchorElement> = (event) => {
    onLink(event)
    if (event.defaultPrevented) setOpenMobile(false)
  }
  const [query, setQuery] = useState("")
  const [status, setStatus] = useState<(typeof filters)[number]["id"]>("all")
  const [collapsed, setCollapsed] = useState<Set<CategoryId>>(new Set())
  const term = query.trim().toLowerCase()
  const sections = CATEGORIES.map((category) => ({
    ...category,
    items: ALL_ITEMS.filter(
      (item) =>
        item.category === category.id &&
        (status === "all" || (item.status ?? "in-progress") === status) &&
        [item.title, item.id, item.category, category.label].some((value) =>
          value.toLowerCase().includes(term),
        ),
    ),
  })).filter((section) => section.items.length)
  return (
    <Sidebar variant="inset">
      <SidebarHeader>
        <a
          href="/"
          onClick={followLink}
          className="flex h-(--ui-control) items-center gap-1.5 px-[5px] font-semibold tracking-[-0.1px]"
        >
          <span className="grid size-5 place-items-center rounded-md bg-primary text-primary-foreground">
            <Layers size={14} />
          </span>
          Amenus UI
        </a>
        <InputGroup>
          <InputGroupInput
            type="search"
            aria-label="Search components"
            placeholder="Search components"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value)
              setCollapsed(new Set())
            }}
          />
          <InputGroupAddon>
            <Search />
          </InputGroupAddon>
        </InputGroup>
        <fieldset aria-label="Component status" className="flex gap-1">
          {filters.map(({ id, label, Icon }) => (
            <Button
              className="flex-1 gap-1.5"
              key={id}
              variant={status === id ? "secondary" : "ghost"}
              aria-label={label}
              title={label}
              aria-pressed={status === id}
              onClick={() => {
                setStatus(id)
                setCollapsed(new Set())
              }}
            >
              {Icon ? <Icon /> : <span>{label}</span>}
              {
                ALL_ITEMS.filter((item) => id === "all" || (item.status ?? "in-progress") === id)
                  .length
              }
            </Button>
          ))}
        </fieldset>
      </SidebarHeader>
      <SidebarContent>
        <nav aria-label="Components">
          {sections.map(({ id, label, items }) => {
            const closed = collapsed.has(id)
            return (
              <SidebarGroup key={id}>
                <SidebarGroupLabel
                  render={<button aria-label={label} />}
                  className="justify-between hover:text-foreground"
                  aria-expanded={!closed}
                  onClick={() =>
                    setCollapsed((prev) => {
                      const next = new Set(prev)
                      if (closed) next.delete(id)
                      else next.add(id)
                      return next
                    })
                  }
                >
                  {label}
                  <ChevronDown className={closed ? "-rotate-90" : ""} />
                </SidebarGroupLabel>
                {!closed && (
                  <SidebarMenu>
                    {items.map((item) => {
                      const current = item.id === currentId
                      const published = item.status === "published"
                      const Icon = published ? CheckCircle2 : CircleDashed
                      return (
                        <SidebarMenuItem key={item.id}>
                          <SidebarMenuButton
                            isActive={current}
                            render={
                              <a
                                ref={current ? revealCurrentLink : undefined}
                                aria-current={current ? "page" : undefined}
                                href={"/components/" + item.id}
                                aria-label={item.title}
                                title={
                                  item.title + " · " + (published ? "Published" : "In progress")
                                }
                                onClick={followLink}
                              />
                            }
                          >
                            <Icon className={published ? "text-chart-3!" : ""} />
                            <span>{item.title}</span>
                          </SidebarMenuButton>
                        </SidebarMenuItem>
                      )
                    })}
                  </SidebarMenu>
                )}
              </SidebarGroup>
            )
          })}
          {!sections.length && (
            <div className="grid justify-items-center gap-2 p-4 text-muted-foreground">
              No matching components
              <Button
                variant="outline"
                onClick={() => {
                  setQuery("")
                  setStatus("all")
                }}
              >
                Reset filters
              </Button>
            </div>
          )}
        </nav>
      </SidebarContent>
    </Sidebar>
  )
}

function CatalogBreadcrumb({
  item,
  block,
  onLink,
}: {
  item?: ShowcaseItem
  block?: Block
  onLink: MouseEventHandler<HTMLAnchorElement>
}) {
  const detail = item ?? block
  return (
    <Breadcrumb
      className={
        detail
          ? "me-auto min-w-0 @max-3xl:order-last @max-3xl:w-full @max-3xl:px-2"
          : "me-auto min-w-0"
      }
    >
      <BreadcrumbList className="flex-nowrap">
        {detail && (
          <>
            <BreadcrumbItem className="shrink-0">
              <BreadcrumbLink
                href="/"
                onClick={onLink}
                aria-label="Back to blocks"
                title="Back to blocks"
                className="inline-flex min-h-(--ui-control) items-center gap-1.5"
              >
                <Layers size={15} />
                {!item && "Blocks"}
              </BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
          </>
        )}
        {item && (
          <>
            <BreadcrumbItem>Components</BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem className="hidden shrink-0 @lg:inline-flex">
              {getCategoryLabel(item.category)}
            </BreadcrumbItem>
            <BreadcrumbSeparator className="hidden @lg:block" />
          </>
        )}
        <BreadcrumbItem className="min-w-0">
          <h1 className="min-w-0 truncate">
            <BreadcrumbPage className="font-semibold">{detail?.title ?? "Blocks"}</BreadcrumbPage>
          </h1>
        </BreadcrumbItem>
      </BreadcrumbList>
    </Breadcrumb>
  )
}

interface CatalogPageProps {
  item?: ShowcaseItem
  block?: Block
  onMap: () => void
  dark: boolean
  onToggleTheme: () => void
  navigate: (path: string) => void
}

export function CatalogPage({
  item,
  block,
  onMap,
  dark,
  onToggleTheme,
  navigate,
}: CatalogPageProps) {
  const detail = item ?? block
  const [query, setQuery] = useState("")
  const returnLink = useRef<string | null>(null)
  const onLink: MouseEventHandler<HTMLAnchorElement> = (event) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0)
      return
    event.preventDefault()
    if (event.currentTarget.pathname.startsWith("/blocks/"))
      returnLink.current = event.currentTarget.pathname
    navigate(event.currentTarget.pathname)
  }
  return (
    <SidebarProvider className="h-svh">
      <CatalogSidebar currentId={item?.id} onLink={onLink} />
      <SidebarInset className="min-w-0 overflow-hidden">
        <header className="@container shrink-0">
          <div
            className={toolbarVariants({
              className:
                "ui-content-divider min-h-(--ui-toolbar-height) flex-wrap gap-2 px-2 py-2 sm:py-1.5",
            })}
          >
            <SidebarTrigger className={detail ? "@max-3xl:me-auto" : undefined} />
            <CatalogBreadcrumb item={item} block={block} onLink={onLink} />
            {!detail && (
              <InputGroup className="order-last w-full sm:order-none sm:w-44 lg:w-56">
                <InputGroupInput
                  type="search"
                  className="leading-normal"
                  placeholder="Search blocks"
                  aria-label="Search blocks"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                />
                <InputGroupAddon>
                  <Search />
                </InputGroupAddon>
              </InputGroup>
            )}
            <a
              href={"/impact?scheme=" + (dark ? "dark" : "light")}
              className={buttonVariants({ variant: "ghost" })}
              aria-label="Impact"
              title="Impact"
            >
              <Workflow />
              <span className="hidden lg:inline">Impact</span>
            </a>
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
        </header>
        <div
          key={item ? `component-${item.id}` : (block?.id ?? "gallery")}
          className="@container min-h-0 flex-1 overflow-y-auto"
        >
          {item ? (
            <ComponentDetailPage
              item={item}
              onSelectComponent={(id) => navigate(`/components/${id}`)}
            />
          ) : block ? (
            <BlockDetail onLink={onLink} block={block} />
          ) : (
            <BlockGallery
              returnLink={returnLink}
              onLink={onLink}
              query={query}
              onClear={() => setQuery("")}
            />
          )}
        </div>
      </SidebarInset>
    </SidebarProvider>
  )
}

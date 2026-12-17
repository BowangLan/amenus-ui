import { useRef, useState, type MouseEventHandler } from "react"
import {
  CircleCheck as CheckCircle2,
  ChevronDown,
  CircleDashed,
  FileText,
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
import {
  foundationGroups,
  foundationPageMeta,
  type FoundationGroupId,
  type FoundationPageMeta,
} from "@amenus/foundation-docs/meta"
import { preloadable } from "../../lib/preloadable"
import { SystemPicker } from "./system-picker"
import {
  CATALOG_ITEMS,
  CATEGORIES,
  getCatalogItemById,
  type CatalogItemMeta,
  type CategoryId,
} from "./catalog-meta"
import type { BlockMetaItem } from "./block-meta"
import { preloadBlockDetailAssets } from "./block-loaders"
import { loadCategoryBundle } from "./category-loaders"
import { loadGuidePage } from "./guide-loaders"

export const blockGalleryRoute = preloadable(
  () => import("./block-gallery"),
  <p className="p-4 text-sm text-muted-foreground">Loading blocks…</p>,
)
export const componentDetailRoute = preloadable(
  () => import("./component-detail-route"),
  <p className="p-4 text-sm text-muted-foreground">Loading component…</p>,
)
export const blockDetailRoute = preloadable(
  () => import("./block-detail"),
  <p className="p-4 text-sm text-muted-foreground">Loading block…</p>,
)
export const guideDetailRoute = preloadable(
  () => import("./guide-detail"),
  <p className="p-4 text-sm text-muted-foreground">Loading guide…</p>,
)

export async function preloadCatalogRoute(pathname: string): Promise<void> {
  if (pathname === "/" || pathname === "/index.html") {
    await blockGalleryRoute.preload()
    return
  }
  const compMatch = /^\/components\/([^/]+)\/?$/.exec(pathname)
  if (compMatch?.[1]) {
    const id = decodeURIComponent(compMatch[1])
    const meta = getCatalogItemById(id)
    await Promise.all([
      componentDetailRoute.preload(),
      meta ? loadCategoryBundle(meta.category) : Promise.resolve(),
    ])
    return
  }
  const blockMatch = /^\/blocks\/([^/]+)\/?$/.exec(pathname)
  if (blockMatch?.[1]) {
    const id = decodeURIComponent(blockMatch[1])
    await Promise.all([blockDetailRoute.preload(), preloadBlockDetailAssets(id)])
    return
  }
  const guideMatch = /^\/foundation(?:\/([^/]+))?\/?$/.exec(pathname)
  if (guideMatch) {
    const guide = foundationPageMeta.find(
      ({ id }) => id === (guideMatch[1] ?? foundationPageMeta[0].id),
    )
    await Promise.all([
      guideDetailRoute.preload(),
      guide ? loadGuidePage(guide.id) : Promise.resolve(),
    ])
  }
}

export function prefetchCatalogPath(pathname: string): void {
  void preloadCatalogRoute(pathname).catch(() => {
    /* Prefetch is best-effort. */
  })
}

const filters = [
  { id: "all", label: "All", Icon: null },
  { id: "published", label: "Published", Icon: CheckCircle2 },
  { id: "in-progress", label: "In progress", Icon: CircleDashed },
] as const

function revealCurrentLink(link: HTMLAnchorElement | null) {
  link?.scrollIntoView({ block: "nearest" })
}

function guidePath(page: FoundationPageMeta) {
  return "/foundation/" + page.id
}

function CatalogSidebar({
  currentId,
  guide,
  onLink,
}: {
  currentId?: string
  guide?: FoundationPageMeta
  onLink: MouseEventHandler<HTMLAnchorElement>
}) {
  const { setOpenMobile } = useSidebar()
  const followLink: MouseEventHandler<HTMLAnchorElement> = (event) => {
    onLink(event)
    if (event.defaultPrevented) setOpenMobile(false)
  }
  const [query, setQuery] = useState("")
  const [status, setStatus] = useState<(typeof filters)[number]["id"]>("all")
  const [collapsed, setCollapsed] = useState<Set<CategoryId | FoundationGroupId>>(new Set())
  function toggleGroup(id: CategoryId | FoundationGroupId) {
    setCollapsed((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }
  const term = query.trim().toLowerCase()
  const guideSections = foundationGroups
    .map((group) => ({
      ...group,
      pages: foundationPageMeta.filter(
        (page) =>
          page.group === group.id &&
          ["foundation guides", group.label, page.title, page.id, page.summary, page.keywords].some(
            (value) => value.toLowerCase().includes(term),
          ),
      ),
    }))
    .filter((section) => section.pages.length > 0)
  const sections = CATEGORIES.map((category) => ({
    ...category,
    items: CATALOG_ITEMS.filter(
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
            aria-description="Also searches foundation guides."
            placeholder="Search guides & UI"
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
                CATALOG_ITEMS.filter(
                  (item) => id === "all" || (item.status ?? "in-progress") === id,
                ).length
              }
            </Button>
          ))}
        </fieldset>
      </SidebarHeader>
      <SidebarContent>
        {guideSections.length > 0 && (
          <nav aria-label="Foundation guides">
            {guideSections.map((group) => {
              const closed = collapsed.has(group.id)
              return (
                <SidebarGroup key={group.id}>
                  <SidebarGroupLabel
                    render={<button />}
                    className="justify-between hover:text-foreground"
                    aria-expanded={!closed}
                    onClick={() => toggleGroup(group.id)}
                  >
                    {group.label}
                    <ChevronDown className={closed ? "-rotate-90" : ""} />
                  </SidebarGroupLabel>
                  {!closed && (
                    <SidebarMenu>
                      {group.pages.map((page) => (
                        <SidebarMenuItem key={page.id}>
                          <SidebarMenuButton
                            isActive={guide?.id === page.id}
                            render={
                              <a
                                ref={guide?.id === page.id ? revealCurrentLink : undefined}
                                aria-current={guide?.id === page.id ? "page" : undefined}
                                href={guidePath(page)}
                                onClick={followLink}
                                onPointerEnter={() => prefetchCatalogPath(guidePath(page))}
                                onFocus={() => prefetchCatalogPath(guidePath(page))}
                              />
                            }
                          >
                            <FileText />
                            <span>{page.title}</span>
                          </SidebarMenuButton>
                        </SidebarMenuItem>
                      ))}
                    </SidebarMenu>
                  )}
                </SidebarGroup>
              )
            })}
          </nav>
        )}
        <nav aria-label="Components">
          {sections.map(({ id, label, items }) => {
            const closed = collapsed.has(id)
            return (
              <SidebarGroup key={id}>
                <SidebarGroupLabel
                  render={<button aria-label={label} />}
                  className="justify-between hover:text-foreground"
                  aria-expanded={!closed}
                  onClick={() => toggleGroup(id)}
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
                                onPointerEnter={() => prefetchCatalogPath("/components/" + item.id)}
                                onFocus={() => prefetchCatalogPath("/components/" + item.id)}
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
          {!sections.length && !guideSections.length && (
            <div className="grid justify-items-center gap-2 p-4 text-muted-foreground">
              No matching components or guides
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
  guide,
  onLink,
}: {
  item?: CatalogItemMeta
  block?: BlockMetaItem
  guide?: FoundationPageMeta
  onLink: MouseEventHandler<HTMLAnchorElement>
}) {
  const detail = item ?? block ?? guide
  const Title = guide || item ? "div" : "h1"
  return (
    <Breadcrumb className="me-auto min-w-0 flex-1 @max-3xl:order-1 @max-3xl:basis-full @max-3xl:px-2">
      <BreadcrumbList className="min-h-(--ui-control) flex-nowrap">
        <BreadcrumbItem className="shrink-0">
          <BreadcrumbLink
            href="/"
            onClick={onLink}
            aria-label={detail ? "Back to blocks" : "Amenus UI home"}
            title="Amenus UI home"
            className="inline-flex min-h-(--ui-control) items-center"
          >
            <Layers size={15} />
          </BreadcrumbLink>
        </BreadcrumbItem>
        <BreadcrumbSeparator />
        {detail && (
          <>
            <BreadcrumbItem className="shrink-0">
              {guide ? (
                (foundationGroups.find((group) => group.id === guide.group)?.label ??
                "Foundation guides")
              ) : item ? (
                "Components"
              ) : (
                <BreadcrumbLink href="/" onClick={onLink}>
                  Blocks
                </BreadcrumbLink>
              )}
            </BreadcrumbItem>
            <BreadcrumbSeparator />
          </>
        )}
        <BreadcrumbItem className="min-w-0">
          <Title className="min-w-0 truncate">
            <BreadcrumbPage className="font-semibold">{detail?.title ?? "Blocks"}</BreadcrumbPage>
          </Title>
        </BreadcrumbItem>
      </BreadcrumbList>
    </Breadcrumb>
  )
}

interface CatalogPageProps {
  item?: CatalogItemMeta
  block?: BlockMetaItem
  guide?: FoundationPageMeta
  onMap: () => void
  onPrefetchMap?: () => void
  dark: boolean
  initialSystem?: string
  onToggleTheme: () => void
  navigate: (path: string) => void
}

export function CatalogPage({
  item,
  block,
  guide,
  onMap,
  onPrefetchMap,
  dark,
  initialSystem = "neutral",
  onToggleTheme,
  navigate,
}: CatalogPageProps) {
  const detail = item ?? block ?? guide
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
      <CatalogSidebar guide={guide} currentId={item?.id} onLink={onLink} />
      <SidebarInset className="min-w-0 overflow-hidden">
        <header className="@container shrink-0">
          <div
            className={toolbarVariants({
              className:
                "ui-content-divider min-h-(--ui-toolbar-height) flex-wrap gap-2 px-2 py-2 sm:py-1.5",
            })}
          >
            <SidebarTrigger className="@max-3xl:me-auto" />
            <CatalogBreadcrumb guide={guide} item={item} block={block} onLink={onLink} />
            {!detail && (
              <InputGroup className="order-last w-full @3xl:order-none @3xl:w-44 @5xl:w-56">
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
            <Button
              variant="ghost"
              onClick={onMap}
              onPointerEnter={onPrefetchMap}
              onFocus={onPrefetchMap}
              aria-label="System map"
              title="System map"
            >
              <Network />
              <span className="hidden sm:inline">System map</span>
            </Button>
            <SystemPicker initialSystem={initialSystem} />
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
          key={item ? `component-${item.id}` : (block?.id ?? guide?.id ?? "gallery")}
          className="@container min-h-0 flex-1 overflow-y-auto"
        >
          {guide ? (
            <guideDetailRoute.Component guideId={guide.id} onLink={onLink} />
          ) : item ? (
            <componentDetailRoute.Component
              componentId={item.id}
              onSelectComponent={(id) => navigate(`/components/${id}`)}
              onLink={onLink}
            />
          ) : block ? (
            <blockDetailRoute.Component onLink={onLink} block={block} />
          ) : (
            <blockGalleryRoute.Component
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

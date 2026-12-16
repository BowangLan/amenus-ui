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
  FoundationArticle,
  foundationGroups,
  foundationPages,
  type FoundationGroupId,
  type FoundationPage,
} from "@amenus/foundation-docs"
import { SystemPicker } from "./system-picker"
import { ALL_ITEMS, CATEGORIES, type CategoryId, type ShowcaseItem } from "./index"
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

function guidePath(page: FoundationPage) {
  return "/foundation/" + page.id
}

const guideResources: Record<
  FoundationPage["id"],
  { href: string; label: string; external?: boolean }
> = {
  "getting-started": { href: "/r/registry.json", label: "View registry", external: true },
  architecture: { href: "/system-map/button", label: "Inspect Button in System map" },
  styling: { href: "/impact/--ui-action-radius", label: "Trace action corners in Impact" },
  "color-and-intent": { href: "/components/badge", label: "Explore Badge" },
  "typography-and-spacing": {
    href: "/impact/--ui-space-section",
    label: "Trace section spacing in Impact",
  },
  "controls-and-geometry": { href: "/components/input", label: "Explore Input" },
  "surfaces-and-overlays": { href: "/components/dropdown-menu", label: "Explore Dropdown Menu" },
  authoring: { href: "/blocks/savings-goal", label: "Inspect Savings goal block" },
}

function GuideDetail({
  guide,
  onLink,
}: {
  guide: FoundationPage
  onLink: MouseEventHandler<HTMLAnchorElement>
}) {
  const resource = guideResources[guide.id]
  const index = foundationPages.indexOf(guide)
  const prev = index > 0 ? foundationPages[index - 1] : undefined
  const next = foundationPages[index + 1]
  return (
    <>
      <FoundationArticle page={guide} />
      <nav aria-label="Continue reading" className="mx-auto max-w-3xl px-5 pb-12 sm:px-8">
        <div className="flex flex-wrap items-center justify-between gap-3 border-t pt-4 text-sm">
          <div className="flex flex-wrap items-center gap-4">
            {prev && (
              <a className="font-medium hover:underline" href={guidePath(prev)} onClick={onLink}>
                ← {prev.title}
              </a>
            )}
            <a
              className="text-muted-foreground underline underline-offset-4 hover:text-foreground"
              href={resource.href}
              onClick={resource.external ? undefined : onLink}
            >
              {resource.label}
            </a>
          </div>
          <a
            className="font-medium hover:underline"
            href={next ? guidePath(next) : "/"}
            onClick={onLink}
          >
            {next ? "Next · " + next.title : "Explore blocks"} →
          </a>
        </div>
      </nav>
    </>
  )
}

function CatalogSidebar({
  currentId,
  guide,
  onLink,
}: {
  currentId?: string
  guide?: FoundationPage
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
      pages: foundationPages.filter(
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
                ALL_ITEMS.filter((item) => id === "all" || (item.status ?? "in-progress") === id)
                  .length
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
                            isActive={guide === page}
                            render={
                              <a
                                ref={guide === page ? revealCurrentLink : undefined}
                                aria-current={guide === page ? "page" : undefined}
                                href={guidePath(page)}
                                onClick={followLink}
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
  item?: ShowcaseItem
  block?: Block
  guide?: FoundationPage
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
  item?: ShowcaseItem
  block?: Block
  guide?: FoundationPage
  onMap: () => void
  dark: boolean
  onToggleTheme: () => void
  navigate: (path: string) => void
}

export function CatalogPage({
  item,
  block,
  guide,
  onMap,
  dark,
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
          key={item ? `component-${item.id}` : (block?.id ?? guide?.id ?? "gallery")}
          className="@container min-h-0 flex-1 overflow-y-auto"
        >
          {guide ? (
            <GuideDetail guide={guide} onLink={onLink} />
          ) : item ? (
            <ComponentDetailPage
              item={item}
              onSelectComponent={(id) => navigate(`/components/${id}`)}
              onLink={onLink}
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

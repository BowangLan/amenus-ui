import { useState, type KeyboardEvent, type MouseEvent } from "react"
import { PreviewCell, PreviewGrid, PreviewOptions } from "./preview-matrix"
import {
  CircleCheck as CheckCircle2,
  Archive,
  ChevronDown,
  Copy,
  FileText,
  Folder,
  Layers,
  CircleDashed,
  CircleDot,
  CircleEllipsis,
} from "@amenus/ui/lib/icons"
import { Avatar, AvatarFallback } from "@amenus/ui/components/avatar"
import { Badge } from "@amenus/ui/components/badge"
import { Checkbox } from "@amenus/ui/components/checkbox"
import { Item } from "@amenus/ui/components/item"
import {
  Breadcrumb,
  BreadcrumbEllipsis,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@amenus/ui/components/breadcrumb"
import {
  Menubar,
  MenubarContent,
  MenubarItem,
  MenubarMenu,
  MenubarCheckboxItem,
  MenubarGroup,
  MenubarLabel,
  MenubarRadioGroup,
  MenubarRadioItem,
  MenubarSub,
  MenubarSubContent,
  MenubarSubTrigger,
  MenubarSeparator,
  MenubarShortcut,
  MenubarTrigger,
} from "@amenus/ui/components/menubar"
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
} from "@amenus/ui/components/navigation-menu"
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@amenus/ui/components/pagination"
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarInset,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuAction,
  SidebarMenuSkeleton,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
  SidebarProvider,
  SidebarTrigger,
  useSidebar,
} from "@amenus/ui/components/sidebar"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@amenus/ui/components/tabs"

import type { ShowcaseItem } from "./showcase-card"

const issueViews = [
  {
    label: "Assigned",
    status: "In review",
    icon: CircleDot,
    color: "text-chart-4",
    id: "UI-124",
    title: "Improve keyboard navigation",
    tag: "Accessibility",
  },
  {
    label: "Created",
    status: "Backlog",
    icon: CircleDashed,
    color: "text-icon",
    id: "UI-129",
    title: "Add compact table rows",
    tag: "Design",
  },
  {
    label: "Subscribed",
    status: "In progress",
    icon: CircleEllipsis,
    color: "text-chart-2",
    id: "UI-106",
    title: "Update the color palette",
    tag: "Theme",
  },
  {
    label: "Activity",
    status: "Done",
    icon: CheckCircle2,
    color: "text-chart-3",
    id: "UI-112",
    title: "Document focus states",
    tag: "Docs",
  },
]

function IssueTabs() {
  return (
    <Tabs defaultValue="Assigned" className="min-w-0">
      <div className="overflow-x-auto py-1">
        <TabsList aria-label="Issue views">
          {issueViews.map(({ label }) => (
            <TabsTrigger key={label} value={label}>
              {label}
            </TabsTrigger>
          ))}
        </TabsList>
      </div>
      {issueViews.map(({ label, status, icon: Icon, color, id, title, tag }) => (
        <TabsContent key={label} value={label}>
          <div className="flex h-(--ui-section-height) items-center gap-2 rounded-lg bg-muted px-4 font-medium">
            <Icon size={14} className={color} />
            {status}
            <span className="font-normal text-muted-foreground">1</span>
          </div>
          <Item interactive className="mt-0.5 flex-nowrap">
            <Checkbox aria-label={`Select ${id}`} />
            <span className="shrink-0 tracking-[-0.02em] text-muted-foreground">{id}</span>
            <Icon size={14} className={`shrink-0 ${color}`} />
            <span className="mr-auto truncate font-medium">{title}</span>
            <Badge variant="outline" className="hidden sm:inline-flex">
              <span className="size-[9px] rounded-full bg-chart-2" />
              {tag}
            </Badge>
            <Avatar size="sm">
              <AvatarFallback>AM</AvatarFallback>
            </Avatar>
          </Item>
        </TabsContent>
      ))}
    </Tabs>
  )
}

const formats = ["Text", "Icon + text", "Icon"] as const
type Format = (typeof formats)[number]
const orientations = ["horizontal", "vertical"] as const
const alignments = ["start", "center", "end"] as const

function navLabel(format: Format, label: string, Icon: typeof Folder) {
  return (
    <>
      {format !== "Text" && <Icon size={15} />}
      <span className={format === "Icon" ? "sr-only" : undefined}>{label}</span>
    </>
  )
}

function BreadcrumbMatrix() {
  return (
    <PreviewGrid min="19rem">
      {formats.flatMap((format) =>
        ["Full", "Collapsed"].flatMap((path) =>
          ["Chevron", "Slash"].map((separator) => {
            const label = [format, path, separator].join(" · ")
            const divider = (
              <BreadcrumbSeparator>{separator === "Slash" ? "/" : null}</BreadcrumbSeparator>
            )
            return (
              <PreviewCell key={label} label={label}>
                <Breadcrumb aria-label={label}>
                  <BreadcrumbList>
                    <BreadcrumbItem>
                      <BreadcrumbLink href="#files" className="inline-flex items-center gap-1">
                        {navLabel(format, "Files", Folder)}
                      </BreadcrumbLink>
                    </BreadcrumbItem>
                    {divider}
                    <BreadcrumbItem>
                      {path === "Collapsed" ? (
                        <BreadcrumbEllipsis />
                      ) : (
                        <BreadcrumbLink href="#notes" className="inline-flex items-center gap-1">
                          {navLabel(format, "Notes", Layers)}
                        </BreadcrumbLink>
                      )}
                    </BreadcrumbItem>
                    {divider}
                    <BreadcrumbItem>
                      <BreadcrumbPage className="inline-flex items-center gap-1">
                        {navLabel(format, "Draft", FileText)}
                      </BreadcrumbPage>
                    </BreadcrumbItem>
                  </BreadcrumbList>
                </Breadcrumb>
              </PreviewCell>
            )
          }),
        ),
      )}
    </PreviewGrid>
  )
}

function MenubarMatrix() {
  return (
    <PreviewOptions
      label="Open toward"
      options={["bottom", "top", "left", "right", "inline-start", "inline-end"] as const}
    >
      {(side) => (
        <PreviewOptions label="Alignment" options={alignments}>
          {(align) => (
            <PreviewGrid>
              {orientations.flatMap((orientation) =>
                (["sm", "default"] as const).flatMap((size) =>
                  formats.map((format) => {
                    const label = [orientation, size, format].join(" · ")
                    return (
                      <PreviewCell key={label} label={label}>
                        <Menubar
                          aria-label={label}
                          orientation={orientation}
                          className={
                            orientation === "vertical" ? "flex-col items-start" : "flex-wrap"
                          }
                        >
                          {["File", "Edit", "Locked"].map((name, index) => (
                            <MenubarMenu key={name}>
                              <MenubarTrigger
                                size={size}
                                iconOnly={format === "Icon"}
                                disabled={index === 2}
                              >
                                {navLabel(
                                  format,
                                  name,
                                  index === 0 ? Folder : index === 1 ? FileText : Archive,
                                )}
                              </MenubarTrigger>
                              <MenubarContent side={side} align={align}>
                                {[false, true].map((inset) => (
                                  <MenubarGroup key={String(inset)}>
                                    <MenubarLabel inset={inset}>
                                      {inset ? "Inset" : "Standard"}
                                    </MenubarLabel>
                                    {(["default", "destructive"] as const).flatMap((variant) =>
                                      [false, true].map((disabled) => (
                                        <MenubarItem
                                          key={variant + disabled}
                                          inset={inset}
                                          variant={variant}
                                          disabled={disabled}
                                        >
                                          {variant === "default"
                                            ? navLabel(format, "Copy", Copy)
                                            : navLabel(format, "Archive", Archive)}
                                          {!disabled && variant === "default" && (
                                            <MenubarShortcut>⌘C</MenubarShortcut>
                                          )}
                                        </MenubarItem>
                                      )),
                                    )}
                                    <MenubarCheckboxItem inset={inset} defaultChecked>
                                      Show hints
                                    </MenubarCheckboxItem>
                                    <MenubarRadioGroup defaultValue="grid">
                                      <MenubarRadioItem inset={inset} value="grid">
                                        Grid
                                      </MenubarRadioItem>
                                      <MenubarRadioItem inset={inset} value="list">
                                        List
                                      </MenubarRadioItem>
                                    </MenubarRadioGroup>
                                    <MenubarSub>
                                      <MenubarSubTrigger inset={inset}>Export</MenubarSubTrigger>
                                      <MenubarSubContent>
                                        <MenubarItem>PDF</MenubarItem>
                                      </MenubarSubContent>
                                    </MenubarSub>
                                  </MenubarGroup>
                                ))}
                              </MenubarContent>
                            </MenubarMenu>
                          ))}
                        </Menubar>
                      </PreviewCell>
                    )
                  }),
                ),
              )}
            </PreviewGrid>
          )}
        </PreviewOptions>
      )}
    </PreviewOptions>
  )
}

function NavigationMatrix() {
  return (
    <PreviewOptions label="Content" options={formats}>
      {(format) => (
        <PreviewGrid min="22rem">
          {orientations.flatMap((orientation) =>
            alignments.map((align) => (
              <PreviewCell key={orientation + align} label={orientation + " · " + align}>
                <NavigationMenu
                  orientation={orientation}
                  align={align}
                  aria-label={orientation + " " + align}
                >
                  <NavigationMenuList
                    className={orientation === "vertical" ? "flex-col items-start" : "flex-wrap"}
                  >
                    <NavigationMenuItem>
                      <NavigationMenuTrigger>
                        {navLabel(format, "Files", Folder)}
                      </NavigationMenuTrigger>
                      <NavigationMenuContent>
                        <div className="grid w-44 gap-1 p-2">
                          <NavigationMenuLink href="#drafts">
                            {navLabel(format, "Drafts", FileText)}
                          </NavigationMenuLink>
                          <NavigationMenuLink href="#archive" active>
                            {navLabel(format, "Archive", Archive)}
                          </NavigationMenuLink>
                        </div>
                      </NavigationMenuContent>
                    </NavigationMenuItem>
                    <NavigationMenuItem>
                      <NavigationMenuLink href="#notes" active>
                        {navLabel(format, "Notes", FileText)}
                      </NavigationMenuLink>
                    </NavigationMenuItem>
                    <NavigationMenuItem>
                      <NavigationMenuLink href="#layers">
                        {navLabel(format, "Layers", Layers)}
                      </NavigationMenuLink>
                    </NavigationMenuItem>
                    <NavigationMenuItem>
                      <NavigationMenuTrigger disabled>
                        {navLabel(format, "Team", Archive)}
                      </NavigationMenuTrigger>
                    </NavigationMenuItem>
                  </NavigationMenuList>
                </NavigationMenu>
              </PreviewCell>
            )),
          )}
        </PreviewGrid>
      )}
    </PreviewOptions>
  )
}

const pageSizes = ["xs", "sm", "default", "lg", "icon-xs", "icon-sm", "icon", "icon-lg"] as const

function PageLinks({ size, format }: { size: (typeof pageSizes)[number]; format: Format }) {
  const [current, setCurrent] = useState(2)
  function link(page: number) {
    return {
      href: "#page-" + page,
      onClick: (event: MouseEvent<HTMLAnchorElement>) => {
        event.preventDefault()
        setCurrent(page)
      },
    }
  }
  return (
    <Pagination aria-label={size + " " + format}>
      <PaginationContent className="flex-wrap justify-center">
        <PaginationItem>
          <PaginationPrevious
            size={size}
            text={size.startsWith("icon") ? "" : "Previous"}
            {...(current > 1 ? link(current - 1) : { "aria-disabled": true })}
          />
        </PaginationItem>
        {[1, 2, 3].map((page) => (
          <PaginationItem key={page}>
            <PaginationLink
              size={size}
              isActive={page === current}
              {...link(page)}
              aria-label={"Page " + page}
            >
              {navLabel(
                format,
                String(page),
                page === 1 ? Folder : page === 2 ? FileText : Archive,
              )}
            </PaginationLink>
          </PaginationItem>
        ))}
        <PaginationItem>
          <PaginationNext
            size={size}
            text={size.startsWith("icon") ? "" : "Next"}
            {...(current < 3 ? link(current + 1) : { "aria-disabled": true })}
          />
        </PaginationItem>
      </PaginationContent>
    </Pagination>
  )
}

function PaginationMatrix() {
  return (
    <PreviewGrid min="26rem">
      {pageSizes.flatMap((size) =>
        formats
          .filter((format) => !size.startsWith("icon") || format !== "Icon + text")
          .map((format) => (
            <PreviewCell key={size + format} label={size + " · " + format}>
              <PageLinks size={size} format={format} />
            </PreviewCell>
          )),
      )}
    </PreviewGrid>
  )
}

// Tabs currently consumes orientation before rendering Base UI. Keep vertical
// examples operable with the up and down keys until the root forwards it.
function moveVerticalTab(event: KeyboardEvent<HTMLElement>) {
  if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return
  const tabs = Array.from(
    event.currentTarget.querySelectorAll<HTMLElement>(
      '[role="tab"]:not(:disabled):not([aria-disabled="true"])',
    ),
  )
  const index = tabs.findIndex((tab) => tab === document.activeElement)
  if (index < 0) return
  event.preventDefault()
  event.stopPropagation()
  const next = tabs[(index + (event.key === "ArrowDown" ? 1 : -1) + tabs.length) % tabs.length]
  next?.focus()
  next?.click()
}

function TabsMatrix() {
  return (
    <PreviewOptions label="Tab content" options={formats}>
      {(format) => (
        <PreviewGrid min="21rem">
          {orientations.flatMap((orientation) =>
            (["default", "line"] as const).flatMap((variant) =>
              [false, true].map((bordered) => {
                const label = [orientation, variant, bordered ? "Bordered" : "Plain"].join(" · ")
                return (
                  <PreviewCell key={label} label={label}>
                    <div className="overflow-x-auto p-1">
                      <Tabs
                        orientation={orientation}
                        defaultValue="Files"
                        className={orientation === "vertical" ? "flex-row!" : undefined}
                      >
                        <TabsList
                          variant={variant}
                          bordered={bordered}
                          aria-label={label}
                          aria-orientation={orientation}
                          className={orientation === "vertical" ? "w-fit flex-col" : undefined}
                          onKeyDownCapture={
                            orientation === "vertical" ? moveVerticalTab : undefined
                          }
                        >
                          <TabsTrigger value="Files">
                            {navLabel(format, "Files", Folder)}
                          </TabsTrigger>
                          <TabsTrigger value="Notes">
                            {navLabel(format, "Notes", FileText)}
                          </TabsTrigger>
                          <TabsTrigger value="Archive" disabled>
                            {navLabel(format, "Archive", Archive)}
                          </TabsTrigger>
                        </TabsList>
                        <TabsContent value="Files">12 files</TabsContent>
                        <TabsContent value="Notes">3 notes</TabsContent>
                      </Tabs>
                    </div>
                  </PreviewCell>
                )
              }),
            ),
          )}
        </PreviewGrid>
      )}
    </PreviewOptions>
  )
}

function SidebarRows({ format: requestedFormat }: { format: Format }) {
  const { state, isMobile } = useSidebar()
  const format = state === "collapsed" && !isMobile ? "Icon" : requestedFormat
  const [active, setActive] = useState("default-sm")
  const [expanded, setExpanded] = useState({ default: true, outline: true })
  return (
    <SidebarContent>
      {(["default", "outline"] as const).map((variant) => (
        <SidebarGroup key={variant}>
          <SidebarGroupLabel>{variant}</SidebarGroupLabel>
          <SidebarMenu>
            {(["sm", "default", "lg"] as const).flatMap((size) =>
              [false, true].map((disabled) => {
                const id = variant + "-" + size
                return (
                  <SidebarMenuItem key={id + disabled}>
                    <SidebarMenuButton
                      variant={variant}
                      size={size}
                      disabled={disabled}
                      tooltip={id}
                      isActive={active === id}
                      onClick={() => setActive(id)}
                    >
                      {navLabel(
                        format,
                        disabled ? size + " · Locked" : size,
                        disabled ? Archive : Folder,
                      )}
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                )
              }),
            )}
            <SidebarMenuItem>
              <SidebarMenuButton
                variant={variant}
                aria-expanded={expanded[variant]}
                onClick={() => setExpanded({ ...expanded, [variant]: !expanded[variant] })}
              >
                {navLabel(format, "Projects", Layers)}
              </SidebarMenuButton>
              <SidebarMenuAction
                showOnHover={variant === "outline"}
                aria-label="Toggle projects"
                onClick={() => setExpanded({ ...expanded, [variant]: !expanded[variant] })}
              >
                <ChevronDown />
              </SidebarMenuAction>
              {expanded[variant] &&
                [false, true].map((compact) => (
                  <SidebarMenuSub key={String(compact)} compact={compact}>
                    {(["sm", "md"] as const).map((size) => {
                      const name = (compact ? "Compact" : "Regular") + " · " + size
                      return (
                        <SidebarMenuSubItem key={size}>
                          <SidebarMenuSubButton
                            href="#projects"
                            size={size}
                            isActive={active === variant + name}
                            onClick={(event) => {
                              event.preventDefault()
                              setActive(variant + name)
                            }}
                          >
                            {navLabel(format, name, FileText)}
                          </SidebarMenuSubButton>
                        </SidebarMenuSubItem>
                      )
                    })}
                  </SidebarMenuSub>
                ))}
            </SidebarMenuItem>
            <SidebarMenuItem>
              <SidebarMenuSkeleton />
            </SidebarMenuItem>
            <SidebarMenuItem>
              <SidebarMenuSkeleton showIcon />
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarGroup>
      ))}
    </SidebarContent>
  )
}

function SidebarMatrix() {
  return (
    <PreviewOptions label="Surface" options={["sidebar", "floating", "inset"] as const}>
      {(variant) => (
        <PreviewOptions label="Side" options={["left", "right"] as const}>
          {(side) => (
            <PreviewOptions label="Collapse" options={["icon", "offcanvas", "none"] as const}>
              {(collapsible) => (
                <PreviewOptions label="Menu content" options={formats}>
                  {(format) => (
                    <div className="relative h-96 overflow-hidden rounded-lg border [transform:translateZ(0)]">
                      <SidebarProvider
                        key={collapsible}
                        className={
                          side === "left"
                            ? "h-full min-h-0 rtl:flex-row-reverse"
                            : "h-full min-h-0 flex-row-reverse rtl:flex-row"
                        }
                      >
                        <Sidebar
                          variant={variant}
                          side={side}
                          collapsible={collapsible}
                          className="h-full"
                        >
                          <SidebarRows format={format} />
                        </Sidebar>
                        <div className="min-w-0 flex-1 p-2">
                          {collapsible !== "none" && <SidebarTrigger />}
                        </div>
                      </SidebarProvider>
                    </div>
                  )}
                </PreviewOptions>
              )}
            </PreviewOptions>
          )}
        </PreviewOptions>
      )}
    </PreviewOptions>
  )
}

export const navigationItems: ShowcaseItem[] = [
  {
    id: "breadcrumb",
    combinations: () => <BreadcrumbMatrix />,
    title: "Breadcrumb",
    category: "navigation",
    variants: [
      {
        label: "Default",
        render: () => (
          <Breadcrumb>
            <BreadcrumbList>
              <BreadcrumbItem>
                <BreadcrumbLink href="#home">Home</BreadcrumbLink>
              </BreadcrumbItem>
              <BreadcrumbSeparator />
              <BreadcrumbItem>
                <BreadcrumbLink href="#components">Components</BreadcrumbLink>
              </BreadcrumbItem>
              <BreadcrumbSeparator />
              <BreadcrumbItem>
                <BreadcrumbPage>Breadcrumb</BreadcrumbPage>
              </BreadcrumbItem>
            </BreadcrumbList>
          </Breadcrumb>
        ),
      },
      {
        label: "With ellipsis",
        render: () => (
          <Breadcrumb>
            <BreadcrumbList>
              <BreadcrumbItem>
                <BreadcrumbLink href="#home">Home</BreadcrumbLink>
              </BreadcrumbItem>
              <BreadcrumbSeparator />
              <BreadcrumbItem>
                <BreadcrumbEllipsis />
              </BreadcrumbItem>
              <BreadcrumbSeparator />
              <BreadcrumbItem>
                <BreadcrumbPage>Details</BreadcrumbPage>
              </BreadcrumbItem>
            </BreadcrumbList>
          </Breadcrumb>
        ),
      },
    ],
  },
  {
    id: "menubar",
    combinations: () => <MenubarMatrix />,
    title: "Menubar",
    category: "navigation",
    render: () => (
      <Menubar>
        <MenubarMenu>
          <MenubarTrigger>File</MenubarTrigger>
          <MenubarContent>
            <MenubarItem>
              New Tab <MenubarShortcut>⌘T</MenubarShortcut>
            </MenubarItem>
            <MenubarSeparator />
            <MenubarItem>Export</MenubarItem>
          </MenubarContent>
        </MenubarMenu>
        <MenubarMenu>
          <MenubarTrigger>Edit</MenubarTrigger>
          <MenubarContent>
            <MenubarItem>Undo</MenubarItem>
            <MenubarItem>Redo</MenubarItem>
          </MenubarContent>
        </MenubarMenu>
      </Menubar>
    ),
  },
  {
    id: "navigation-menu",
    combinations: () => <NavigationMatrix />,
    title: "Navigation Menu",
    category: "navigation",
    render: () => (
      <NavigationMenu>
        <NavigationMenuList>
          <NavigationMenuItem>
            <NavigationMenuTrigger>Getting Started</NavigationMenuTrigger>
            <NavigationMenuContent>
              <div className="grid w-56 gap-1 p-2">
                <NavigationMenuLink href="#intro">
                  <div className="font-medium">Introduction</div>
                  <p className="text-muted-foreground text-xs">Explore the Base UI primitives.</p>
                </NavigationMenuLink>
                <NavigationMenuLink href="#tokens">
                  <div className="font-medium">Design Tokens</div>
                  <p className="text-muted-foreground text-xs">Colors, radius, and spacing.</p>
                </NavigationMenuLink>
              </div>
            </NavigationMenuContent>
          </NavigationMenuItem>
          <NavigationMenuItem>
            <NavigationMenuLink href="#components">Components</NavigationMenuLink>
          </NavigationMenuItem>
        </NavigationMenuList>
      </NavigationMenu>
    ),
  },
  {
    id: "pagination",
    combinations: () => <PaginationMatrix />,
    title: "Pagination",
    category: "navigation",
    render: () => (
      <Pagination>
        <PaginationContent>
          <PaginationItem>
            <PaginationPrevious href="#pagination" />
          </PaginationItem>
          <PaginationItem>
            <PaginationLink href="#pagination">1</PaginationLink>
          </PaginationItem>
          <PaginationItem>
            <PaginationLink href="#pagination" isActive>
              2
            </PaginationLink>
          </PaginationItem>
          <PaginationItem>
            <PaginationEllipsis />
          </PaginationItem>
          <PaginationItem>
            <PaginationNext href="#pagination" />
          </PaginationItem>
        </PaginationContent>
      </Pagination>
    ),
  },
  {
    id: "tabs",
    combinations: () => <TabsMatrix />,
    title: "Tabs",
    category: "navigation",
    variants: [
      { label: "Issue views", render: () => <IssueTabs /> },
      {
        label: "Default",
        render: () => (
          <Tabs defaultValue="account">
            <TabsList variant="default">
              <TabsTrigger value="account">Account</TabsTrigger>
              <TabsTrigger value="password">Password</TabsTrigger>
              <TabsTrigger value="billing">Billing</TabsTrigger>
            </TabsList>
            <TabsContent value="account" className="rounded-lg border p-3 text-sm">
              Account settings panel.
            </TabsContent>
            <TabsContent value="password" className="rounded-lg border p-3 text-sm">
              Password settings panel.
            </TabsContent>
            <TabsContent value="billing" className="rounded-lg border p-3 text-sm">
              Billing settings panel.
            </TabsContent>
          </Tabs>
        ),
      },
      {
        label: "Line",
        render: () => (
          <Tabs defaultValue="overview">
            <TabsList variant="line">
              <TabsTrigger value="overview">Overview</TabsTrigger>
              <TabsTrigger value="analytics">Analytics</TabsTrigger>
              <TabsTrigger value="reports">Reports</TabsTrigger>
            </TabsList>
            <TabsContent value="overview" className="rounded-lg border p-3 text-sm">
              Overview panel.
            </TabsContent>
            <TabsContent value="analytics" className="rounded-lg border p-3 text-sm">
              Analytics panel.
            </TabsContent>
            <TabsContent value="reports" className="rounded-lg border p-3 text-sm">
              Reports panel.
            </TabsContent>
          </Tabs>
        ),
      },
    ],
  },
  {
    id: "sidebar",
    combinations: () => <SidebarMatrix />,
    title: "Sidebar",
    category: "navigation",
    render: () => (
      <div className="relative h-60 overflow-hidden rounded-lg border [transform:translateZ(0)]">
        <SidebarProvider className="min-h-full">
          <Sidebar collapsible="none" className="h-60 shrink-0 border-r max-sm:w-36">
            <SidebarContent>
              <SidebarGroup>
                <SidebarGroupLabel>Workspace</SidebarGroupLabel>
                <SidebarGroupContent>
                  <SidebarMenu>
                    <SidebarMenuItem>
                      <SidebarMenuButton isActive>Overview</SidebarMenuButton>
                    </SidebarMenuItem>
                    <SidebarMenuItem>
                      <SidebarMenuButton>Components</SidebarMenuButton>
                    </SidebarMenuItem>
                    <SidebarMenuItem>
                      <SidebarMenuButton>Settings</SidebarMenuButton>
                    </SidebarMenuItem>
                  </SidebarMenu>
                </SidebarGroupContent>
              </SidebarGroup>
            </SidebarContent>
          </Sidebar>
          <SidebarInset className="p-4">
            <div className="ui-content-divider flex items-center gap-2 pb-2 text-xs font-medium">
              <SidebarTrigger />
              <span>Main Canvas</span>
            </div>
            <p className="text-muted-foreground mt-3 text-xs">
              SidebarProvider + SidebarInset layout.
            </p>
          </SidebarInset>
        </SidebarProvider>
      </div>
    ),
  },
]

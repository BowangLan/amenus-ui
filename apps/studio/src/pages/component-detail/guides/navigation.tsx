import { useState } from "react"
import { Folder, Layers, Settings } from "@amenus/ui/lib/icons"
import {
  Breadcrumb,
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
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@amenus/ui/components/pagination"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@amenus/ui/components/tabs"

import type { ComponentGuide } from "./types"

function PaginationExample() {
  const [page, setPage] = useState(2)
  const total = 4
  return (
    <Pagination className="mx-0 w-auto justify-start">
      <PaginationContent>
        <PaginationItem>
          <PaginationPrevious
            href="#prev"
            onClick={(e) => {
              e.preventDefault()
              setPage((p) => Math.max(1, p - 1))
            }}
          />
        </PaginationItem>
        {[1, 2, 3, 4].map((n) => (
          <PaginationItem key={n}>
            <PaginationLink
              href={`#page-${n}`}
              isActive={page === n}
              onClick={(e) => {
                e.preventDefault()
                setPage(n)
              }}
            >
              {n}
            </PaginationLink>
          </PaginationItem>
        ))}
        <PaginationItem>
          <PaginationNext
            href="#next"
            onClick={(e) => {
              e.preventDefault()
              setPage((p) => Math.min(total, p + 1))
            }}
          />
        </PaginationItem>
      </PaginationContent>
    </Pagination>
  )
}

export const navigationGuides: Record<string, ComponentGuide> = {
  breadcrumb: {
    summary:
      "Hierarchical location trail helping users understand and jump back through nested sections.",
    useCases: [
      {
        title: "Workspace resource path",
        description: "Link parent levels while marking the active leaf with BreadcrumbPage.",
        preview: () => (
          <Breadcrumb>
            <BreadcrumbList>
              <BreadcrumbItem>
                <BreadcrumbLink href="#workspace" onClick={(e) => e.preventDefault()}>
                  Workspace
                </BreadcrumbLink>
              </BreadcrumbItem>
              <BreadcrumbSeparator />
              <BreadcrumbItem>
                <BreadcrumbLink href="#projects" onClick={(e) => e.preventDefault()}>
                  Projects
                </BreadcrumbLink>
              </BreadcrumbItem>
              <BreadcrumbSeparator />
              <BreadcrumbItem>
                <BreadcrumbPage>Design tokens</BreadcrumbPage>
              </BreadcrumbItem>
            </BreadcrumbList>
          </Breadcrumb>
        ),
        code: `import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@amenus/ui/components/breadcrumb"

export function ResourceBreadcrumb() {
  return (
    <Breadcrumb>
      <BreadcrumbList>
        <BreadcrumbItem>
          <BreadcrumbLink href="/workspace">Workspace</BreadcrumbLink>
        </BreadcrumbItem>
        <BreadcrumbSeparator />
        <BreadcrumbItem>
          <BreadcrumbLink href="/workspace/projects">Projects</BreadcrumbLink>
        </BreadcrumbItem>
        <BreadcrumbSeparator />
        <BreadcrumbItem>
          <BreadcrumbPage>Design tokens</BreadcrumbPage>
        </BreadcrumbItem>
      </BreadcrumbList>
    </Breadcrumb>
  )
}`,
      },
    ],
  },
  menubar: {
    summary:
      "Desktop-style horizontal menu bar with keyboard-navigable dropdown menus, shortcuts, and shared action menu rows.",
    useCases: [
      {
        title: "Document editor menu bar",
        description: "Organize File and View commands into compact top-level menus.",
        preview: () => (
          <Menubar>
            <MenubarMenu>
              <MenubarTrigger>File</MenubarTrigger>
              <MenubarContent>
                <MenubarItem>
                  New file <MenubarShortcut>⌘N</MenubarShortcut>
                </MenubarItem>
                <MenubarItem>
                  Export PDF <MenubarShortcut>⌘E</MenubarShortcut>
                </MenubarItem>
                <MenubarSeparator />
                <MenubarItem>Close tab</MenubarItem>
              </MenubarContent>
            </MenubarMenu>
            <MenubarMenu>
              <MenubarTrigger>View</MenubarTrigger>
              <MenubarContent>
                <MenubarItem>Zoom in</MenubarItem>
                <MenubarItem>Reset zoom</MenubarItem>
              </MenubarContent>
            </MenubarMenu>
          </Menubar>
        ),
        code: `import {
  Menubar,
  MenubarContent,
  MenubarItem,
  MenubarMenu,
  MenubarSeparator,
  MenubarShortcut,
  MenubarTrigger,
} from "@amenus/ui/components/menubar"

export function EditorMenubar() {
  return (
    <Menubar>
      <MenubarMenu>
        <MenubarTrigger>File</MenubarTrigger>
        <MenubarContent>
          <MenubarItem>New file <MenubarShortcut>⌘N</MenubarShortcut></MenubarItem>
          <MenubarItem>Export PDF <MenubarShortcut>⌘E</MenubarShortcut></MenubarItem>
          <MenubarSeparator />
          <MenubarItem>Close tab</MenubarItem>
        </MenubarContent>
      </MenubarMenu>
    </Menubar>
  )
}`,
      },
    ],
  },
  "navigation-menu": {
    summary:
      "Top-level site navigation bar with equal-height triggers, links, and rich multi-link dropdown panels.",
    useCases: [
      {
        title: "Product header navigation",
        description: "Combine a rich dropdown group with direct top-level navigation links.",
        preview: () => (
          <NavigationMenu>
            <NavigationMenuList>
              <NavigationMenuItem>
                <NavigationMenuTrigger>Resources</NavigationMenuTrigger>
                <NavigationMenuContent>
                  <div className="grid w-64 gap-1 p-1">
                    <NavigationMenuLink href="#docs" onClick={(e) => e.preventDefault()}>
                      <div className="font-medium">Foundation guides</div>
                      <p className="text-xs text-muted-foreground">
                        See how Profile JSON becomes scoped styles for components.
                      </p>
                    </NavigationMenuLink>
                    <NavigationMenuLink href="#blocks" onClick={(e) => e.preventDefault()}>
                      <div className="font-medium">Blocks gallery</div>
                      <p className="text-xs text-muted-foreground">
                        Copy-ready multi-component patterns.
                      </p>
                    </NavigationMenuLink>
                  </div>
                </NavigationMenuContent>
              </NavigationMenuItem>
              <NavigationMenuItem>
                <NavigationMenuLink href="#changelog" onClick={(e) => e.preventDefault()}>
                  Changelog
                </NavigationMenuLink>
              </NavigationMenuItem>
            </NavigationMenuList>
          </NavigationMenu>
        ),
        code: `import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
} from "@amenus/ui/components/navigation-menu"

export function HeaderNav() {
  return (
    <NavigationMenu>
      <NavigationMenuList>
        <NavigationMenuItem>
          <NavigationMenuTrigger>Resources</NavigationMenuTrigger>
          <NavigationMenuContent>
            <NavigationMenuLink href="/foundation">Foundation guides</NavigationMenuLink>
            <NavigationMenuLink href="/blocks">Blocks gallery</NavigationMenuLink>
          </NavigationMenuContent>
        </NavigationMenuItem>
        <NavigationMenuItem>
          <NavigationMenuLink href="/changelog">Changelog</NavigationMenuLink>
        </NavigationMenuItem>
      </NavigationMenuList>
    </NavigationMenu>
  )
}`,
      },
    ],
  },
  pagination: {
    summary:
      "Page navigation controls with responsive previous/next buttons and active page indicators.",
    useCases: [
      {
        title: "Controlled table pagination",
        description: "Let users step through paginated datasets with active state feedback.",
        preview: () => <PaginationExample />,
        code: `import { useState } from "react"
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@amenus/ui/components/pagination"

export function TablePagination() {
  const [page, setPage] = useState(2)

  return (
    <Pagination>
      <PaginationContent>
        <PaginationItem>
          <PaginationPrevious href="#prev" onClick={(e) => { e.preventDefault(); setPage(Math.max(1, page - 1)) }} />
        </PaginationItem>
        {[1, 2, 3, 4].map((n) => (
          <PaginationItem key={n}>
            <PaginationLink href={\`#page-\${n}\`} isActive={page === n} onClick={(e) => { e.preventDefault(); setPage(n) }}>
              {n}
            </PaginationLink>
          </PaginationItem>
        ))}
        <PaginationItem>
          <PaginationNext href="#next" onClick={(e) => { e.preventDefault(); setPage(Math.min(4, page + 1)) }} />
        </PaginationItem>
      </PaginationContent>
    </Pagination>
  )
}`,
      },
    ],
  },
  tabs: {
    summary:
      "Segmented or underline tab strip for switching between related views inside the same screen context.",
    useCases: [
      {
        title: "Settings view switcher",
        description: "Keep related configuration panels accessible without leaving the page.",
        preview: () => (
          <Tabs defaultValue="general" className="w-full max-w-md">
            <TabsList>
              <TabsTrigger value="general">General</TabsTrigger>
              <TabsTrigger value="security">Security</TabsTrigger>
              <TabsTrigger value="billing">Billing</TabsTrigger>
            </TabsList>
            <TabsContent
              value="general"
              className="rounded-lg border p-3 text-sm text-muted-foreground"
            >
              Manage workspace name, default locale, and display preferences.
            </TabsContent>
            <TabsContent
              value="security"
              className="rounded-lg border p-3 text-sm text-muted-foreground"
            >
              Configure SAML SSO, two-factor requirements, and audit logs.
            </TabsContent>
            <TabsContent
              value="billing"
              className="rounded-lg border p-3 text-sm text-muted-foreground"
            >
              View current plan usage, payment methods, and downloadable invoices.
            </TabsContent>
          </Tabs>
        ),
        code: `import { Tabs, TabsContent, TabsList, TabsTrigger } from "@amenus/ui/components/tabs"

export function SettingsTabs() {
  return (
    <Tabs defaultValue="general">
      <TabsList>
        <TabsTrigger value="general">General</TabsTrigger>
        <TabsTrigger value="security">Security</TabsTrigger>
        <TabsTrigger value="billing">Billing</TabsTrigger>
      </TabsList>
      <TabsContent value="general">Manage workspace name and locale.</TabsContent>
      <TabsContent value="security">Configure SSO and audit logs.</TabsContent>
      <TabsContent value="billing">View plan usage and invoices.</TabsContent>
    </Tabs>
  )
}`,
      },
    ],
  },
  sidebar: {
    summary:
      "Collapsible application navigation rail with profile-scaled row heights, hover/active states, keyboard shortcut (⌘B), and mobile sheet behavior.",
    useCases: [
      {
        title: "Workspace navigation shell",
        description: "Pair SidebarProvider, Sidebar, and SidebarInset for a responsive app layout.",
        preview: () => (
          <div className="grid w-full max-w-sm gap-1 rounded-lg border bg-sidebar p-2 text-sidebar-foreground">
            <div className="px-2 py-1 text-xs font-medium text-muted-foreground">Workspace</div>
            {[
              { icon: Layers, label: "Overview", active: true },
              { icon: Folder, label: "Projects", active: false },
              { icon: Settings, label: "Settings", active: false },
            ].map(({ icon: Icon, label, active }) => (
              <div
                key={label}
                className={`flex h-(--ui-sidebar-row) items-center gap-2 rounded-md px-2 text-sm ${
                  active ? "bg-sidebar-accent font-medium text-sidebar-accent-foreground" : ""
                }`}
              >
                <Icon className="size-4 shrink-0" />
                <span>{label}</span>
              </div>
            ))}
          </div>
        ),
        code: `import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarInset,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
} from "@amenus/ui/components/sidebar"
import { Folder, Layers, Settings } from "@amenus/ui/lib/icons"

export function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <SidebarProvider>
      <Sidebar variant="inset">
        <SidebarContent>
          <SidebarGroup>
            <SidebarGroupLabel>Workspace</SidebarGroupLabel>
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton isActive><Layers /><span>Overview</span></SidebarMenuButton>
              </SidebarMenuItem>
              <SidebarMenuItem>
                <SidebarMenuButton><Folder /><span>Projects</span></SidebarMenuButton>
              </SidebarMenuItem>
              <SidebarMenuItem>
                <SidebarMenuButton><Settings /><span>Settings</span></SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarGroup>
        </SidebarContent>
      </Sidebar>
      <SidebarInset>{children}</SidebarInset>
    </SidebarProvider>
  )
}`,
      },
    ],
  },
}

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
  SidebarProvider,
  SidebarTrigger,
} from "@amenus/ui/components/sidebar"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@amenus/ui/components/tabs"

import type { ShowcaseItem } from "./showcase-card"

export const navigationItems: ShowcaseItem[] = [
  {
    id: "breadcrumb",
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
            <NavigationMenuLink href="#components" className="px-3 py-1.5 text-sm font-medium">
              Components
            </NavigationMenuLink>
          </NavigationMenuItem>
        </NavigationMenuList>
      </NavigationMenu>
    ),
  },
  {
    id: "pagination",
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
    title: "Tabs",
    category: "navigation",
    variants: [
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
    title: "Sidebar",
    category: "navigation",
    render: () => (
      <div className="relative h-60 overflow-hidden rounded-lg border [transform:translateZ(0)]">
        <SidebarProvider className="min-h-full">
          <Sidebar collapsible="none" className="w-44 border-r">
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
            <div className="flex items-center gap-2 border-b pb-2 text-xs font-medium">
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

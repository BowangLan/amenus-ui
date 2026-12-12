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
    render: () => (
      <Breadcrumb>
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbLink href="#status-badge">Amenus UI</BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbLink href="#button">Components</BreadcrumbLink>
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
    id: "menubar",
    title: "Menubar",
    category: "navigation",
    render: () => (
      <Menubar>
        <MenubarMenu>
          <MenubarTrigger>File</MenubarTrigger>
          <MenubarContent>
            <MenubarItem>
              New Component <MenubarShortcut>⌘N</MenubarShortcut>
            </MenubarItem>
            <MenubarSeparator />
            <MenubarItem>Export Registry</MenubarItem>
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
                <NavigationMenuLink href="#status-badge">
                  <div className="font-medium">Introduction</div>
                  <p className="text-muted-foreground text-xs">Explore the Base UI primitives.</p>
                </NavigationMenuLink>
                <NavigationMenuLink href="/r/registry.json">
                  <div className="font-medium">Registry JSON</div>
                  <p className="text-muted-foreground text-xs">Inspect published items.</p>
                </NavigationMenuLink>
              </div>
            </NavigationMenuContent>
          </NavigationMenuItem>
          <NavigationMenuItem>
            <NavigationMenuLink href="#button" className="px-3 py-1.5 text-sm font-medium">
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
    render: () => (
      <Tabs defaultValue="preview">
        <TabsList>
          <TabsTrigger value="preview">Preview</TabsTrigger>
          <TabsTrigger value="code">Usage</TabsTrigger>
        </TabsList>
        <TabsContent value="preview" className="rounded-lg border p-3 text-xs">
          Interactive Base UI tab panel content.
        </TabsContent>
        <TabsContent value="code" className="rounded-lg border p-3 font-mono text-xs">
          import &#123; Tabs &#125; from &quot;@amenus/ui/components/tabs&quot;
        </TabsContent>
      </Tabs>
    ),
  },
  {
    id: "sidebar",
    title: "Sidebar",
    category: "navigation",
    wide: true,
    render: () => (
      <div className="relative h-56 overflow-hidden rounded-lg border [transform:translateZ(0)]">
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
                      <SidebarMenuButton>Registry</SidebarMenuButton>
                    </SidebarMenuItem>
                  </SidebarMenu>
                </SidebarGroupContent>
              </SidebarGroup>
            </SidebarContent>
          </Sidebar>
          <SidebarInset className="p-4">
            <div className="flex items-center gap-2 border-b pb-2 text-xs font-medium">
              <SidebarTrigger />
              <span>Preview Panel</span>
            </div>
            <p className="text-muted-foreground mt-3 text-xs">
              Contained sidebar layout preview using SidebarProvider and SidebarInset.
            </p>
          </SidebarInset>
        </SidebarProvider>
      </div>
    ),
  },
]

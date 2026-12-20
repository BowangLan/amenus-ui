import { useState } from "react"
import {
  ChevronDown,
  ChevronRight,
  ChevronsUpDown,
  CircleDot,
  Folder,
  FolderKanban,
  Layers,
  Mail,
  Plus,
  Search,
  Settings,
} from "@amenus/ui/lib/icons"
import { Avatar, AvatarFallback } from "@amenus/ui/components/avatar"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupAction,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuAction,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
  SidebarProvider,
} from "@amenus/ui/components/sidebar"

const workspaceItems = [
  { id: "inbox", label: "Inbox", icon: Mail, badge: "4" },
  { id: "my-issues", label: "My issues", icon: CircleDot },
  { id: "views", label: "Views", icon: Layers },
  { id: "search", label: "Search", icon: Search },
]

const projects = [
  { id: "web-app", label: "Web app", pages: ["Overview", "Roadmap", "Releases"] },
  { id: "design-system", label: "Design system", pages: ["Overview", "Components"] },
  { id: "marketing", label: "Marketing site", pages: ["Overview"] },
]

export default function AppSidebar() {
  const [active, setActive] = useState("inbox")
  const [expanded, setExpanded] = useState<string | null>("web-app")
  return (
    <SidebarProvider className="h-176 min-h-0 w-auto">
      <Sidebar collapsible="none" variant="floating" className="h-full">
        <SidebarHeader variant="toolbar">
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton aria-label="Switch workspace, Acme Inc">
                <Avatar size="sm">
                  <AvatarFallback>AC</AvatarFallback>
                </Avatar>
                <span>Acme Inc</span>
                <ChevronsUpDown />
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarHeader>
        <SidebarContent>
          <SidebarGroup>
            <SidebarGroupLabel>Workspace</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {workspaceItems.map(({ id, label, icon: Icon, badge }) => (
                  <SidebarMenuItem key={id}>
                    <SidebarMenuButton isActive={active === id} onClick={() => setActive(id)}>
                      <Icon />
                      <span>{label}</span>
                    </SidebarMenuButton>
                    {badge && <SidebarMenuBadge>{badge}</SidebarMenuBadge>}
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
          <SidebarGroup>
            <SidebarGroupLabel>Projects</SidebarGroupLabel>
            <SidebarGroupAction aria-label="Add project" title="Add project">
              <Plus />
            </SidebarGroupAction>
            <SidebarGroupContent>
              <SidebarMenu>
                {projects.map(({ id, label, pages }) => {
                  const open = expanded === id
                  const toggle = () => setExpanded(open ? null : id)
                  return (
                    <SidebarMenuItem key={id}>
                      <SidebarMenuButton aria-expanded={open} onClick={toggle}>
                        {open ? <FolderKanban /> : <Folder />}
                        <span>{label}</span>
                      </SidebarMenuButton>
                      <SidebarMenuAction
                        showOnHover
                        aria-expanded={open}
                        aria-label={(open ? "Collapse " : "Expand ") + label}
                        onClick={toggle}
                      >
                        {open ? <ChevronDown /> : <ChevronRight />}
                      </SidebarMenuAction>
                      {open && (
                        <SidebarMenuSub>
                          {pages.map((page) => {
                            const pageId = id + "/" + page
                            return (
                              <SidebarMenuSubItem key={page}>
                                <SidebarMenuSubButton
                                  href={"#" + pageId}
                                  isActive={active === pageId}
                                  onClick={(event) => {
                                    event.preventDefault()
                                    setActive(pageId)
                                  }}
                                >
                                  <span>{page}</span>
                                </SidebarMenuSubButton>
                              </SidebarMenuSubItem>
                            )
                          })}
                        </SidebarMenuSub>
                      )}
                    </SidebarMenuItem>
                  )
                })}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        </SidebarContent>
        <SidebarFooter>
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton
                isActive={active === "settings"}
                onClick={() => setActive("settings")}
              >
                <Settings />
                <span>Settings</span>
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarFooter>
      </Sidebar>
    </SidebarProvider>
  )
}

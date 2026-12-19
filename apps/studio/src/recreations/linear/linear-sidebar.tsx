import { Avatar, AvatarFallback } from "@amenus/ui/components/avatar"
import { Button } from "@amenus/ui/components/button"
import {
  Collapsible,
  CollapsibleChevron,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@amenus/ui/components/collapsible"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@amenus/ui/components/dropdown-menu"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
} from "@amenus/ui/components/sidebar"
import {
  Check,
  ChevronDown,
  Component,
  FolderKanban,
  Layers,
  Mail,
  Search,
  SquarePen,
  Star,
  UserRound,
} from "@amenus/ui/lib/icons"

import { useDesignSystem } from "@amenus/ui/system"
import "./linear-sidebar.css"

const workspaceViews = [
  { name: "Inbox", icon: Mail },
  { name: "My issues", icon: UserRound },
  { name: "All issues", icon: Layers },
] as const
const teamViews = [
  { name: "Studio", icon: FolderKanban },
  { name: "Design System", icon: Component },
] as const

export type View = (typeof workspaceViews)[number]["name"] | (typeof teamViews)[number]["name"]

export function LinearSidebar({
  view,
  mobileOpen,
  favorite,
  onView,
  onSearch,
  onCreate,
}: {
  view: View
  mobileOpen: boolean
  favorite: boolean
  onView: (value: View) => void
  onSearch: () => void
  onCreate: () => void
}) {
  const designSystem = useDesignSystem()

  return (
    <Sidebar
      collapsible="none"
      className="lr-sidebar"
      data-mobile-open={mobileOpen}
      data-lr-profile={designSystem?.profile.id}
    >
      <SidebarHeader className="lr-sidebar-header">
        <DropdownMenu>
          <DropdownMenuTrigger
            className="lr-workspace-name"
            aria-label="Workspace selector"
            render={<Button variant="ghost" size="sm" />}
          >
            <span className="lr-workspace-mark" aria-hidden="true">
              A
            </span>
            <strong>Amenus</strong>
            <ChevronDown />
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start">
            <DropdownMenuItem onClick={() => onView("All issues")}>
              <Check /> Amenus workspace
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
        <Button variant="ghost" size="sm" iconOnly aria-label="Workspace Search" onClick={onSearch}>
          <Search />
        </Button>
        <Button variant="outline" size="sm" iconOnly aria-label="New issue" onClick={onCreate}>
          <SquarePen />
        </Button>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarMenu>
            {workspaceViews.map(({ name, icon: Icon }) => (
              <SidebarMenuItem key={name}>
                <SidebarMenuButton isActive={view === name} onClick={() => onView(name)}>
                  <Icon aria-hidden="true" />
                  <span>{name}</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
            ))}
          </SidebarMenu>
        </SidebarGroup>
        {favorite && (
          <SidebarGroup>
            <SidebarGroupLabel>Favorites</SidebarGroupLabel>
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton onClick={() => onView("All issues")}>
                  <Star aria-hidden="true" />
                  <span>All Issues</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarGroup>
        )}
        <SidebarGroup>
          <SidebarGroupLabel>Your teams</SidebarGroupLabel>
          <SidebarMenu>
            {teamViews.map(({ name, icon: Icon }) => (
              <SidebarMenuItem key={name}>
                <Collapsible defaultOpen>
                  <CollapsibleTrigger
                    aria-label={`Toggle ${name} team`}
                    render={<SidebarMenuButton />}
                  >
                    <Icon aria-hidden="true" />
                    <span>{name}</span>
                    <CollapsibleChevron className="lr-team-chevron" />
                  </CollapsibleTrigger>
                  <CollapsibleContent>
                    <SidebarMenuSub>
                      <SidebarMenuSubItem>
                        <SidebarMenuSubButton
                          render={<button type="button" aria-label={`${name} issues`} />}
                          isActive={view === name}
                          onClick={() => onView(name)}
                        >
                          <Layers aria-hidden="true" />
                          <span>Issues</span>
                        </SidebarMenuSubButton>
                      </SidebarMenuSubItem>
                    </SidebarMenuSub>
                  </CollapsibleContent>
                </Collapsible>
              </SidebarMenuItem>
            ))}
          </SidebarMenu>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter className="lr-account">
        <Avatar size="sm" className="lr-avatar">
          <AvatarFallback colorIndex={0}>MC</AvatarFallback>
        </Avatar>
        <span>Maya Chen</span>
      </SidebarFooter>
    </Sidebar>
  )
}

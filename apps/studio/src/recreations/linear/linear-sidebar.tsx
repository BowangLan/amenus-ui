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
  useSidebar,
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
  favorite,
  onView,
  onSearch,
  onCreate,
}: {
  view: View
  favorite: boolean
  onView: (value: View) => void
  onSearch: () => void
  onCreate: () => void
}) {
  const { setOpenMobile } = useSidebar()
  function navigate(value: View) {
    onView(value)
    setOpenMobile(false)
  }

  return (
    <Sidebar variant="inset">
      <SidebarHeader className="flex-row items-center justify-between">
        <DropdownMenu>
          <DropdownMenuTrigger
            aria-label="Workspace selector"
            render={<Button variant="ghost" size="sm" />}
          >
            <Avatar size="sm" aria-hidden="true">
              <AvatarFallback>A</AvatarFallback>
            </Avatar>
            <strong>Amenus</strong>
            <ChevronDown />
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start">
            <DropdownMenuItem onClick={() => navigate("All issues")}>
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
                <SidebarMenuButton isActive={view === name} onClick={() => navigate(name)}>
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
                <SidebarMenuButton onClick={() => navigate("All issues")}>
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
                    <CollapsibleChevron className="ms-auto" />
                  </CollapsibleTrigger>
                  <CollapsibleContent>
                    <SidebarMenuSub>
                      <SidebarMenuSubItem>
                        <SidebarMenuSubButton
                          render={<button type="button" aria-label={`${name} issues`} />}
                          isActive={view === name}
                          onClick={() => navigate(name)}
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
      <SidebarFooter className="flex-row items-center md:pb-14">
        <Avatar size="sm">
          <AvatarFallback colorIndex={0}>MC</AvatarFallback>
        </Avatar>
        <span>Maya Chen</span>
      </SidebarFooter>
    </Sidebar>
  )
}

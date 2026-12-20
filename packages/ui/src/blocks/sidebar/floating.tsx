import { useState } from "react"
import {
  Bell,
  Bot,
  Boxes,
  Brain,
  ChevronsUpDown,
  CircleHelp,
  Cloud,
  Database,
  FileText,
  Home,
  MoreHorizontal,
  PanelLeft,
  PieChart,
  Rocket,
  Search,
  Server,
  Settings,
  Shield,
  Sparkles,
  TestTube,
  Workflow,
} from "@amenus/ui/lib/icons"
import { Avatar, AvatarDetails, AvatarFallback, AvatarImage } from "@amenus/ui/components/avatar"
import { Badge } from "@amenus/ui/components/badge"
import { Button } from "@amenus/ui/components/button"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuAction,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarTile,
} from "@amenus/ui/components/sidebar"
import { StatusBadge } from "@amenus/ui/components/status-badge"
import { Tabs, TabsList, TabsTrigger } from "@amenus/ui/components/tabs"

const navItems = [
  { id: "models", label: "Models", icon: Brain, count: 12 },
  { id: "knowledge", label: "Knowledge bases", icon: Database, count: 6 },
  { id: "deployments", label: "Deployments", icon: Server, count: 8 },
  { id: "agents", label: "Agents", icon: Bot, ai: true },
  { id: "evaluations", label: "Evaluations", icon: TestTube },
  { id: "security", label: "Security & access", icon: Shield },
  { id: "billing", label: "Usage & billing", icon: PieChart },
]

const spaces = [
  { id: "production", label: "Production", icon: Rocket, tone: 1, live: true },
  { id: "private-cloud", label: "Private cloud · AWS", icon: Cloud, tone: 2 },
  { id: "staging", label: "Staging", icon: Workflow, tone: 3 },
  { id: "sandbox", label: "Sandbox", icon: Boxes, tone: 4 },
] as const

const helpItems = [
  { id: "docs", label: "Documentation", icon: FileText },
  { id: "support", label: "Support", icon: CircleHelp },
  { id: "settings", label: "Settings", icon: Settings },
]

export default function FloatingSidebar() {
  const [active, setActive] = useState("models")
  const item = (id: string) => ({ isActive: active === id, onClick: () => setActive(id) })
  return (
    <SidebarProvider className="h-176 min-h-0 w-auto">
      <Sidebar collapsible="none" variant="floating" className="h-full">
        <SidebarHeader variant="toolbar">
          <div className="flex items-center gap-(--ui-space-inline)">
            <SidebarMenu className="w-auto min-w-0">
              <SidebarMenuItem>
                <SidebarMenuButton aria-label="Switch workspace, Grove">
                  <SidebarTile>
                    <Sparkles />
                  </SidebarTile>
                  <span>Grove</span>
                  <ChevronsUpDown />
                </SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
            <div aria-hidden className="flex-1" />
            <Button variant="ghost" size="icon" aria-label="Notifications" title="Notifications">
              <Bell />
            </Button>
            <Button variant="ghost" size="icon" aria-label="Search" title="Search">
              <Search />
            </Button>
            <Button variant="ghost" size="icon" aria-label="Toggle sidebar" title="Toggle sidebar">
              <PanelLeft />
            </Button>
          </div>
        </SidebarHeader>
        <SidebarContent>
          <SidebarGroup>
            <Tabs defaultValue="home">
              <TabsList aria-label="Mode">
                <TabsTrigger value="home">
                  <Home />
                  Home
                </TabsTrigger>
                <TabsTrigger value="ask">
                  <Sparkles />
                  Ask Grove
                </TabsTrigger>
              </TabsList>
            </Tabs>
          </SidebarGroup>
          <SidebarGroup>
            <SidebarGroupContent>
              <SidebarMenu>
                {navItems.map(({ id, label, icon: Icon, count, ai }) => (
                  <SidebarMenuItem key={id}>
                    <SidebarMenuButton {...item(id)}>
                      <Icon />
                      <span>{label}</span>
                    </SidebarMenuButton>
                    {count !== undefined && <SidebarMenuBadge>{count}</SidebarMenuBadge>}
                    {ai && (
                      <SidebarMenuBadge>
                        <Badge variant="secondary">
                          <Sparkles />
                          AI
                        </Badge>
                      </SidebarMenuBadge>
                    )}
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
          <SidebarGroup>
            <SidebarGroupLabel>Spaces</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {spaces.map(({ id, label, icon: Icon, tone, ...space }) => (
                  <SidebarMenuItem key={id}>
                    <SidebarMenuButton {...item(id)}>
                      <SidebarTile tone={tone}>
                        <Icon />
                      </SidebarTile>
                      <span>{label}</span>
                    </SidebarMenuButton>
                    {"live" in space && (
                      <SidebarMenuBadge>
                        <StatusBadge tone="success">Live</StatusBadge>
                      </SidebarMenuBadge>
                    )}
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        </SidebarContent>
        <SidebarFooter>
          <SidebarMenu>
            {helpItems.map(({ id, label, icon: Icon }) => (
              <SidebarMenuItem key={id}>
                <SidebarMenuButton {...item(id)}>
                  <Icon />
                  <span>{label}</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
            ))}
          </SidebarMenu>
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton size="lg" variant="default">
                <Avatar>
                  <AvatarImage src="https://avatar.vercel.sh/yasir" alt="" />
                  <AvatarFallback>YN</AvatarFallback>
                </Avatar>
                <AvatarDetails name="Yasir Noori" description="Platform admin" />
              </SidebarMenuButton>
              <SidebarMenuAction aria-label="Account options" title="Account options">
                <MoreHorizontal />
              </SidebarMenuAction>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarFooter>
      </Sidebar>
    </SidebarProvider>
  )
}

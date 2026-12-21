import { Area, AreaChart } from "recharts"
import { CardStatus } from "@amenus/ui/components/card"
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@amenus/ui/components/chart"
import {
  Collapsible,
  CollapsibleChevron,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@amenus/ui/components/collapsible"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupAction,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarTile,
} from "@amenus/ui/components/sidebar"
import {
  ArrowDown,
  ArrowUp,
  CircleCheck,
  CircleDashed,
  Clock,
  Layers,
  Network,
  Pause,
  Plus,
  Server,
} from "@amenus/ui/lib/icons"
import { formatRate, matchesFilter, useTransfers } from "@amenus/ui/lib/transfers"
import { cn } from "@amenus/ui/lib/utils"

const statuses = [
  { label: "All", icon: Layers },
  { label: "Active", icon: Network },
  { label: "Downloading", icon: ArrowDown },
  { label: "Seeding", icon: ArrowUp },
  { label: "Completed", icon: CircleCheck },
  { label: "Paused", icon: Pause },
  { label: "Queued", icon: Clock },
]

const series = {
  download: { label: "Download", color: "var(--chart-1)" },
  upload: { label: "Upload", color: "var(--chart-2)" },
}

type FiltersProps = {
  className?: string
  variant?: "floating" | "sidebar"
}

export default function SidebarFilters({ className, variant = "floating" }: FiltersProps) {
  const { rows, filter, setFilter, download, upload } = useTransfers()
  const groups = [
    { name: "Status", items: statuses },
    {
      name: "Categories",
      items: Array.from(new Set(rows.map((row) => row.category)), (label) => ({
        label,
        icon: CircleDashed,
      })),
    },
    {
      name: "Trackers",
      items: Array.from(new Set(rows.map((row) => row.tracker)), (label) => ({
        label,
        icon: Server,
      })),
    },
  ]
  const history = Array.from({ length: 80 }, (_, i) => ({
    download: Number(
      (download * (0.4 + i / 120 + 0.08 * Math.sin(8 * i) + 0.06 * Math.sin(i / 3))).toFixed(2),
    ),
    upload: Number((upload * (0.8 + Math.cos(i) / 6 + (i === 54 ? 1.7 : 0))).toFixed(2)),
  }))

  return (
    <SidebarProvider className={cn("h-176 w-auto min-h-0 max-w-full", className)}>
      <Sidebar collapsible="none" variant={variant} className="max-w-full">
        <SidebarContent>
          {groups.map((group) => (
            <Collapsible key={group.name} defaultOpen>
              <SidebarGroup>
                <SidebarGroupLabel
                  render={<CollapsibleTrigger />}
                  className="gap-(--ui-space-tight)"
                >
                  <CollapsibleChevron className="ms-0" />
                  {group.name}
                </SidebarGroupLabel>
                {group.name === "Categories" && (
                  <SidebarGroupAction aria-label="Add category" disabled>
                    <Plus />
                  </SidebarGroupAction>
                )}
                <CollapsibleContent>
                  <SidebarMenu>
                    {group.items.map(({ label, icon: Icon }, index) => (
                      <SidebarMenuItem key={label}>
                        <SidebarMenuButton
                          isActive={filter === label}
                          aria-pressed={filter === label}
                          onClick={() => setFilter(label)}
                        >
                          {group.name === "Categories" && label !== "No category" ? (
                            <SidebarTile tone={index === 0 ? 1 : 2} />
                          ) : (
                            <Icon />
                          )}
                          <span>{label}</span>
                        </SidebarMenuButton>
                        <SidebarMenuBadge>
                          {rows.filter((row) => matchesFilter(row, label)).length}
                        </SidebarMenuBadge>
                      </SidebarMenuItem>
                    ))}
                  </SidebarMenu>
                </CollapsibleContent>
              </SidebarGroup>
            </Collapsible>
          ))}
        </SidebarContent>
        <SidebarFooter>
          <div className="flex flex-wrap items-center justify-between gap-(--ui-space-tight)">
            <CardStatus>
              <ArrowDown />
              <span className="sr-only">Download</span>
              {formatRate(download)}
            </CardStatus>
            <CardStatus>
              <ArrowUp />
              <span className="sr-only">Upload</span>
              {formatRate(upload)}
            </CardStatus>
          </div>
          <ChartContainer config={series} className="aspect-auto h-14 w-full">
            <AreaChart
              data={history}
              margin={{ top: 1, bottom: 0, left: 0, right: 0 }}
              title="Transfer speeds in MB/s"
            >
              <ChartTooltip content={<ChartTooltipContent hideLabel />} />
              {Object.keys(series).map((key) => (
                <Area
                  key={key}
                  dataKey={key}
                  stroke={`var(--color-${key})`}
                  fill={`var(--color-${key})`}
                  fillOpacity={0.15}
                  isAnimationActive={false}
                />
              ))}
            </AreaChart>
          </ChartContainer>
        </SidebarFooter>
      </Sidebar>
    </SidebarProvider>
  )
}

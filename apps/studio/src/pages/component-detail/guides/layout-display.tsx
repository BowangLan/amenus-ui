import { useState } from "react"
import { ChevronRight, FileText, Folder } from "@amenus/ui/lib/icons"
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@amenus/ui/components/accordion"
import { AspectRatio } from "@amenus/ui/components/aspect-ratio"
import { Button } from "@amenus/ui/components/button"
import { Calendar } from "@amenus/ui/components/calendar"
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@amenus/ui/components/card"
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@amenus/ui/components/carousel"
import { ChartContainer, type ChartConfig } from "@amenus/ui/components/chart"
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@amenus/ui/components/collapsible"
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemGroup,
  ItemMedia,
  ItemTitle,
} from "@amenus/ui/components/item"
import {
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
} from "@amenus/ui/components/resizable"
import { ScrollArea } from "@amenus/ui/components/scroll-area"
import { StatusBadge } from "@amenus/ui/components/status-badge"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@amenus/ui/components/table"

import type { ComponentGuide } from "./types"

const bookingDate = new Date(2026, 11, 16, 12)

function CalendarBookingExample() {
  const [date, setDate] = useState<Date | undefined>(bookingDate)
  return (
    <div className="grid justify-items-start gap-2">
      <Calendar
        mode="single"
        today={bookingDate}
        defaultMonth={bookingDate}
        selected={date}
        onSelect={setDate}
        className="rounded-lg border"
      />
      <p className="text-xs text-muted-foreground">
        Selected: {date ? date.toLocaleDateString("en-US") : "None"}
      </p>
    </div>
  )
}

const CHART_DATA = [
  { month: "Jan", deploys: 18 },
  { month: "Feb", deploys: 26 },
  { month: "Mar", deploys: 34 },
  { month: "Apr", deploys: 29 },
  { month: "May", deploys: 42 },
]

const CHART_CONFIG = {
  deploys: { label: "Deployments", color: "var(--chart-1)" },
} satisfies ChartConfig

function CollapsibleChangelogExample() {
  const [open, setOpen] = useState(false)
  return (
    <Collapsible
      open={open}
      onOpenChange={setOpen}
      className="w-full max-w-sm rounded-lg border p-3"
    >
      <div className="flex items-center justify-between gap-2">
        <span className="text-sm font-medium">3 files changed</span>
        <CollapsibleTrigger render={<Button size="sm" variant="ghost" />}>
          {open ? "Hide" : "Show"}
        </CollapsibleTrigger>
      </div>
      <CollapsibleContent className="mt-2 grid gap-1 border-t pt-2 font-mono text-xs text-muted-foreground">
        <span>packages/ui/src/components/button.tsx</span>
        <span>packages/ui/src/system/recipes/shared.ts</span>
        <span>docs/roadmap.md</span>
      </CollapsibleContent>
    </Collapsible>
  )
}

export const layoutDisplayGuides: Record<string, ComponentGuide> = {
  accordion: {
    summary:
      "Vertically stacked disclosure list that expands one or more panels inline to organize FAQs and compact settings.",
    useCases: [
      {
        title: "Compact product FAQ",
        description: "Reveal concise answers on demand without cluttering the surrounding layout.",
        preview: () => (
          <Accordion className="w-full max-w-md">
            <AccordionItem value="tokens">
              <AccordionTrigger>How do design profiles work?</AccordionTrigger>
              <AccordionContent>
                The translator turns each Profile JSON into scoped CSS. Components use that CSS
                without reading the profile or changing their React code.
              </AccordionContent>
            </AccordionItem>
            <AccordionItem value="icons">
              <AccordionTrigger>Which icon set is included?</AccordionTrigger>
              <AccordionContent>
                Components use Hugeicons Free Stroke Rounded through the shared icons module.
              </AccordionContent>
            </AccordionItem>
          </Accordion>
        ),
        code: `import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@amenus/ui/components/accordion"

export function ProductFaq() {
  return (
    <Accordion>
      <AccordionItem value="tokens">
        <AccordionTrigger>How do design profiles work?</AccordionTrigger>
        <AccordionContent>
          Profiles override CSS custom properties without changing component React code.
        </AccordionContent>
      </AccordionItem>
      <AccordionItem value="icons">
        <AccordionTrigger>Which icon set is included?</AccordionTrigger>
        <AccordionContent>
          Components use Hugeicons Free Stroke Rounded through the shared icons module.
        </AccordionContent>
      </AccordionItem>
    </Accordion>
  )
}`,
      },
    ],
  },
  "aspect-ratio": {
    summary:
      "Locks media containers, video embeds, and cover thumbnails to a consistent width-to-height ratio.",
    useCases: [
      {
        title: "16:9 media preview frame",
        description: "Prevent layout shift before images or video embeds finish loading.",
        preview: () => (
          <div className="w-full max-w-xs">
            <AspectRatio
              ratio={16 / 9}
              className="grid place-items-center rounded-lg border bg-muted/50 text-xs text-muted-foreground"
            >
              16 : 9 Media Container
            </AspectRatio>
          </div>
        ),
        code: `import { AspectRatio } from "@amenus/ui/components/aspect-ratio"

export function CoverFrame() {
  return (
    <AspectRatio ratio={16 / 9} className="overflow-hidden rounded-lg bg-muted">
      <img src="/cover.jpg" alt="Release preview" className="size-full object-cover" />
    </AspectRatio>
  )
}`,
      },
    ],
  },
  calendar: {
    summary:
      "Interactive month grid date picker built on react-day-picker with profile-aligned navigation buttons and range styling.",
    useCases: [
      {
        title: "Single-date scheduling picker",
        description: "Capture a target release or booking date with keyboard-accessible day cells.",
        preview: () => <CalendarBookingExample />,
        code: `import { useState } from "react"
import { Calendar } from "@amenus/ui/components/calendar"

export function ScheduleDatePicker() {
  const [date, setDate] = useState<Date | undefined>(new Date())

  return (
    <Calendar
      mode="single"
      selected={date}
      onSelect={setDate}
      className="rounded-lg border"
    />
  )
}`,
      },
    ],
  },
  card: {
    summary:
      "Structured surface container with profile-scaled inset padding and composable header, action, content, metrics, and footer slots.",
    useCases: [
      {
        title: "Project summary card with header action",
        description:
          "Combine CardHeader, CardAction, CardContent, and CardFooter for dashboard tiles.",
        preview: () => (
          <Card className="w-full max-w-sm">
            <CardHeader>
              <CardTitle>Production API</CardTitle>
              <CardDescription>us-east-1 · 99.98% uptime</CardDescription>
              <CardAction>
                <StatusBadge tone="success">Healthy</StatusBadge>
              </CardAction>
            </CardHeader>
            <CardContent className="text-sm text-muted-foreground">
              Last deployment completed 14 minutes ago with zero failed health checks.
            </CardContent>
            <CardFooter className="justify-end">
              <Button size="sm" variant="outline">
                View logs
              </Button>
            </CardFooter>
          </Card>
        ),
        code: `import { Button } from "@amenus/ui/components/button"
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@amenus/ui/components/card"
import { StatusBadge } from "@amenus/ui/components/status-badge"

export function ServiceCard() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Production API</CardTitle>
        <CardDescription>us-east-1 · 99.98% uptime</CardDescription>
        <CardAction>
          <StatusBadge tone="success">Healthy</StatusBadge>
        </CardAction>
      </CardHeader>
      <CardContent className="text-sm text-muted-foreground">
        Last deployment completed 14 minutes ago.
      </CardContent>
      <CardFooter className="justify-end">
        <Button size="sm" variant="outline">View logs</Button>
      </CardFooter>
    </Card>
  )
}`,
      },
    ],
  },
  carousel: {
    summary:
      "Swipeable horizontal or vertical slide strip built on Embla Carousel with accessible previous/next controls.",
    useCases: [
      {
        title: "Feature highlight strip",
        description: "Cycle through compact preview cards with keyboard and button navigation.",
        preview: () => (
          <div className="w-full max-w-xs px-10">
            <Carousel>
              <CarouselContent>
                {["Tokens", "Recipes", "Profiles"].map((label, i) => (
                  <CarouselItem key={label}>
                    <div className="grid h-24 place-items-center rounded-lg border bg-muted/40 text-sm font-medium">
                      Layer {i + 1} · {label}
                    </div>
                  </CarouselItem>
                ))}
              </CarouselContent>
              <CarouselPrevious />
              <CarouselNext />
            </Carousel>
          </div>
        ),
        code: `import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@amenus/ui/components/carousel"

export function LayerCarousel() {
  return (
    <Carousel className="mx-10 max-w-xs">
      <CarouselContent>
        {["Tokens", "Recipes", "Profiles"].map((label) => (
          <CarouselItem key={label}>
            <div className="grid h-24 place-items-center rounded-lg border">{label}</div>
          </CarouselItem>
        ))}
      </CarouselContent>
      <CarouselPrevious />
      <CarouselNext />
    </Carousel>
  )
}`,
      },
    ],
  },
  chart: {
    summary:
      "Theme-aware Recharts container with token-mapped CSS variables, keyboard focus ring, and styled tooltips/legends.",
    useCases: [
      {
        title: "Monthly deployment bar chart",
        description: "Bind chart series colors to profile tokens via ChartConfig.",
        preview: () => (
          <ChartContainer config={CHART_CONFIG} className="h-44 w-full max-w-sm">
            <div className="flex h-full w-full items-end gap-3 rounded-lg border p-3">
              {CHART_DATA.map((bar) => (
                <div key={bar.month} className="flex flex-1 flex-col items-center gap-1.5">
                  <div
                    className="w-full rounded-t-sm bg-(--color-deploys)"
                    style={{ height: `${Math.round((bar.deploys / 45) * 100)}%` }}
                  />
                  <span className="text-[11px] text-muted-foreground">{bar.month}</span>
                </div>
              ))}
            </div>
          </ChartContainer>
        ),
        code: `import { Bar, BarChart, XAxis } from "recharts"
import {
  ChartContainer,
  type ChartConfig,
} from "@amenus/ui/components/chart"

const config = {
  deploys: { label: "Deployments", color: "var(--chart-1)" },
} satisfies ChartConfig

export function DeploymentsChart({ data }: { data: { month: string; deploys: number }[] }) {
  return (
    <ChartContainer config={config} className="h-44 w-full">
      <BarChart data={data}>
        <XAxis dataKey="month" tickLine={false} axisLine={false} />
        <ChartTooltip content={<ChartTooltipContent />} />
        <Bar dataKey="deploys" fill="var(--color-deploys)" radius={4} />
      </BarChart>
    </ChartContainer>
  )
}`,
      },
    ],
  },
  collapsible: {
    summary:
      "Single expandable disclosure panel for progressive detail reveal without the mutual exclusion of an accordion.",
    useCases: [
      {
        title: "Expandable changed-files list",
        description: "Keep secondary metadata collapsed until the user explicitly inspects it.",
        preview: () => <CollapsibleChangelogExample />,
        code: `import { useState } from "react"
import { Button } from "@amenus/ui/components/button"
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@amenus/ui/components/collapsible"

export function ChangedFiles() {
  const [open, setOpen] = useState(false)

  return (
    <Collapsible open={open} onOpenChange={setOpen} className="rounded-lg border p-3">
      <div className="flex items-center justify-between">
        <span className="text-sm font-medium">3 files changed</span>
        <CollapsibleTrigger render={<Button size="sm" variant="ghost" />}>
          {open ? "Hide" : "Show"}
        </CollapsibleTrigger>
      </div>
      <CollapsibleContent className="mt-2 border-t pt-2 font-mono text-xs text-muted-foreground">
        packages/ui/src/components/button.tsx
      </CollapsibleContent>
    </Collapsible>
  )
}`,
      },
    ],
  },
  item: {
    summary:
      "Flexible list row primitive with profile-specific hover highlights, media slots, descriptions, and trailing actions.",
    useCases: [
      {
        title: "Interactive file list rows",
        description:
          "Use ItemGroup and interactive Item rows for consistent hover and focus affordances.",
        preview: () => (
          <ItemGroup className="w-full max-w-sm">
            <Item variant="outline" interactive>
              <ItemMedia variant="icon">
                <Folder />
              </ItemMedia>
              <ItemContent>
                <ItemTitle>Design specifications</ItemTitle>
                <ItemDescription>12 files · Updated 2h ago</ItemDescription>
              </ItemContent>
              <ItemActions>
                <ChevronRight className="size-4 text-muted-foreground" />
              </ItemActions>
            </Item>
            <Item variant="outline" interactive>
              <ItemMedia variant="icon">
                <FileText />
              </ItemMedia>
              <ItemContent>
                <ItemTitle>Q4 release notes.md</ItemTitle>
                <ItemDescription>4.2 KB · Edited by Alex</ItemDescription>
              </ItemContent>
              <ItemActions>
                <ChevronRight className="size-4 text-muted-foreground" />
              </ItemActions>
            </Item>
          </ItemGroup>
        ),
        code: `import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemGroup,
  ItemMedia,
  ItemTitle,
} from "@amenus/ui/components/item"
import { ChevronRight, Folder } from "@amenus/ui/lib/icons"

export function FileList() {
  return (
    <ItemGroup>
      <Item variant="outline" interactive>
        <ItemMedia variant="icon"><Folder /></ItemMedia>
        <ItemContent>
          <ItemTitle>Design specifications</ItemTitle>
          <ItemDescription>12 files · Updated 2h ago</ItemDescription>
        </ItemContent>
        <ItemActions><ChevronRight className="size-4 text-muted-foreground" /></ItemActions>
      </Item>
    </ItemGroup>
  )
}`,
      },
    ],
  },
  resizable: {
    summary:
      "Draggable split-pane layout powered by react-resizable-panels with focus-visible handles and optional sidebar styling.",
    useCases: [
      {
        title: "Two-pane explorer and editor",
        description: "Let users drag the divider or adjust pane sizes with arrow keys.",
        preview: () => (
          <ResizablePanelGroup
            orientation="horizontal"
            className="h-32 w-full max-w-md rounded-lg border"
          >
            <ResizablePanel defaultSize={35} minSize={20} sidebar>
              <div className="p-3 text-xs font-medium text-muted-foreground">Sidebar</div>
            </ResizablePanel>
            <ResizableHandle withHandle />
            <ResizablePanel defaultSize={65}>
              <div className="p-3 text-xs font-medium">Main workspace</div>
            </ResizablePanel>
          </ResizablePanelGroup>
        ),
        code: `import {
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
} from "@amenus/ui/components/resizable"

export function SplitWorkspace() {
  return (
    <ResizablePanelGroup orientation="horizontal" className="h-32 rounded-lg border">
      <ResizablePanel defaultSize={35} minSize={20} sidebar>
        <div className="p-3 text-xs">Sidebar</div>
      </ResizablePanel>
      <ResizableHandle withHandle />
      <ResizablePanel defaultSize={65}>
        <div className="p-3 text-xs">Main workspace</div>
      </ResizablePanel>
    </ResizablePanelGroup>
  )
}`,
      },
    ],
  },
  "scroll-area": {
    summary:
      "Custom-styled scrollable viewport with unobtrusive overlay scrollbars across platforms.",
    useCases: [
      {
        title: "Bounded changelog list",
        description: "Contain tall vertical lists inside a fixed-height card or popover.",
        preview: () => (
          <ScrollArea className="h-36 w-full max-w-xs rounded-lg border">
            <div className="grid gap-2 p-3 text-sm">
              {["v2.4.0", "v2.3.1", "v2.3.0", "v2.2.4", "v2.2.0", "v2.1.0"].map((tag) => (
                <div
                  key={tag}
                  className="flex items-center justify-between border-b pb-1.5 last:border-b-0 last:pb-0"
                >
                  <span className="font-mono text-xs font-medium">{tag}</span>
                  <span className="text-xs text-muted-foreground">Released</span>
                </div>
              ))}
            </div>
          </ScrollArea>
        ),
        code: `import { ScrollArea } from "@amenus/ui/components/scroll-area"

export function ReleaseList({ tags }: { tags: string[] }) {
  return (
    <ScrollArea className="h-36 rounded-lg border">
      <div className="grid gap-2 p-3 text-sm">
        {tags.map((tag) => (
          <div key={tag} className="font-mono text-xs">{tag}</div>
        ))}
      </div>
    </ScrollArea>
  )
}`,
      },
    ],
  },
  table: {
    summary:
      "Semantic data table sharing Item row hover states, flush layout options, and tabular numeric alignment.",
    useCases: [
      {
        title: "Recent deployments table",
        description:
          "Combine semantic Table parts with StatusBadge for scannable operational data.",
        preview: () => (
          <div className="w-full max-w-lg overflow-x-auto rounded-lg border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Release</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Duration</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                <TableRow>
                  <TableCell className="font-mono text-xs">v2.4.0</TableCell>
                  <TableCell>
                    <StatusBadge tone="success">Ready</StatusBadge>
                  </TableCell>
                  <TableCell className="text-right tabular-nums">38s</TableCell>
                </TableRow>
                <TableRow>
                  <TableCell className="font-mono text-xs">v2.4.1-rc.1</TableCell>
                  <TableCell>
                    <StatusBadge tone="warning">Building</StatusBadge>
                  </TableCell>
                  <TableCell className="text-right tabular-nums">14s</TableCell>
                </TableRow>
              </TableBody>
            </Table>
          </div>
        ),
        code: `import { StatusBadge } from "@amenus/ui/components/status-badge"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@amenus/ui/components/table"

export function DeploymentsTable() {
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Release</TableHead>
          <TableHead>Status</TableHead>
          <TableHead className="text-right">Duration</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        <TableRow>
          <TableCell className="font-mono text-xs">v2.4.0</TableCell>
          <TableCell><StatusBadge tone="success">Ready</StatusBadge></TableCell>
          <TableCell className="text-right tabular-nums">38s</TableCell>
        </TableRow>
      </TableBody>
    </Table>
  )
}`,
      },
    ],
  },
}

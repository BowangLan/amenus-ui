import { useState } from "react"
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
  ItemSeparator,
  ItemTitle,
} from "@amenus/ui/components/item"
import {
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
} from "@amenus/ui/components/resizable"
import { ScrollArea } from "@amenus/ui/components/scroll-area"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@amenus/ui/components/table"

import type { ShowcaseItem } from "./showcase-card"

const CHART_CONFIG = {
  desktop: { label: "Desktop", color: "var(--chart-1)" },
  mobile: { label: "Mobile", color: "var(--chart-2)" },
} satisfies ChartConfig

const CHART_BARS = [
  { month: "Jan", value: 42 },
  { month: "Feb", value: 68 },
  { month: "Mar", value: 54 },
  { month: "Apr", value: 86 },
  { month: "May", value: 73 },
  { month: "Jun", value: 94 },
]

function CalendarDemo() {
  const [date, setDate] = useState<Date | undefined>(() => new Date())
  return (
    <div className="flex justify-center">
      <Calendar mode="single" selected={date} onSelect={setDate} className="rounded-lg border" />
    </div>
  )
}

function CollapsibleDemo() {
  const [open, setOpen] = useState(false)
  return (
    <Collapsible open={open} onOpenChange={setOpen} className="space-y-2">
      <div className="flex items-center justify-between rounded-lg border px-3 py-2 text-sm">
        <span className="font-medium">@amenus/ui exports</span>
        <CollapsibleTrigger render={<Button variant="ghost" size="sm" />}>
          {open ? "Hide" : "Show"}
        </CollapsibleTrigger>
      </div>
      <CollapsibleContent className="space-y-1.5 text-xs">
        <div className="rounded-md border px-3 py-2 font-mono">./components/*</div>
        <div className="rounded-md border px-3 py-2 font-mono">./hooks/*</div>
        <div className="rounded-md border px-3 py-2 font-mono">./lib/*</div>
      </CollapsibleContent>
    </Collapsible>
  )
}

export const layoutItems: ShowcaseItem[] = [
  {
    id: "accordion",
    title: "Accordion",
    category: "layout",
    render: () => (
      <Accordion defaultValue={["item-1"]}>
        <AccordionItem value="item-1">
          <AccordionTrigger>What is Amenus UI?</AccordionTrigger>
          <AccordionContent>
            A shared Base UI + Tailwind v4 component library distributed via a shadcn registry.
          </AccordionContent>
        </AccordionItem>
        <AccordionItem value="item-2">
          <AccordionTrigger>How do I install an item?</AccordionTrigger>
          <AccordionContent>
            Run shadcn add against the registry JSON endpoint from any consumer project.
          </AccordionContent>
        </AccordionItem>
      </Accordion>
    ),
  },
  {
    id: "aspect-ratio",
    title: "Aspect Ratio",
    category: "layout",
    render: () => (
      <AspectRatio
        ratio={16 / 9}
        className="bg-muted text-muted-foreground flex items-center justify-center rounded-lg border text-xs font-medium"
      >
        16 : 9 container
      </AspectRatio>
    ),
  },
  {
    id: "calendar",
    title: "Calendar",
    category: "layout",
    render: () => <CalendarDemo />,
  },
  {
    id: "card",
    title: "Card",
    category: "layout",
    render: () => (
      <Card>
        <CardHeader>
          <CardTitle>Registry Release</CardTitle>
          <CardDescription>Publish verified primitives to /r.</CardDescription>
          <CardAction>
            <Button variant="outline" size="sm">
              Edit
            </Button>
          </CardAction>
        </CardHeader>
        <CardContent className="text-muted-foreground text-sm">
          Each component stays in packages/ui until ready for distribution.
        </CardContent>
        <CardFooter className="justify-end gap-2">
          <Button variant="ghost" size="sm">
            Cancel
          </Button>
          <Button size="sm">Build</Button>
        </CardFooter>
      </Card>
    ),
  },
  {
    id: "carousel",
    title: "Carousel",
    category: "layout",
    render: () => (
      <div className="px-10">
        <Carousel>
          <CarouselContent>
            {[1, 2, 3].map((n) => (
              <CarouselItem key={n}>
                <div className="bg-muted flex h-28 items-center justify-center rounded-lg border text-sm font-medium">
                  Slide {n}
                </div>
              </CarouselItem>
            ))}
          </CarouselContent>
          <CarouselPrevious />
          <CarouselNext />
        </Carousel>
      </div>
    ),
  },
  {
    id: "chart",
    title: "Chart",
    category: "layout",
    render: () => (
      <ChartContainer config={CHART_CONFIG} className="h-36 w-full">
        <div className="flex h-full w-full items-end gap-2 rounded-lg border p-3">
          {CHART_BARS.map((bar) => (
            <div key={bar.month} className="flex flex-1 flex-col items-center gap-1.5">
              <div
                className="w-full rounded-t-sm bg-(--color-desktop)"
                style={{ height: `${bar.value}%` }}
              />
              <span className="text-muted-foreground text-[11px]">{bar.month}</span>
            </div>
          ))}
        </div>
      </ChartContainer>
    ),
  },
  {
    id: "collapsible",
    title: "Collapsible",
    category: "layout",
    render: () => <CollapsibleDemo />,
  },
  {
    id: "item",
    title: "Item",
    category: "layout",
    render: () => (
      <ItemGroup className="rounded-lg border">
        <Item size="sm">
          <ItemContent>
            <ItemTitle>Status Badge</ItemTitle>
            <ItemDescription>Published starter primitive</ItemDescription>
          </ItemContent>
          <ItemActions>
            <Button variant="outline" size="xs">
              View
            </Button>
          </ItemActions>
        </Item>
        <ItemSeparator />
        <Item size="sm">
          <ItemContent>
            <ItemTitle>Base Nova</ItemTitle>
            <ItemDescription>63 imported upstream components</ItemDescription>
          </ItemContent>
          <ItemActions>
            <Button variant="ghost" size="xs">
              Inspect
            </Button>
          </ItemActions>
        </Item>
      </ItemGroup>
    ),
  },
  {
    id: "resizable",
    title: "Resizable",
    category: "layout",
    render: () => (
      <ResizablePanelGroup orientation="horizontal" className="min-h-28 rounded-lg border">
        <ResizablePanel defaultSize={40}>
          <div className="flex h-full items-center justify-center p-3 text-xs font-medium">
            Sidebar
          </div>
        </ResizablePanel>
        <ResizableHandle withHandle />
        <ResizablePanel defaultSize={60}>
          <div className="flex h-full items-center justify-center p-3 text-xs font-medium">
            Canvas
          </div>
        </ResizablePanel>
      </ResizablePanelGroup>
    ),
  },
  {
    id: "scroll-area",
    title: "Scroll Area",
    category: "layout",
    render: () => (
      <ScrollArea className="h-32 rounded-lg border p-3">
        <div className="space-y-2 text-xs">
          {[
            "accordion",
            "alert",
            "avatar",
            "badge",
            "button",
            "card",
            "dialog",
            "popover",
            "sidebar",
            "tooltip",
          ].map((name) => (
            <div key={name} className="border-b pb-1.5 last:border-b-0">
              {name}.tsx
            </div>
          ))}
        </div>
      </ScrollArea>
    ),
  },
  {
    id: "table",
    title: "Table",
    category: "layout",
    wide: true,
    render: () => (
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Component</TableHead>
            <TableHead>Source</TableHead>
            <TableHead className="text-right">Status</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          <TableRow>
            <TableCell className="font-medium">status-badge</TableCell>
            <TableCell>Amenus UI</TableCell>
            <TableCell className="text-right">Published</TableCell>
          </TableRow>
          <TableRow>
            <TableCell className="font-medium">button</TableCell>
            <TableCell>shadcn base-nova</TableCell>
            <TableCell className="text-right">In progress</TableCell>
          </TableRow>
          <TableRow>
            <TableCell className="font-medium">dialog</TableCell>
            <TableCell>shadcn base-nova</TableCell>
            <TableCell className="text-right">In progress</TableCell>
          </TableRow>
        </TableBody>
      </Table>
    ),
  },
]

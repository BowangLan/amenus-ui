import { useState } from "react"
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@amenus/ui/components/accordion"
import { AspectRatio } from "@amenus/ui/components/aspect-ratio"
import { Badge } from "@amenus/ui/components/badge"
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
  const [open, setOpen] = useState(true)
  return (
    <Collapsible open={open} onOpenChange={setOpen} className="space-y-2">
      <div className="flex items-center justify-between rounded-lg border px-3 py-2 text-sm">
        <span className="font-medium">Toggleable section</span>
        <CollapsibleTrigger render={<Button variant="ghost" size="sm" />}>
          {open ? "Hide" : "Show"}
        </CollapsibleTrigger>
      </div>
      <CollapsibleContent className="space-y-1.5 text-xs">
        <div className="rounded-md border px-3 py-2">First collapsible row</div>
        <div className="rounded-md border px-3 py-2">Second collapsible row</div>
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
          <AccordionTrigger>First item</AccordionTrigger>
          <AccordionContent>
            Accessible disclosure panel built on Base UI primitives.
          </AccordionContent>
        </AccordionItem>
        <AccordionItem value="item-2">
          <AccordionTrigger>Second item</AccordionTrigger>
          <AccordionContent>
            Supports single or multiple expanded sections at once.
          </AccordionContent>
        </AccordionItem>
      </Accordion>
    ),
  },
  {
    id: "aspect-ratio",
    title: "Aspect Ratio",
    category: "layout",
    variants: [
      {
        label: "Ratios",
        render: () => (
          <div className="grid gap-4 sm:grid-cols-3">
            <AspectRatio
              ratio={16 / 9}
              className="bg-muted text-muted-foreground flex items-center justify-center rounded-lg border text-xs font-medium"
            >
              16 : 9
            </AspectRatio>
            <AspectRatio
              ratio={4 / 3}
              className="bg-muted text-muted-foreground flex items-center justify-center rounded-lg border text-xs font-medium"
            >
              4 : 3
            </AspectRatio>
            <AspectRatio
              ratio={1}
              className="bg-muted text-muted-foreground flex items-center justify-center rounded-lg border text-xs font-medium"
            >
              1 : 1
            </AspectRatio>
          </div>
        ),
      },
    ],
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
    variants: [
      {
        label: "Default & Small",
        render: () => (
          <div className="grid gap-4 sm:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Default Card</CardTitle>
                <CardDescription>Standard padding and spacing.</CardDescription>
                <CardAction>
                  <Button variant="outline" size="xs">
                    Action
                  </Button>
                </CardAction>
              </CardHeader>
              <CardContent className="text-muted-foreground text-sm">
                Card body content area.
              </CardContent>
              <CardFooter className="justify-end gap-2">
                <Button variant="ghost" size="sm">
                  Cancel
                </Button>
                <Button size="sm">Save</Button>
              </CardFooter>
            </Card>
            <Card size="sm">
              <CardHeader>
                <CardTitle>Small Card</CardTitle>
                <CardDescription>Compact density for tight layouts.</CardDescription>
              </CardHeader>
              <CardContent className="text-muted-foreground text-sm">
                Compact body content area.
              </CardContent>
              <CardFooter className="justify-end gap-2">
                <Button size="xs">Save</Button>
              </CardFooter>
            </Card>
          </div>
        ),
      },
    ],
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
      <ChartContainer config={CHART_CONFIG} className="h-40 w-full">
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
    variants: [
      {
        label: "Variants",
        render: () => (
          <div className="space-y-3">
            <Item variant="default" interactive>
              <ItemMedia variant="icon">A</ItemMedia>
              <ItemContent>
                <ItemTitle>Default variant</ItemTitle>
                <ItemDescription>Transparent background with subtle hover.</ItemDescription>
              </ItemContent>
              <ItemActions>
                <Button variant="outline" size="xs">
                  Action
                </Button>
              </ItemActions>
            </Item>
            <Item variant="outline">
              <ItemMedia variant="icon">B</ItemMedia>
              <ItemContent>
                <ItemTitle>Outline variant</ItemTitle>
                <ItemDescription>Bordered container for standalone rows.</ItemDescription>
              </ItemContent>
              <ItemActions>
                <Button variant="outline" size="xs">
                  Action
                </Button>
              </ItemActions>
            </Item>
            <Item variant="muted">
              <ItemMedia variant="icon">C</ItemMedia>
              <ItemContent>
                <ItemTitle>Muted variant</ItemTitle>
                <ItemDescription>Soft tinted surface.</ItemDescription>
              </ItemContent>
              <ItemActions>
                <Button variant="outline" size="xs">
                  Action
                </Button>
              </ItemActions>
            </Item>
          </div>
        ),
      },
      {
        label: "Sizes",
        render: () => (
          <ItemGroup className="rounded-lg border">
            <Item size="default">
              <ItemContent>
                <ItemTitle>Default size</ItemTitle>
                <ItemDescription>Standard padding</ItemDescription>
              </ItemContent>
            </Item>
            <ItemSeparator />
            <Item size="sm">
              <ItemContent>
                <ItemTitle>Small size</ItemTitle>
                <ItemDescription>Compact padding</ItemDescription>
              </ItemContent>
            </Item>
            <ItemSeparator />
            <Item size="xs">
              <ItemContent>
                <ItemTitle>Extra small size</ItemTitle>
                <ItemDescription>Dense padding</ItemDescription>
              </ItemContent>
            </Item>
          </ItemGroup>
        ),
      },
    ],
  },
  {
    id: "resizable",
    title: "Resizable",
    category: "layout",
    variants: [
      {
        label: "Horizontal",
        render: () => (
          <ResizablePanelGroup orientation="horizontal" className="min-h-28 rounded-lg border">
            <ResizablePanel defaultSize={35}>
              <div className="flex h-full items-center justify-center p-3 text-xs font-medium">
                Left
              </div>
            </ResizablePanel>
            <ResizableHandle withHandle />
            <ResizablePanel defaultSize={65}>
              <div className="flex h-full items-center justify-center p-3 text-xs font-medium">
                Right
              </div>
            </ResizablePanel>
          </ResizablePanelGroup>
        ),
      },
      {
        label: "Vertical",
        render: () => (
          <ResizablePanelGroup orientation="vertical" className="min-h-40 rounded-lg border">
            <ResizablePanel defaultSize={45}>
              <div className="flex h-full items-center justify-center p-3 text-xs font-medium">
                Top
              </div>
            </ResizablePanel>
            <ResizableHandle withHandle />
            <ResizablePanel defaultSize={55}>
              <div className="flex h-full items-center justify-center p-3 text-xs font-medium">
                Bottom
              </div>
            </ResizablePanel>
          </ResizablePanelGroup>
        ),
      },
    ],
  },
  {
    id: "scroll-area",
    title: "Scroll Area",
    category: "layout",
    render: () => (
      <ScrollArea className="h-36 rounded-lg border p-3">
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
              {name}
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
    render: () => (
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Name</TableHead>
            <TableHead>Category</TableHead>
            <TableHead className="text-right">Status</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          <TableRow>
            <TableCell className="font-medium">Status Badge</TableCell>
            <TableCell>Foundations</TableCell>
            <TableCell className="text-right">
              <Badge variant="soft" intent="success">
                Published
              </Badge>
            </TableCell>
          </TableRow>
          <TableRow>
            <TableCell className="font-medium">Button</TableCell>
            <TableCell>Foundations</TableCell>
            <TableCell className="text-right">
              <Badge variant="soft" intent="accent">
                In progress
              </Badge>
            </TableCell>
          </TableRow>
          <TableRow>
            <TableCell className="font-medium">Dialog</TableCell>
            <TableCell>Overlays</TableCell>
            <TableCell className="text-right">
              <Badge variant="soft" intent="accent">
                In progress
              </Badge>
            </TableCell>
          </TableRow>
        </TableBody>
      </Table>
    ),
  },
]

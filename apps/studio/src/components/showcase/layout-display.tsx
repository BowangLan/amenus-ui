import {
  CircleCheck,
  FileText,
  Folder,
  Pin,
  Timer,
  MonitorSmartphone,
  MessageCircle,
  Check,
} from "@amenus/ui/lib/icons"
import { useId, useState } from "react"
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@amenus/ui/components/accordion"
import { AspectRatio } from "@amenus/ui/components/aspect-ratio"
import { Badge } from "@amenus/ui/components/badge"
import { Checkbox } from "@amenus/ui/components/checkbox"
import { Button } from "@amenus/ui/components/button"
import { Calendar } from "@amenus/ui/components/calendar"
import {
  Card,
  CardAction,
  CardMeta,
  CardMetric,
  CardMetrics,
  CardResult,
  CardStatus,
  CardToolbar,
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
import {
  ChartContainer,
  ChartTooltipContent,
  ChartLegendContent,
  type ChartConfig,
} from "@amenus/ui/components/chart"
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleHeading,
  CollapsibleTrigger,
} from "@amenus/ui/components/collapsible"
import {
  Item,
  ItemActions,
  ItemButton,
  ItemTaskLabel,
  Timeline,
  TimelineItem,
  ItemHeader,
  ItemFooter,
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
import { ScrollArea, ScrollBar } from "@amenus/ui/components/scroll-area"
import {
  Table,
  TableBody,
  TableCell,
  TableCellDescription,
  TableCaption,
  TableFooter,
  TableValue,
  TableHead,
  TableHeader,
  TableRow,
} from "@amenus/ui/components/table"

import { PreviewGrid, PreviewCell, PreviewOptions } from "./preview-matrix"
import { controlSizes, surfaceVariants } from "@amenus/ui/system/recipes/hooks"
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

// This is sample data; keep server HTML, client hydration and screenshot
// runs on the same calendar month regardless of the current date.
const calendarSample = new Date(2026, 5, 15, 12)

function CalendarDemo() {
  const [date, setDate] = useState<Date | undefined>(calendarSample)
  return (
    <div className="flex justify-center">
      <Calendar
        mode="single"
        today={calendarSample}
        defaultMonth={calendarSample}
        selected={date}
        onSelect={setDate}
        className="rounded-lg border"
      />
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
    combinations: () => <AccordionMatrix />,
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
    combinations: () => <AspectRatioMatrix />,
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
    combinations: () => <CalendarMatrix />,
    title: "Calendar",
    category: "layout",
    render: () => <CalendarDemo />,
  },
  {
    id: "card",
    combinations: () => <CardMatrix />,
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
              <CardFooter className="justify-end">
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
              <CardFooter className="justify-end">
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
    combinations: () => <CarouselMatrix />,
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
    combinations: () => <ChartMatrix />,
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
    combinations: () => <CollapsibleMatrix />,
    title: "Collapsible",
    category: "layout",
    render: () => <CollapsibleDemo />,
  },
  {
    id: "item",
    combinations: () => <ItemMatrix />,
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
    combinations: () => <ResizableMatrix />,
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
    combinations: () => <ScrollAreaMatrix />,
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
    combinations: () => <TableMatrix />,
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

const actionVariants = Object.keys(
  surfaceVariants.variant,
) as (keyof typeof surfaceVariants.variant)[]
const actionSizes = Object.keys(controlSizes) as (keyof typeof controlSizes)[]
const orientations = ["horizontal", "vertical"] as const

function AccordionMatrix() {
  return (
    <PreviewOptions label="State" options={["Enabled", "Disabled"]}>
      {(state) => (
        <PreviewGrid min="20rem">
          {["Default", "Compact"].flatMap((density) =>
            ["Single", "Multiple"].map((mode) => (
              <PreviewCell key={density + mode} label={density + " · " + mode}>
                <div className="px-3">
                  <Accordion
                    compact={density === "Compact"}
                    multiple={mode === "Multiple"}
                    defaultValue={["Storage"]}
                    disabled={state === "Disabled"}
                  >
                    {["Storage", "Backups", "Permissions"].map((name, index) => (
                      <AccordionItem key={name} value={name} disabled={index === 2}>
                        <AccordionTrigger>{name}</AccordionTrigger>
                        <AccordionContent>
                          {index === 0 ? "12 GB of 20 GB used." : "Automatic backups run daily."}
                        </AccordionContent>
                      </AccordionItem>
                    ))}
                  </Accordion>
                </div>
              </PreviewCell>
            )),
          )}
        </PreviewGrid>
      )}
    </PreviewOptions>
  )
}

function AspectRatioMatrix() {
  return (
    <PreviewGrid min="11rem">
      {[
        [21, 9],
        [16, 9],
        [4, 3],
        [3, 2],
        [1, 1],
        [2, 3],
        [3, 4],
        [9, 16],
      ].map(([w = 1, h = 1]) => (
        <PreviewCell key={w + "/" + h} label={w + " : " + h}>
          <AspectRatio
            ratio={w / h}
            className="bg-muted text-muted-foreground grid place-items-center rounded-lg border"
          >
            <MonitorSmartphone />
          </AspectRatio>
        </PreviewCell>
      ))}
    </PreviewGrid>
  )
}

function CalendarMatrix() {
  return (
    <PreviewOptions label="Navigation" options={actionVariants}>
      {(buttonVariant) => (
        <PreviewOptions
          label="Caption"
          options={["label", "dropdown", "dropdown-months", "dropdown-years"]}
        >
          {(captionLayout) => (
            <PreviewOptions
              label="Days"
              options={["All days", "Disable weekends", "Hide weekends"]}
            >
              {(days) => (
                <PreviewOptions label="Week numbers" options={["Hidden", "Visible"]}>
                  {(weeks) => (
                    <PreviewGrid min="18rem">
                      {(["single", "multiple", "range", undefined] as const).flatMap((mode) =>
                        [true, false].map((outside) => {
                          const weekend = { dayOfWeek: [0, 6] }
                          const props = {
                            buttonVariant,
                            captionLayout,
                            today: calendarSample,
                            defaultMonth: calendarSample,
                            showWeekNumber: weeks === "Visible",
                            showOutsideDays: outside,
                            disabled: days === "Disable weekends" ? weekend : undefined,
                            hidden: days === "Hide weekends" ? weekend : undefined,
                          }
                          const label =
                            (mode ?? "Read only") +
                            " · " +
                            (outside ? "Outside days" : "Current month")
                          return (
                            <PreviewCell key={label} label={label}>
                              <div className="overflow-auto">
                                {mode === "single" ? (
                                  <Calendar {...props} mode="single" />
                                ) : mode === "multiple" ? (
                                  <Calendar {...props} mode="multiple" />
                                ) : mode === "range" ? (
                                  <Calendar {...props} mode="range" />
                                ) : (
                                  <Calendar {...props} />
                                )}
                              </div>
                            </PreviewCell>
                          )
                        }),
                      )}
                    </PreviewGrid>
                  )}
                </PreviewOptions>
              )}
            </PreviewOptions>
          )}
        </PreviewOptions>
      )}
    </PreviewOptions>
  )
}

function CardMatrix() {
  return (
    <PreviewOptions label="Content" options={["Metrics", "Result", "Text"]}>
      {(body) => (
        <PreviewOptions label="Header" options={["Title", "With action", "Toolbar", "None"]}>
          {(header) => (
            <PreviewOptions label="Description" options={["default", "sm", "none"]}>
              {(description) => (
                <PreviewOptions label="Inset" options={["Padded", "Flush"]}>
                  {(inset) => (
                    <PreviewOptions label="Footer" options={["Default", "Plain", "None"]}>
                      {(footer) => (
                        <PreviewOptions label="Status" options={["Success", "Pending"]}>
                          {(status) => (
                            <PreviewGrid min="17rem">
                              {([undefined, "flush", "centered", "list"] as const).flatMap(
                                (variant) =>
                                  (["default", "sm"] as const).map((size) => (
                                    <PreviewCell
                                      key={String(variant) + size}
                                      label={(variant ?? "default") + " · " + size}
                                    >
                                      <Card variant={variant} size={size}>
                                        {header === "Toolbar" ? (
                                          <CardToolbar>
                                            <Folder className="size-4" /> Workspace
                                          </CardToolbar>
                                        ) : (
                                          header !== "None" && (
                                            <CardHeader>
                                              <CardTitle>Workspace</CardTitle>
                                              {description !== "none" && (
                                                <CardDescription size={description}>
                                                  Team activity this month
                                                </CardDescription>
                                              )}
                                              {header === "With action" && (
                                                <CardAction>
                                                  <PinAction />
                                                </CardAction>
                                              )}
                                            </CardHeader>
                                          )
                                        )}
                                        <CardContent flush={inset === "Flush"}>
                                          {body === "Metrics" ? (
                                            <CardMetrics>
                                              <CardMetric label="Files">128</CardMetric>
                                              <CardMetric label="Members">6</CardMetric>
                                            </CardMetrics>
                                          ) : body === "Result" ? (
                                            <CardResult>
                                              <CircleCheck />
                                              Import complete
                                            </CardResult>
                                          ) : (
                                            <CardMeta>
                                              Last update <strong>2 minutes ago</strong>
                                            </CardMeta>
                                          )}
                                        </CardContent>
                                        {footer !== "None" && (
                                          <CardFooter plain={footer === "Plain"}>
                                            <CardStatus success={status === "Success"}>
                                              {status === "Success" ? <CircleCheck /> : <Timer />}
                                              {status === "Success" ? "Synced" : "Sync pending"}
                                            </CardStatus>
                                          </CardFooter>
                                        )}
                                      </Card>
                                    </PreviewCell>
                                  )),
                              )}
                            </PreviewGrid>
                          )}
                        </PreviewOptions>
                      )}
                    </PreviewOptions>
                  )}
                </PreviewOptions>
              )}
            </PreviewOptions>
          )}
        </PreviewOptions>
      )}
    </PreviewOptions>
  )
}

function PinAction() {
  const [pinned, setPinned] = useState(false)
  return (
    <Button
      size="icon-xs"
      aria-label="Pin workspace"
      variant={pinned ? "soft" : "ghost"}
      aria-pressed={pinned}
      onClick={() => setPinned(!pinned)}
    >
      <Pin />
    </Button>
  )
}

function CarouselMatrix() {
  return (
    <PreviewOptions label="Arrow variant" options={actionVariants}>
      {(variant) => (
        <PreviewOptions label="Arrow size" options={actionSizes}>
          {(size) => (
            <PreviewGrid min="19rem">
              {orientations.flatMap((orientation) =>
                [false, true].map((loop) => {
                  const label = orientation + " · " + (loop ? "Loop" : "Bounded")
                  return (
                    <PreviewCell key={label} label={label}>
                      <div className={orientation === "vertical" ? "py-14" : "px-14"}>
                        <Carousel aria-label={label} orientation={orientation} opts={{ loop }}>
                          <CarouselContent
                            className={orientation === "vertical" ? "h-32" : undefined}
                          >
                            {[1, 2, 3, 4].map((n) => (
                              <CarouselItem key={n}>
                                <div className="grid h-24 place-items-center rounded-lg bg-muted text-sm">
                                  Slide {n}
                                </div>
                              </CarouselItem>
                            ))}
                          </CarouselContent>
                          <CarouselPrevious variant={variant} size={size} iconOnly />
                          <CarouselNext variant={variant} size={size} iconOnly />
                        </Carousel>
                      </div>
                    </PreviewCell>
                  )
                }),
              )}
            </PreviewGrid>
          )}
        </PreviewOptions>
      )}
    </PreviewOptions>
  )
}

function ChartMatrix() {
  return (
    <PreviewOptions label="Series" options={["Two", "One"]}>
      {(series) => (
        <PreviewOptions label="Legend" options={["top", "bottom", "middle", "none"]}>
          {(position) => (
            <PreviewOptions label="Symbols" options={["Color", "Icon", "Icon in tooltip only"]}>
              {(symbols) => (
                <PreviewGrid>
                  {(["dot", "line", "dashed", "none"] as const).flatMap((indicator) =>
                    [true, false].map((showLabel) => {
                      const label = indicator + " · " + (showLabel ? "Label" : "No label")
                      const payload = (["desktop", "mobile"] as const)
                        .slice(0, series === "One" ? 1 : 2)
                        .map((name) => ({
                          graphicalItemId: name,
                          name,
                          dataKey: name,
                          color: CHART_CONFIG[name].color,
                          value: name === "desktop" ? 42 : 24,
                        }))
                      const config =
                        symbols === "Color"
                          ? CHART_CONFIG
                          : {
                              desktop: { ...CHART_CONFIG.desktop, icon: MonitorSmartphone },
                              mobile: { ...CHART_CONFIG.mobile, icon: MessageCircle },
                            }
                      const legend = position !== "none" && (
                        <ChartLegendContent
                          hideIcon={symbols === "Icon in tooltip only"}
                          verticalAlign={position}
                          payload={payload.map((item) => ({ ...item, value: item.name }))}
                        />
                      )
                      return (
                        <PreviewCell key={label} label={label}>
                          <ChartContainer config={config} className="h-48 w-full">
                            <div className="flex h-full flex-col items-center justify-center">
                              {position === "top" && legend}
                              <ChartTooltipContent
                                active
                                label="January"
                                hideLabel={!showLabel}
                                payload={payload}
                                indicator={indicator === "none" ? "dot" : indicator}
                                hideIndicator={indicator === "none"}
                              />
                              {position !== "top" && legend}
                            </div>
                          </ChartContainer>
                        </PreviewCell>
                      )
                    }),
                  )}
                </PreviewGrid>
              )}
            </PreviewOptions>
          )}
        </PreviewOptions>
      )}
    </PreviewOptions>
  )
}

function CollapsibleMatrix() {
  return (
    <PreviewOptions label="Trigger" options={["Heading", "Text", "Icon + text", "Icon"]}>
      {(trigger) => (
        <PreviewGrid>
          {[true, false].flatMap((open) =>
            [false, true].map((disabled) => {
              const label =
                (open ? "Initially open" : "Initially closed") +
                " · " +
                (disabled ? "Disabled" : "Enabled")
              return (
                <PreviewCell key={label} label={label}>
                  <Collapsible defaultOpen={open} disabled={disabled}>
                    {trigger === "Heading" ? (
                      <CollapsibleHeading>Files</CollapsibleHeading>
                    ) : (
                      <CollapsibleTrigger
                        render={
                          <Button
                            aria-label="Files"
                            iconOnly={trigger === "Icon"}
                            variant="outline"
                          />
                        }
                      >
                        {trigger !== "Text" && <Folder />}
                        {trigger !== "Icon" && "Files"}
                      </CollapsibleTrigger>
                    )}
                    <CollapsibleContent className="p-2 text-sm text-muted-foreground">
                      Notes.md
                    </CollapsibleContent>
                  </Collapsible>
                </PreviewCell>
              )
            }),
          )}
        </PreviewGrid>
      )}
    </PreviewOptions>
  )
}

function ItemMatrix() {
  return (
    <>
      <PreviewOptions
        label="Content"
        options={["Title", "Description", "Button", "Task", "Header and footer"]}
      >
        {(content) => (
          <PreviewOptions label="Media" options={["icon", "default", "image", "none"]}>
            {(media) => (
              <PreviewOptions label="Interaction" options={["Interactive", "Static"]}>
                {(interaction) => (
                  <PreviewOptions label="Actions" options={["Always", "Reveal", "None"]}>
                    {(actions) => (
                      <PreviewOptions label="Group" options={["Default", "Inset"]}>
                        {(group) => (
                          <PreviewGrid>
                            {(["default", "outline", "muted"] as const).flatMap((variant) =>
                              (["default", "sm", "xs", "compact", "flush"] as const).map((size) => {
                                const label = variant + " · " + size
                                return (
                                  <PreviewCell key={label} label={label}>
                                    <ItemGroup inset={group === "Inset"}>
                                      <Item
                                        role="listitem"
                                        variant={variant}
                                        size={size}
                                        interactive={interaction === "Interactive"}
                                      >
                                        {content === "Header and footer" && (
                                          <ItemHeader>Today</ItemHeader>
                                        )}
                                        {media !== "none" && (
                                          <ItemMedia variant={media}>
                                            {media === "image" ? (
                                              <div className="grid size-full place-items-center bg-muted">
                                                <Folder className="size-4" />
                                              </div>
                                            ) : media === "icon" ? (
                                              <FileText />
                                            ) : (
                                              "01"
                                            )}
                                          </ItemMedia>
                                        )}
                                        {content === "Task" ? (
                                          <label className="flex items-center gap-2">
                                            <Checkbox className="peer" />
                                            <ItemTaskLabel>Review</ItemTaskLabel>
                                          </label>
                                        ) : content === "Button" ? (
                                          <ItemSelection />
                                        ) : (
                                          <ItemContent>
                                            <ItemTitle>Notes</ItemTitle>
                                            {content === "Description" && (
                                              <ItemDescription>Edited today</ItemDescription>
                                            )}
                                          </ItemContent>
                                        )}
                                        {actions !== "None" && (
                                          <ItemActions reveal={actions === "Reveal"}>
                                            <PinAction />
                                          </ItemActions>
                                        )}
                                        {content === "Header and footer" && (
                                          <ItemFooter>2 KB</ItemFooter>
                                        )}
                                      </Item>
                                    </ItemGroup>
                                  </PreviewCell>
                                )
                              }),
                            )}
                          </PreviewGrid>
                        )}
                      </PreviewOptions>
                    )}
                  </PreviewOptions>
                )}
              </PreviewOptions>
            )}
          </PreviewOptions>
        )}
      </PreviewOptions>
      <PreviewGrid>
        {(
          [undefined, "neutral", "success", "warning", "danger", "primary", "secondary"] as const
        ).map((tone) => (
          <PreviewCell key={tone ?? "default"} label={"Item button · " + (tone ?? "default")}>
            <div className="flex flex-wrap items-center gap-2">
              {(["Text", "Icon + text", "Icon"] as const).map((content) => (
                <ItemSelection key={content} tone={tone} content={content} />
              ))}
            </div>
          </PreviewCell>
        ))}
        <PreviewCell label="Timeline">
          <Timeline>
            <TimelineItem>
              <Folder />
              Created folder
            </TimelineItem>
            <TimelineItem>
              <Check />
              Uploaded notes
            </TimelineItem>
          </Timeline>
        </PreviewCell>
      </PreviewGrid>
    </>
  )
}

function ItemSelection({
  tone,
  content = "Text",
}: {
  tone?: React.ComponentProps<typeof ItemButton>["tone"]
  content?: "Text" | "Icon + text" | "Icon"
}) {
  const [selected, setSelected] = useState(false)
  return (
    <ItemButton
      tone={tone}
      aria-pressed={selected}
      aria-label="Select notes"
      onClick={() => setSelected(!selected)}
    >
      {content !== "Text" && <FileText />}
      {content !== "Icon" && <span>Notes</span>}
    </ItemButton>
  )
}

function ResizableMatrix() {
  return (
    <PreviewOptions label="Interaction" options={["Enabled", "Disabled"]}>
      {(interaction) => (
        <PreviewGrid>
          {orientations.flatMap((orientation) =>
            [true, false].flatMap((sidebar) =>
              [true, false].map((withHandle) => {
                const label = [
                  orientation,
                  sidebar ? "Sidebar" : "Plain",
                  withHandle ? "Grip" : "Divider",
                ].join(" · ")
                return (
                  <PreviewCell key={label} label={label}>
                    <div className="h-44">
                      <ResizablePanelGroup orientation={orientation} className="rounded-lg border">
                        <ResizablePanel sidebar={sidebar} defaultSize="40%" minSize="20%">
                          <div className="grid h-full place-items-center text-xs">Files</div>
                        </ResizablePanel>
                        <ResizableHandle
                          withHandle={withHandle}
                          disabled={interaction === "Disabled"}
                        />
                        <ResizablePanel minSize="20%">
                          <div className="grid h-full place-items-center text-xs">Preview</div>
                        </ResizablePanel>
                      </ResizablePanelGroup>
                    </div>
                  </PreviewCell>
                )
              }),
            ),
          )}
        </PreviewGrid>
      )}
    </PreviewOptions>
  )
}

function ScrollAreaMatrix() {
  return (
    <PreviewGrid>
      {["No overflow", "Vertical", "Horizontal", "Both axes"].map((mode) => {
        const horizontal = mode === "Horizontal" || mode === "Both axes"
        const vertical = mode === "Vertical" || mode === "Both axes"
        return (
          <PreviewCell key={mode} label={mode}>
            <ScrollArea className="h-36 rounded-lg border">
              <div
                className="grid gap-3 p-3 text-sm"
                style={{ width: horizontal ? "60rem" : "auto" }}
              >
                {Array.from({ length: vertical ? 12 : 3 }, (_, index) => (
                  <div key={index} className="flex justify-between">
                    <span>Chapter {index + 1}</span>
                    {horizontal && <span>Page {index * 10 + 1}</span>}
                  </div>
                ))}
              </div>
              {horizontal && <ScrollBar orientation="horizontal" />}
            </ScrollArea>
          </PreviewCell>
        )
      })}
    </PreviewGrid>
  )
}

function TableMatrix() {
  return (
    <PreviewOptions label="First column" options={["Row header", "Cell"]}>
      {(first) => (
        <PreviewOptions label="Footer" options={["Total", "None"]}>
          {(footer) => (
            <PreviewOptions label="Caption" options={["Visible", "Hidden"]}>
              {(caption) => (
                <PreviewGrid min="21rem">
                  {[false, true].flatMap((flush) =>
                    [false, true].map((description) => {
                      const label =
                        (flush ? "Flush" : "Default") +
                        " · " +
                        (description ? "Description" : "Value only")
                      return (
                        <PreviewCell key={label} label={label}>
                          <Card variant={flush ? "flush" : undefined}>
                            <CardContent flush={flush}>
                              <Table flush={flush} aria-label="Storage usage">
                                {caption === "Visible" && (
                                  <TableCaption>Usage by team</TableCaption>
                                )}
                                <TableHeader>
                                  <TableRow>
                                    <TableHead>Team</TableHead>
                                    <TableHead>Storage</TableHead>
                                  </TableRow>
                                </TableHeader>
                                <TableBody>
                                  {["Design", "Product"].map((team, index) => (
                                    <UsageRow
                                      key={team}
                                      team={team}
                                      selected={index === 1}
                                      description={description}
                                      rowHeader={first === "Row header"}
                                    />
                                  ))}
                                </TableBody>
                                {footer === "Total" && (
                                  <TableFooter>
                                    <TableRow>
                                      <TableCell>Total</TableCell>
                                      <TableCell>16 GB</TableCell>
                                    </TableRow>
                                  </TableFooter>
                                )}
                              </Table>
                            </CardContent>
                          </Card>
                        </PreviewCell>
                      )
                    }),
                  )}
                </PreviewGrid>
              )}
            </PreviewOptions>
          )}
        </PreviewOptions>
      )}
    </PreviewOptions>
  )
}

function UsageRow({
  team,
  selected,
  description,
  rowHeader,
}: {
  team: string
  selected: boolean
  description: boolean
  rowHeader: boolean
}) {
  const [expanded, setExpanded] = useState(false)
  const id = useId()
  return (
    <>
      <TableRow data-state={selected ? "selected" : undefined}>
        <TableCell rowHeader={rowHeader}>
          <Button
            size="sm"
            variant="ghost"
            aria-expanded={expanded}
            aria-controls={id}
            onClick={() => setExpanded(!expanded)}
          >
            {team}
          </Button>
          {description && (
            <TableCellDescription>{selected ? "Selected" : "Shared"}</TableCellDescription>
          )}
        </TableCell>
        <TableCell>
          <TableValue>8 GB</TableValue>
        </TableCell>
      </TableRow>
      <TableRow id={id} hidden={!expanded}>
        <TableCell colSpan={2}>4 GB files, 4 GB backups</TableCell>
      </TableRow>
    </>
  )
}

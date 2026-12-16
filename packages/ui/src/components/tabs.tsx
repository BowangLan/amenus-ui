"use client"

import { useCallback, useState } from "react"
import { Tabs as TabsPrimitive } from "@base-ui/react/tabs"
import { cva, type VariantProps } from "class-variance-authority"
import { useDirection } from "@amenus/ui/components/direction"
import { cn } from "@amenus/ui/lib/utils"

function Tabs({ className, orientation = "horizontal", ...props }: TabsPrimitive.Root.Props) {
  return (
    <TabsPrimitive.Root
      data-slot="tabs"
      orientation={orientation}
      className={cn("group/tabs flex gap-(--ui-space-inline) data-horizontal:flex-col", className)}
      {...props}
    />
  )
}

const tabsListVariants = cva(
  "group/tabs-list inline-flex w-fit items-center justify-center gap-(--ui-space-inline) text-muted-foreground h-fit group-data-vertical/tabs:flex-col data-[variant=line]:rounded-none",
  {
    variants: {
      variant: {
        default: "bg-transparent",
        line: "relative z-0 gap-(--ui-space-detail) bg-transparent",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  },
)

function TabsList({
  className,
  variant = "default",
  bordered,
  children,
  ...props
}: TabsPrimitive.List.Props & { bordered?: boolean } & VariantProps<typeof tabsListVariants>) {
  // Base UI reads offsets during render. Remeasure after the ancestor dir
  // attribute commits, even if the tab sizes stayed the same.
  const direction = useDirection()
  const [layoutDirection, setLayoutDirection] = useState(direction)
  const measureDirection = useCallback(
    (indicator: HTMLSpanElement | null) => {
      if (indicator) setLayoutDirection(direction)
    },
    [direction],
  )
  return (
    <TabsPrimitive.List
      data-slot="tabs-list"
      data-variant={variant}
      className={cn(
        tabsListVariants({ variant }),
        bordered &&
          "justify-start group-data-horizontal/tabs:w-full group-data-horizontal/tabs:border-b-(length:--ui-content-border-width) group-data-horizontal/tabs:border-b-(color:--ui-content-border) group-data-horizontal/tabs:pb-(--ui-space-detail) group-data-vertical/tabs:border-e-(length:--ui-content-border-width) group-data-vertical/tabs:border-e-(color:--ui-content-border) group-data-vertical/tabs:pe-(--ui-space-detail)",
        className,
      )}
      {...props}
    >
      {children}
      {variant === "line" && (
        <TabsPrimitive.Indicator
          ref={measureDirection}
          key={layoutDirection}
          data-slot="tabs-indicator"
          className={cn(
            "pointer-events-none absolute bg-foreground motion-safe:transition-[translate,width,height] duration-200 ease-(--ui-ease-overlay)",
            "group-data-horizontal/tabs:left-0 group-data-horizontal/tabs:h-0.5 group-data-horizontal/tabs:w-(--active-tab-width) group-data-horizontal/tabs:translate-x-(--active-tab-left)",
            "group-data-vertical/tabs:top-0 group-data-vertical/tabs:w-0.5 group-data-vertical/tabs:h-(--active-tab-height) group-data-vertical/tabs:translate-y-(--active-tab-top)",
            bordered
              ? "group-data-horizontal/tabs:-bottom-(--ui-content-border-width) group-data-vertical/tabs:-end-(--ui-content-border-width)"
              : "group-data-horizontal/tabs:-bottom-(--ui-space-detail) group-data-vertical/tabs:-end-(--ui-space-detail)",
          )}
        />
      )}
    </TabsPrimitive.List>
  )
}

function TabsTrigger({ className, ...props }: TabsPrimitive.Tab.Props) {
  return (
    <TabsPrimitive.Tab
      data-slot="tabs-trigger"
      className={cn(
        "ui-tab relative inline-flex shrink-0 items-center justify-center whitespace-nowrap group-data-vertical/tabs:w-full group-data-vertical/tabs:justify-start disabled:pointer-events-none aria-disabled:pointer-events-none [&_svg]:pointer-events-none [&_svg]:shrink-0",
        "group-data-[variant=line]/tabs-list:rounded-md group-data-[variant=line]/tabs-list:data-active:border-transparent group-data-[variant=line]/tabs-list:data-active:bg-transparent group-data-[variant=line]/tabs-list:data-active:shadow-none",
        className,
      )}
      {...props}
    />
  )
}

function TabsContent({ className, ...props }: TabsPrimitive.Panel.Props) {
  return (
    <TabsPrimitive.Panel
      data-slot="tabs-content"
      className={cn("flex-1 text-sm outline-none", className)}
      {...props}
    />
  )
}

export { Tabs, TabsList, TabsTrigger, TabsContent, tabsListVariants }

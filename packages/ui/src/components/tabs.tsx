"use client"

import { useCallback, useState } from "react"
import { Tabs as TabsPrimitive } from "@base-ui/react/tabs"

import { useDirection } from "@amenus/ui/components/direction"
import { cn } from "@amenus/ui/lib/utils"
import type { RecipeVariants } from "@amenus/ui/system/recipes/define"
import { tabsRecipe } from "@amenus/ui/system/recipes/tabs"

function Tabs({ className, orientation = "horizontal", ...props }: TabsPrimitive.Root.Props) {
  return (
    <TabsPrimitive.Root
      data-slot="tabs"
      data-recipe-tabs={orientation}
      orientation={orientation}
      className={cn("group/tabs", className)}
      {...props}
    />
  )
}

type TabsListVariants = RecipeVariants<typeof tabsRecipe>
function tabsListVariants({ className }: TabsListVariants & { className?: string } = {}) {
  return cn("group/tabs-list", className)
}

function TabsList({
  className,
  variant = tabsRecipe.defaults.variant,
  bordered,
  children,
  ...props
}: TabsPrimitive.List.Props & { bordered?: boolean } & TabsListVariants) {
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
      data-bordered={bordered || undefined}
      className={cn(tabsListVariants({ variant }), className)}
      {...props}
    >
      {children}
      {(variant === "line" || variant === "flush") && (
        <TabsPrimitive.Indicator
          ref={measureDirection}
          key={layoutDirection}
          data-slot="tabs-indicator"
        />
      )}
    </TabsPrimitive.List>
  )
}

function TabsTrigger({ className, ...props }: TabsPrimitive.Tab.Props) {
  return (
    <TabsPrimitive.Tab data-slot="tabs-trigger" className={cn("ui-tab", className)} {...props} />
  )
}

function TabsContent({ className, ...props }: TabsPrimitive.Panel.Props) {
  return <TabsPrimitive.Panel data-slot="tabs-content" className={className} {...props} />
}

export { Tabs, TabsList, TabsTrigger, TabsContent, tabsListVariants }

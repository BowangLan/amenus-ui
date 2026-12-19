import * as React from "react"
import { mergeProps } from "@base-ui/react/merge-props"
import { useRender } from "@base-ui/react/use-render"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "@amenus/ui/lib/utils"

import { Separator } from "@amenus/ui/components/separator"

function ItemGroup({
  className,
  render,
  inset,
  ...props
}: useRender.ComponentProps<"div"> & { inset?: boolean }) {
  return useRender({
    defaultTagName: "div",
    render,
    state: { slot: "item-group" },
    props: {
      role: "list",
      className: cn(
        "group/item-group flex w-full flex-col gap-0.5",
        inset && "p-(--ui-space-tight)",
        className,
      ),
      ...props,
    },
  })
}

function ItemSeparator({ className, ...props }: React.ComponentProps<typeof Separator>) {
  return (
    <Separator
      data-slot="item-separator"
      orientation="horizontal"
      className={cn("my-0", className)}
      {...props}
    />
  )
}

const itemVariants = cva(
  "ui-item group/item flex w-full flex-wrap items-center rounded-lg border text-sm outline-none focus-visible:border-ring focus-visible:ring-1 focus-visible:ring-ring",
  {
    variants: {
      variant: {
        default: "border-transparent",

        outline: "border-border",
        muted: "border-transparent ui-item-muted",
      },
      interactive: { true: "ui-interactive-row" },
      size: {
        flush: "min-w-0 flex-nowrap gap-0 rounded-md border-0 p-0 data-[selected=true]:bg-selected",
        compact:
          "ui-compact-row flex-nowrap gap-(--ui-space-row) py-0.5 [&:is(label)]:cursor-(--ui-cursor) [&:is(label)]:select-none",
        default:
          "min-h-(--ui-row-height) gap-(--ui-space-inline) px-(--ui-space-section) py-(--ui-space-tight)",
        sm: "min-h-(--ui-section-height) gap-(--ui-space-inline) px-(--ui-space-group) py-(--ui-space-detail) [--ui-item-media-size:--spacing(8)]",
        xs: "min-h-(--ui-control) gap-(--ui-space-tight) px-(--ui-space-row) py-0.5 [--ui-item-content-gap:0px] [--ui-item-media-size:--spacing(6)] in-data-[slot=dropdown-menu-content]:p-0 in-data-[slot=menu-content]:p-0",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
)

function Item({
  className,
  variant = "default",
  interactive,
  size = "default",
  render,
  ...props
}: useRender.ComponentProps<"div"> & VariantProps<typeof itemVariants>) {
  return useRender({
    defaultTagName: "div",
    props: mergeProps<"div">(
      {
        className: cn(itemVariants({ variant, interactive, size, className })),
      },
      props,
    ),
    render,
    state: {
      slot: "item",
      variant,
      size,
    },
  })
}

const itemMediaVariants = cva(
  "flex shrink-0 items-center justify-center gap-(--ui-space-inline) [:has([data-slot=item-description])>&]:translate-y-0.5 [:has([data-slot=item-description])>&]:self-start [&_svg]:pointer-events-none",
  {
    variants: {
      variant: {
        default: "bg-transparent",
        icon: "[&_svg:not([class*='size-'])]:size-4",
        image:
          "size-(--ui-item-media-size,--spacing(10)) overflow-hidden rounded-sm [&_img]:size-full [&_img]:object-cover",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  },
)

function ItemMedia({
  className,
  variant = "default",
  ...props
}: React.ComponentProps<"div"> & VariantProps<typeof itemMediaVariants>) {
  return (
    <div
      data-slot="item-media"
      data-variant={variant}
      className={cn(itemMediaVariants({ variant, className }))}
      {...props}
    />
  )
}

function ItemContent({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="item-content"
      className={cn(
        "flex min-w-0 flex-1 flex-col gap-(--ui-item-content-gap,var(--ui-space-detail)) [&+[data-slot=item-content]]:flex-none",
        className,
      )}
      {...props}
    />
  )
}

function ItemTitle({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="item-title"
      className={cn(
        "[display:var(--ui-item-title-display,flex)] w-fit items-center gap-(--ui-space-inline) overflow-hidden text-sm leading-normal [font-weight:var(--ui-item-title-weight,var(--font-weight-medium))] underline-offset-4 [-webkit-box-orient:vertical] [-webkit-line-clamp:1]",
        className,
      )}
      {...props}
    />
  )
}

function ItemDescription({ className, ...props }: React.ComponentProps<"p">) {
  return (
    <p
      data-slot="item-description"
      className={cn(
        "line-clamp-(--ui-item-description-lines,2) text-left text-xs leading-normal font-normal text-muted-foreground [&>a]:underline [&>a]:underline-offset-4 [&>a:hover]:text-primary",
        className,
      )}
      {...props}
    />
  )
}

function ItemActions({
  className,
  reveal,
  ...props
}: React.ComponentProps<"div"> & { reveal?: boolean }) {
  return (
    <div
      data-slot="item-actions"
      className={cn(
        "flex items-center gap-(--ui-space-inline)",
        reveal &&
          "me-0.5 [@media(hover:hover)]:opacity-0 group-hover/item:opacity-100 group-focus-within/item:opacity-100 has-aria-pressed:opacity-100",
        className,
      )}
      {...props}
    />
  )
}

function ItemHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="item-header"
      className={cn(
        "flex basis-full items-center justify-between gap-(--ui-space-inline)",
        className,
      )}
      {...props}
    />
  )
}

function ItemFooter({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="item-footer"
      className={cn(
        "flex basis-full items-center justify-between gap-(--ui-space-inline)",
        className,
      )}
      {...props}
    />
  )
}

function ItemTaskLabel({ className, ...props }: React.ComponentProps<"span">) {
  return (
    <span
      data-slot="item-task-label"
      className={cn(
        "decoration-muted-foreground/60 peer-data-checked:text-muted-foreground peer-data-checked:line-through",
        className,
      )}
      {...props}
    />
  )
}

function TimelineItem({ className, ...props }: React.ComponentProps<"li">) {
  return (
    <li
      data-slot="timeline-item"
      className={cn(
        "relative flex gap-(--ui-space-group) pb-(--ui-space-section) last:pb-0 not-last:before:absolute not-last:before:start-2 not-last:before:top-6 not-last:before:bottom-1 not-last:before:border-s not-last:before:border-dashed [&>svg]:mt-0.5 [&>svg]:size-4 [&>svg]:shrink-0 [&>svg]:text-muted-foreground",
        className,
      )}
      {...props}
    />
  )
}

const iconTones = {
  neutral: "text-icon",
  success: "text-success",
  warning: "text-warning",
  danger: "text-destructive",
  primary: "text-chart-1",
  secondary: "text-chart-2",
}

function ItemButton({
  className,
  tone,
  ...props
}: React.ComponentProps<"button"> & { tone?: keyof typeof iconTones }) {
  return (
    <button
      type="button"
      data-slot="item-button"
      className={cn(
        "ui-compact-row flex min-w-0 flex-1 cursor-(--ui-cursor) items-center gap-(--ui-space-inline) rounded-md text-start text-sm outline-none aria-pressed:font-medium focus-visible:ring-1 focus-visible:ring-ring [&>svg]:size-4 [&>svg]:shrink-0 [&>span]:truncate",
        "in-data-[slot=item]:pe-0 not-in-data-[slot=item]:hover:bg-(--ui-row-hover) aria-[current=page]:bg-sidebar-accent aria-[current=page]:text-sidebar-accent-foreground",
        tone && iconTones[tone],
        tone && "[&>span]:text-foreground",
        className,
      )}
      {...props}
    />
  )
}

function Timeline({ className, ...props }: React.ComponentProps<"ol">) {
  return (
    <ol
      data-slot="timeline"
      className={cn("overflow-y-auto overscroll-contain p-(--ui-space-section)", className)}
      {...props}
    />
  )
}

export {
  Timeline,
  ItemButton,
  TimelineItem,
  ItemTaskLabel,
  Item,
  ItemMedia,
  ItemContent,
  ItemActions,
  ItemGroup,
  ItemSeparator,
  ItemTitle,
  ItemDescription,
  ItemHeader,
  ItemFooter,
}

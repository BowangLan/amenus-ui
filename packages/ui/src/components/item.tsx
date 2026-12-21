import * as React from "react"
import { mergeProps } from "@base-ui/react/merge-props"
import { useRender } from "@base-ui/react/use-render"
import type { RecipeVariants } from "@amenus/ui/system/recipes/define"
import { itemRecipe } from "@amenus/ui/system/recipes/item"
import { cn } from "@amenus/ui/lib/utils"

import { Separator } from "@amenus/ui/components/separator"

/**
 * `columns` is a grid-template-columns value. Each row's children become cells on
 * these shared tracks, so cells line up across rows even when sized `auto`.
 */
function ItemGroup({
  className,
  render,
  inset,
  columns,
  style,
  ...props
}: useRender.ComponentProps<"div"> & { inset?: boolean; columns?: string }) {
  return useRender({
    defaultTagName: "div",
    render,
    state: { slot: "item-group", inset },
    props: {
      role: "list",
      className: cn("group/item-group", className),
      "data-columns": columns ? "" : undefined,
      style: columns ? ({ "--ui-item-columns": columns, ...style } as React.CSSProperties) : style,
      ...props,
    },
  })
}

function ItemSeparator({ className, ...props }: React.ComponentProps<typeof Separator>) {
  return (
    <Separator
      data-slot="item-separator"
      orientation="horizontal"
      className={className}
      {...props}
    />
  )
}

function Item({
  className,
  variant = itemRecipe.defaults.variant,
  interactive,
  size = itemRecipe.defaults.size,
  render,
  ...props
}: useRender.ComponentProps<"div"> &
  Pick<RecipeVariants<typeof itemRecipe>, "variant" | "size"> & { interactive?: boolean | null }) {
  return useRender({
    defaultTagName: "div",
    props: mergeProps<"div">(
      {
        className: cn(
          "ui-item group/item",
          interactive && "ui-interactive-row",
          size === "compact" && "ui-compact-row",
          className,
        ),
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

function ItemMedia({
  className,
  variant = itemRecipe.defaults.mediaVariant,
  ...props
}: React.ComponentProps<"div"> & { variant?: RecipeVariants<typeof itemRecipe>["mediaVariant"] }) {
  return (
    <div
      data-slot="item-media"
      data-variant={variant ?? undefined}
      className={className}
      {...props}
    />
  )
}

function ItemContent({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="item-content" className={className} {...props} />
}

function ItemTitle({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="item-title" className={className} {...props} />
}

function ItemDescription({ className, ...props }: React.ComponentProps<"p">) {
  return <p data-slot="item-description" className={className} {...props} />
}

function ItemActions({
  className,
  reveal,
  ...props
}: React.ComponentProps<"div"> & { reveal?: boolean }) {
  return <div data-slot="item-actions" data-reveal={reveal} className={className} {...props} />
}

/** Unread dot; place it inside `ItemMedia` so it sits in the row's leading gutter. */
function ItemIndicator({
  className,
  label = "Unread",
  ...props
}: React.ComponentProps<"span"> & { label?: string }) {
  return (
    <span data-slot="item-indicator" className={className} {...props}>
      <span className="sr-only">{label}</span>
    </span>
  )
}

/** A quoted reference, such as the page a comment was left on. */
function ItemQuote({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="item-quote" className={className} {...props} />
}

function ItemMention({ className, ...props }: React.ComponentProps<"span">) {
  return <span data-slot="item-mention" className={className} {...props} />
}

function ItemHeader({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="item-header" className={className} {...props} />
}

function ItemFooter({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="item-footer" className={className} {...props} />
}

function ItemTaskLabel({ className, ...props }: React.ComponentProps<"span">) {
  return <span data-slot="item-task-label" className={className} {...props} />
}

function TimelineItem({ className, ...props }: React.ComponentProps<"li">) {
  return <li data-slot="timeline-item" className={className} {...props} />
}

function ItemButton({
  className,
  tone,
  ...props
}: React.ComponentProps<"button"> & Pick<RecipeVariants<typeof itemRecipe>, "tone">) {
  return (
    <button
      type="button"
      data-slot="item-button"
      data-recipe-item-button=""
      data-tone={tone ?? undefined}
      className={cn("ui-compact-row", className)}
      {...props}
    />
  )
}

function Timeline({ className, ...props }: React.ComponentProps<"ol">) {
  return <ol data-slot="timeline" className={className} {...props} />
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
  ItemIndicator,
  ItemMention,
  ItemQuote,
}

import * as React from "react"
import { mergeProps } from "@base-ui/react/merge-props"
import { useRender } from "@base-ui/react/use-render"
import type { RecipeVariants } from "@amenus/ui/system/recipes/define"
import { bubbleRecipe } from "@amenus/ui/system/recipes/conversation"
import { cn } from "@amenus/ui/lib/utils"

function BubbleGroup({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="bubble-group" className={className} {...props} />
}

function Bubble({
  variant = bubbleRecipe.defaults.variant,
  align = variant === "outgoing" ? "end" : "start",
  className,
  ...props
}: React.ComponentProps<"div"> &
  Pick<RecipeVariants<typeof bubbleRecipe>, "variant"> & {
    align?: "start" | "end"
  }) {
  return (
    <div
      data-slot="bubble"
      data-variant={variant ?? undefined}
      data-align={align}
      className={cn(
        "group/bubble ui-bubble",
        {
          "ui-outgoing": variant === "default" || variant === "outgoing",
          "ui-incoming": variant === "incoming",
          "ui-bubble-tinted": variant === "tinted",
          "ui-bubble-danger": variant === "destructive",
        },
        className,
      )}
      {...props}
    />
  )
}

function BubbleContent({ className, render, ...props }: useRender.ComponentProps<"div">) {
  return useRender({
    defaultTagName: "div",
    props: mergeProps<"div">(
      {
        className: cn("ui-bubble-content", className),
      },
      props,
    ),
    render,
    state: {
      slot: "bubble-content",
    },
  })
}

function BubbleReactions({
  side = bubbleRecipe.defaults.side,
  align = bubbleRecipe.defaults.reactionAlign,
  className,
  ...props
}: React.ComponentProps<"div"> & {
  align?: "start" | "end"
  side?: "top" | "bottom"
}) {
  return (
    <div
      data-slot="bubble-reactions"
      data-align={align}
      data-side={side}
      className={className}
      {...props}
    />
  )
}

export { BubbleGroup, Bubble, BubbleContent, BubbleReactions }

import * as React from "react"
import { mergeProps } from "@base-ui/react/merge-props"
import { useRender } from "@base-ui/react/use-render"
import type { RecipeVariants } from "@amenus/ui/system/recipes/define"
import { attachmentRecipe } from "@amenus/ui/system/recipes/attachment"
import { cn } from "@amenus/ui/lib/utils"

import { Button } from "@amenus/ui/components/button"

function Attachment({
  className,
  state = "done",
  size = attachmentRecipe.defaults.size,
  orientation = attachmentRecipe.defaults.orientation,
  ...props
}: React.ComponentProps<"div"> &
  Pick<RecipeVariants<typeof attachmentRecipe>, "size" | "orientation"> & {
    state?: "idle" | "uploading" | "processing" | "error" | "done"
  }) {
  return (
    <div
      data-slot="attachment"
      data-state={state}
      data-size={size ?? undefined}
      data-orientation={orientation ?? undefined}
      className={cn("group/attachment", className)}
      {...props}
    />
  )
}

function AttachmentMedia({
  className,
  variant = attachmentRecipe.defaults.mediaVariant,
  ...props
}: React.ComponentProps<"div"> & {
  variant?: RecipeVariants<typeof attachmentRecipe>["mediaVariant"]
}) {
  return (
    <div
      data-slot="attachment-media"
      data-variant={variant ?? undefined}
      className={className}
      {...props}
    />
  )
}

function AttachmentContent({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="attachment-content" className={className} {...props} />
}

function AttachmentTitle({ className, ...props }: React.ComponentProps<"span">) {
  return (
    <span
      data-slot="attachment-title"
      className={cn(
        "group-data-[state=processing]/attachment:shimmer group-data-[state=uploading]/attachment:shimmer",
        className,
      )}
      {...props}
    />
  )
}

function AttachmentDescription({ className, ...props }: React.ComponentProps<"span">) {
  return <span data-slot="attachment-description" className={className} {...props} />
}

function AttachmentActions({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="attachment-actions" className={className} {...props} />
}

function AttachmentAction({
  className,
  variant,
  size = "icon-xs",
  ...props
}: React.ComponentProps<typeof Button>) {
  return (
    <Button
      data-slot="attachment-action"
      variant={variant ?? "ghost"}
      size={size}
      className={className}
      {...props}
    />
  )
}

function AttachmentTrigger({
  className,
  render,
  type,
  ...props
}: useRender.ComponentProps<"button">) {
  return useRender({
    defaultTagName: "button",
    props: mergeProps<"button">(
      {
        type: render ? type : (type ?? "button"),
        className,
      },
      props,
    ),
    render,
    state: {
      slot: "attachment-trigger",
    },
  })
}

function AttachmentGroup({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="attachment-group" className={cn("scroll-fade-x", className)} {...props} />
}

export {
  Attachment,
  AttachmentGroup,
  AttachmentMedia,
  AttachmentContent,
  AttachmentTitle,
  AttachmentDescription,
  AttachmentActions,
  AttachmentAction,
  AttachmentTrigger,
}

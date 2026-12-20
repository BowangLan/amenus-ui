import * as React from "react"
import type { VariantProps } from "class-variance-authority"
import { cn } from "@amenus/ui/lib/utils"

import { badgeVariants } from "@amenus/ui/components/badge"

/** A file chip built on the badge recipe. Put a leading icon or `Spinner` directly inside it. */
function Attachment({
  className,
  variant = "outline",
  intent,
  ...props
}: React.ComponentProps<"div"> & VariantProps<typeof badgeVariants>) {
  return (
    <div
      data-slot="attachment"
      className={cn(badgeVariants({ variant, intent }), className)}
      {...props}
    />
  )
}

function AttachmentTitle({ className, ...props }: React.ComponentProps<"span">) {
  return <span data-slot="attachment-title" className={className} {...props} />
}

function AttachmentAction({
  className,
  type = "button",
  ...props
}: React.ComponentProps<"button">) {
  return (
    <button
      data-slot="attachment-action"
      data-icon="inline-end"
      type={type}
      className={className}
      {...props}
    />
  )
}

function AttachmentGroup({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="attachment-group" className={cn("scroll-fade-x", className)} {...props} />
}

export { Attachment, AttachmentGroup, AttachmentTitle, AttachmentAction }

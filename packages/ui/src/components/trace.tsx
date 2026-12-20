import * as React from "react"
import { cn } from "@amenus/ui/lib/utils"

import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@amenus/ui/components/collapsible"
import { ChevronRight as ChevronRightIcon } from "@amenus/ui/lib/icons"

function Trace({
  className,
  variant,
  ...props
}: React.ComponentProps<"div"> & { variant?: "default" | "steps" }) {
  return (
    <div
      data-slot="trace"
      className={cn(variant === "steps" && "ui-steps", className)}
      {...props}
    />
  )
}

function TraceLine({
  className,
  status,
  ...props
}: React.ComponentProps<"span"> & {
  status?: "success" | "running" | "error" | "pending"
}) {
  return <span data-slot="trace-line" data-status={status} className={className} {...props} />
}

function TraceIcon({ className, ...props }: React.ComponentProps<"span">) {
  return <span data-slot="trace-icon" aria-hidden="true" className={className} {...props} />
}

function TraceTitle({ className, ...props }: React.ComponentProps<"span">) {
  return <span data-slot="trace-title" className={className} {...props} />
}

function TraceDescription({ className, ...props }: React.ComponentProps<"span">) {
  return <span data-slot="trace-description" className={className} {...props} />
}

function TraceCollapsible({
  className,
  ...props
}: Omit<React.ComponentProps<typeof Collapsible>, "open"> &
  (
    | { open?: undefined }
    | {
        open: boolean
        onOpenChange: NonNullable<React.ComponentProps<typeof Collapsible>["onOpenChange"]>
      }
  )) {
  return <Collapsible data-slot="trace-collapsible" className={className} {...props} />
}

function TraceCollapsibleTrigger({
  className,
  children,
  ...props
}: React.ComponentProps<typeof CollapsibleTrigger>) {
  return (
    <CollapsibleTrigger data-slot="trace-collapsible-trigger" className={className} {...props}>
      {children}
      <TraceIcon>
        <ChevronRightIcon />
      </TraceIcon>
    </CollapsibleTrigger>
  )
}

function TraceCollapsibleContent({
  className,
  children,
  ...props
}: React.ComponentProps<typeof CollapsibleContent>) {
  return (
    <CollapsibleContent data-slot="trace-collapsible-content" {...props}>
      <div
        data-slot="trace-collapsible-content-inner"
        className={typeof className === "string" ? className : undefined}
      >
        {children}
      </div>
    </CollapsibleContent>
  )
}

function TraceRow({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="trace-row" className={cn("ui-compact-row", className)} {...props} />
}

export {
  TraceRow,
  Trace,
  TraceLine,
  TraceIcon,
  TraceTitle,
  TraceDescription,
  TraceCollapsible,
  TraceCollapsibleTrigger,
  TraceCollapsibleContent,
}

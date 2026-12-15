import * as React from "react"
import { cn } from "@amenus/ui/lib/utils"

function Card({
  className,
  variant,
  size = "default",
  ...props
}: React.ComponentProps<"div"> & {
  size?: "default" | "sm"
  variant?: "flush" | "centered" | "list"
}) {
  return (
    <div
      data-slot="card"
      data-variant={variant}
      data-size={size}
      className={cn(
        "group/card ui-card flex min-w-0 flex-col gap-(--card-spacing) overflow-hidden py-(--card-spacing) text-sm [--card-spacing:--spacing(4)] has-data-[slot=card-footer]:pb-0 has-[>img:first-child]:pt-0 data-[size=sm]:[--card-spacing:--spacing(3)] data-[size=sm]:has-data-[slot=card-footer]:pb-0 *:[img:first-child]:rounded-t-[inherit] *:[img:last-child]:rounded-b-[inherit]",
        variant === "flush" && "gap-0 py-0",
        variant === "list" && "gap-2 p-2",
        variant === "centered" && "items-center gap-5 px-5 py-6 text-center",
        className,
      )}
      {...props}
    />
  )
}

function CardHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-header"
      className={cn(
        "group/card-header group-data-[variant=flush]/card:p-(--card-spacing) group-data-[variant=centered]/card:w-full group-data-[variant=centered]/card:gap-1.5 group-data-[variant=centered]/card:px-0 @container/card-header grid min-w-0 auto-rows-min items-start gap-x-3 gap-y-1 rounded-t-[inherit] px-(--card-spacing) has-data-[slot=card-action]:grid-cols-[minmax(0,1fr)_auto] has-data-[slot=card-description]:grid-rows-[auto_auto] [.border-b]:pb-(--card-spacing)",
        className,
      )}
      {...props}
    />
  )
}

function CardTitle({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-title"
      className={cn(
        "min-w-0 text-[length:calc(var(--ui-text)+0.125rem)] leading-snug font-semibold tracking-[-0.015em] text-balance wrap-anywhere group-data-[size=sm]/card:text-sm group-data-[variant=centered]/card:text-lg",
        className,
      )}
      {...props}
    />
  )
}

function CardDescription({
  className,
  size,
  ...props
}: React.ComponentProps<"div"> & { size?: "sm" | "default" }) {
  return (
    <div
      data-slot="card-description"
      className={cn(
        "text-sm text-pretty text-muted-foreground group-data-[variant=centered]/card:text-balance [&>svg]:size-3.5 group-data-[size=sm]/card:text-xs",
        size === "sm" && "text-xs",
        className,
      )}
      {...props}
    />
  )
}

function CardAction({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-action"
      className={cn("col-start-2 row-span-2 row-start-1 self-start justify-self-end", className)}
      {...props}
    />
  )
}

function CardContent({
  className,
  flush,
  ...props
}: React.ComponentProps<"div"> & { flush?: boolean }) {
  return (
    <div
      data-slot="card-content"
      className={cn(
        "min-w-0 px-(--card-spacing) group-data-[variant=list]/card:px-2 group-data-[variant=list]/card:pb-1",
        flush && "px-0",
        className,
      )}
      {...props}
    />
  )
}

function CardFooter({
  className,
  plain,
  ...props
}: React.ComponentProps<"div"> & { plain?: boolean }) {
  return (
    <div
      data-slot="card-footer"
      className={cn(
        "flex items-center rounded-b-[inherit] border-t bg-muted/50 px-(--card-spacing) py-3",
        plain && "bg-transparent py-2.5",
        className,
      )}
      {...props}
    />
  )
}

function CardMeta({ className, ...props }: React.ComponentProps<"span">) {
  return (
    <span
      data-slot="card-meta"
      className={cn(
        "text-xs text-muted-foreground tabular-nums [&_strong]:font-medium [&_strong]:text-foreground [&_[role=alert]]:text-destructive",
        className,
      )}
      {...props}
    />
  )
}

function CardStatus({
  className,
  success,
  ...props
}: React.ComponentProps<"output"> & { success?: boolean }) {
  return (
    <output
      data-slot="card-status"
      className={cn(
        "flex items-center gap-1.5 text-xs text-muted-foreground tabular-nums [&>svg]:size-3.5",
        success && "[&>svg]:size-4 [&>svg]:text-(color:--success)",
        className,
      )}
      {...props}
    />
  )
}

function CardToolbar({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-toolbar"
      className={cn("flex items-center gap-2 border-b py-2 ps-(--card-spacing) pe-2", className)}
      {...props}
    />
  )
}

function CardMetrics({ className, ...props }: React.ComponentProps<"dl">) {
  return (
    <dl
      data-slot="card-metrics"
      className={cn("grid auto-cols-fr grid-flow-col divide-x tabular-nums", className)}
      {...props}
    />
  )
}

function CardMetric({
  label,
  children,
  ...props
}: React.ComponentProps<"div"> & { label: React.ReactNode }) {
  return (
    <div
      data-slot="card-metric"
      className="grid gap-1 not-first:ps-[var(--card-spacing,1rem)]"
      {...props}
    >
      <dt className="text-xs text-muted-foreground">{label}</dt>
      <dd className="text-xl font-semibold tracking-tight">{children}</dd>
    </div>
  )
}

function CardResult({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-result"
      className={cn(
        "grid justify-items-center gap-4 py-3 text-center [&>svg]:size-9 [&>svg]:stroke-[1.5] [&>svg]:text-(color:--success)",
        className,
      )}
      {...props}
    />
  )
}

export {
  CardResult,
  CardMetrics,
  CardMetric,
  CardMeta,
  CardStatus,
  CardToolbar,
  Card,
  CardHeader,
  CardFooter,
  CardTitle,
  CardAction,
  CardDescription,
  CardContent,
}

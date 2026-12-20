import * as React from "react"
import { cn } from "@amenus/ui/lib/utils"
import type { RecipeVariants } from "@amenus/ui/system/recipes/define"
import { cardRecipe } from "@amenus/ui/system/recipes/card"

function Card({
  className,
  variant,
  size = cardRecipe.defaults.size,
  ...props
}: React.ComponentProps<"div"> & RecipeVariants<typeof cardRecipe>) {
  return (
    <div
      data-slot="card"
      data-variant={variant ?? undefined}
      data-size={size ?? undefined}
      className={cn("group/card ui-card", className)}
      {...props}
    />
  )
}

function CardHeader({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="card-header" className={cn("group/card-header", className)} {...props} />
}

function CardTitle({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="card-title" className={className} {...props} />
}

function CardDescription({
  className,
  size,
  ...props
}: React.ComponentProps<"div"> & { size?: "sm" | "default" }) {
  return <div data-slot="card-description" data-size={size} className={className} {...props} />
}

function CardAction({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="card-action" className={className} {...props} />
}

function CardContent({
  className,
  flush,
  ...props
}: React.ComponentProps<"div"> & { flush?: boolean }) {
  return <div data-slot="card-content" data-flush={flush} className={className} {...props} />
}

function CardFooter({
  className,
  plain,
  ...props
}: React.ComponentProps<"div"> & { plain?: boolean }) {
  return <div data-slot="card-footer" data-plain={plain} className={className} {...props} />
}

function CardMeta({ className, ...props }: React.ComponentProps<"span">) {
  return <span data-slot="card-meta" className={className} {...props} />
}

function CardStatus({
  className,
  success,
  ...props
}: React.ComponentProps<"output"> & { success?: boolean }) {
  return <output data-slot="card-status" data-success={success} className={className} {...props} />
}

function CardToolbar({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="card-toolbar" className={className} {...props} />
}

function CardMetrics({ className, ...props }: React.ComponentProps<"dl">) {
  return <dl data-slot="card-metrics" className={className} {...props} />
}

function CardMetric({
  label,
  children,
  ...props
}: React.ComponentProps<"div"> & { label: React.ReactNode }) {
  return (
    <div data-slot="card-metric" {...props}>
      <dt>{label}</dt>
      <dd>{children}</dd>
    </div>
  )
}

function CardResult({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="card-result" className={className} {...props} />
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

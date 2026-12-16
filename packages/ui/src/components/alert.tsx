import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "@amenus/ui/lib/utils"
import { intents } from "@amenus/ui/lib/foundation"

const alertVariants = cva(
  "group/alert relative grid w-full gap-0.5 ui-alert border text-left text-sm has-data-[slot=alert-action]:relative has-data-[slot=alert-action]:pr-18 has-[>svg]:grid-cols-[auto_1fr] has-[>svg]:gap-x-(--ui-alert-gap) *:[svg]:row-span-2 *:[svg]:translate-y-0.5 *:[svg]:text-current *:[svg:not([class*='size-'])]:size-3.5",
  {
    variants: {
      intent: intents,
      variant: { default: "", destructive: "ui-danger" },
    },
    defaultVariants: {
      variant: "default",
    },
  },
)

function Alert({
  className,
  intent,
  variant,
  ...props
}: React.ComponentProps<"div"> & VariantProps<typeof alertVariants>) {
  return (
    <div
      data-slot="alert"
      role="alert"
      className={cn(alertVariants({ variant, intent }), className)}
      {...props}
    />
  )
}

function AlertTitle({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="alert-title"
      className={cn(
        "font-medium text-balance group-has-[>svg]/alert:col-start-2 [&_a]:underline [&_a]:decoration-current/40 [&_a:hover]:decoration-current [&_a]:underline-offset-4 [&_a]:hover:text-foreground",
        className,
      )}
      {...props}
    />
  )
}

function AlertDescription({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="alert-description"
      className={cn(
        "text-xs wrap-anywhere text-balance md:text-pretty [&_a]:underline [&_a]:decoration-current/40 [&_a:hover]:decoration-current [&_a]:underline-offset-4 [&_a]:hover:text-foreground [&_p:not(:last-child)]:mb-4",
        className,
      )}
      {...props}
    />
  )
}

function AlertAction({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div data-slot="alert-action" className={cn("absolute top-2 right-2", className)} {...props} />
  )
}

export { Alert, AlertTitle, AlertDescription, AlertAction }

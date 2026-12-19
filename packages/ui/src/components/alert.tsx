import * as React from "react"
import { cn } from "@amenus/ui/lib/utils"
import { intents } from "@amenus/ui/system/recipes/hooks"

import type { RecipeVariants } from "@amenus/ui/system/recipes/define"
import type { alertRecipe } from "@amenus/ui/system/recipes/alert"

function Alert({
  className,
  intent,
  variant,
  ...props
}: React.ComponentProps<"div"> &
  RecipeVariants<typeof alertRecipe> & { intent?: keyof typeof intents | null }) {
  return (
    <div
      data-slot="alert"
      role="alert"
      data-variant={variant ?? undefined}
      className={cn(
        "ui-alert",
        variant === "destructive" && "ui-danger",
        intent && intents[intent],
        className,
      )}
      {...props}
    />
  )
}

function AlertTitle({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="alert-title" className={className} {...props} />
}

function AlertDescription({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="alert-description" className={className} {...props} />
}

function AlertAction({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="alert-action" className={className} {...props} />
}

export { Alert, AlertTitle, AlertDescription, AlertAction }

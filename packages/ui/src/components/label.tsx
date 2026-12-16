"use client"

import * as React from "react"
import { cn } from "@amenus/ui/lib/utils"

function Label({
  className,
  htmlFor,
  variant,
  ...props
}: React.ComponentProps<"label"> & { variant?: "default" | "row" | "choice" | "heading" }) {
  return (
    <label
      data-slot="label"
      htmlFor={htmlFor}
      className={cn(
        "flex items-center gap-(--ui-space-inline) text-sm leading-normal font-medium select-none group-data-[disabled=true]:pointer-events-none group-data-[disabled=true]:opacity-50 peer-disabled:cursor-not-allowed peer-disabled:opacity-50",
        variant === "row" &&
          "ui-interactive-row ui-compact-row cursor-(--ui-cursor) gap-(--ui-space-row) rounded-md [&>svg]:size-(--ui-item-icon) [&>svg]:text-muted-foreground [&>[data-slot=switch]]:ms-auto",
        variant === "choice" &&
          "ui-interactive-row min-h-(--ui-section-height) cursor-(--ui-cursor) rounded-(--ui-field-radius) border px-(--ui-space-group) has-data-checked:border-(--ui-radio-selected)",
        variant === "heading" &&
          "text-[length:calc(var(--ui-text)+0.125rem)] font-semibold tracking-tight [&>svg]:size-(--ui-item-icon) [&>svg]:text-muted-foreground",
        className,
      )}
      {...props}
    />
  )
}

export { Label }

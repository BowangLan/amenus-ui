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
      data-variant={variant}
      className={cn(
        variant === "row" && "ui-interactive-row ui-compact-row",
        variant === "choice" && "ui-interactive-row",
        className,
      )}
      {...props}
    />
  )
}

export { Label }

import * as React from "react"
import { cn } from "@amenus/ui/lib/utils"

function Textarea({
  className,
  variant,
  ...props
}: React.ComponentProps<"textarea"> & { variant?: "default" | "editor" }) {
  return (
    <textarea
      data-slot="textarea"
      data-variant={variant}
      className={cn("ui-entry ui-field-text", className)}
      {...props}
    />
  )
}

export { Textarea }

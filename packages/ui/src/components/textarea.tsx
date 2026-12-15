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
      className={cn(
        "ui-entry ui-field-text flex field-sizing-content min-h-16 w-full py-2 disabled:cursor-not-allowed disabled:bg-input/50 disabled:opacity-50",
        variant === "editor" && "max-h-64 min-w-0 resize-y p-2 leading-normal underline-offset-2",
        className,
      )}
      {...props}
    />
  )
}

export { Textarea }

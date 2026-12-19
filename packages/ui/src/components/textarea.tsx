import * as React from "react"

function Textarea({
  className,
  variant,
  ...props
}: React.ComponentProps<"textarea"> & { variant?: "default" | "editor" }) {
  return <textarea data-slot="textarea" data-variant={variant} className={className} {...props} />
}

export { Textarea }

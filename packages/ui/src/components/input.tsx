import * as React from "react"
import { Input as InputPrimitive } from "@base-ui/react/input"
import { cn } from "@amenus/ui/lib/utils"
import { fieldVariants, type FieldSize } from "@amenus/ui/system/recipes/hooks"

type InputProps = Omit<React.ComponentProps<"input">, "size"> & { size?: FieldSize | number }

function Input({ className, type, size, ...props }: InputProps) {
  return (
    <InputPrimitive
      type={type}
      size={typeof size === "number" ? size : undefined}
      data-slot="input"
      className={cn(
        fieldVariants({ size: typeof size === "string" ? size : undefined }),
        "ui-field-text",
        className,
      )}
      {...props}
    />
  )
}

export { Input }

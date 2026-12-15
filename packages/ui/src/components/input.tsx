import * as React from "react"
import { Input as InputPrimitive } from "@base-ui/react/input"
import { cn } from "cn"
import { fieldVariants, type FieldSize } from "@amenus/ui/lib/foundation"

type InputProps = Omit<React.ComponentProps<"input">, "size"> & { size?: FieldSize | number }

function Input({ className, type, size, ...props }: InputProps) {
  return (
    <InputPrimitive
      type={type}
      size={typeof size === "number" ? size : undefined}
      data-slot="input"
      className={cn(
        fieldVariants({ size: typeof size === "string" ? size : undefined }),
        "w-full min-w-0 ui-field-text file:inline-flex file:h-full file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-foreground disabled:pointer-events-none disabled:cursor-not-allowed disabled:bg-input/50 disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-1 aria-invalid:ring-destructive/20",
        className,
      )}
      {...props}
    />
  )
}

export { Input }

import * as React from "react"
import { Input as InputPrimitive } from "@base-ui/react/input"
import { cn } from "@amenus/ui/lib/utils"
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
        "w-full min-w-0 ui-field-text [&:is([type=number],[inputmode=decimal],[inputmode=numeric])]:tabular-nums file:inline-flex file:h-full file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-foreground disabled:pointer-events-none disabled:cursor-not-allowed",
        className,
      )}
      {...props}
    />
  )
}

export { Input }

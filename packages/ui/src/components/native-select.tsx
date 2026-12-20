import * as React from "react"
import { cn } from "@amenus/ui/lib/utils"
import { controlSizes, fieldVariants, type FieldSize } from "@amenus/ui/system/recipes/hooks"
import { ChevronDown as ChevronDownIcon } from "@amenus/ui/lib/icons"

type NativeSelectProps = Omit<React.ComponentProps<"select">, "size"> & {
  size?: FieldSize
}

function NativeSelect({ className, size = "default", ...props }: NativeSelectProps) {
  return (
    <div
      className={cn("group/native-select", controlSizes[size], className)}
      data-slot="native-select-wrapper"
      data-size={size}
    >
      <select
        data-slot="native-select"
        data-size={size}
        className={fieldVariants({ size, surface: "picker" })}
        {...props}
      />
      <ChevronDownIcon
        className="ui-picker-caret"
        aria-hidden="true"
        data-slot="native-select-icon"
      />
    </div>
  )
}

function NativeSelectOption({ className, ...props }: React.ComponentProps<"option">) {
  return <option data-slot="native-select-option" className={className} {...props} />
}

function NativeSelectOptGroup({ className, ...props }: React.ComponentProps<"optgroup">) {
  return <optgroup data-slot="native-select-optgroup" className={className} {...props} />
}

export { NativeSelect, NativeSelectOptGroup, NativeSelectOption }

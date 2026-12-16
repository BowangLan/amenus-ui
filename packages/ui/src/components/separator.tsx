import { Separator as SeparatorPrimitive } from "@base-ui/react/separator"
import { cn } from "@amenus/ui/lib/utils"

function Separator({ className, orientation = "horizontal", ...props }: SeparatorPrimitive.Props) {
  return (
    <SeparatorPrimitive
      data-slot="separator"
      orientation={orientation}
      className={cn(
        "shrink-0 bg-(--ui-content-border) data-horizontal:h-(--ui-content-border-width) data-horizontal:w-full data-vertical:w-(--ui-content-border-width) data-vertical:self-stretch",
        className,
      )}
      {...props}
    />
  )
}

export { Separator }

import { Separator as SeparatorPrimitive } from "@base-ui/react/separator"

function Separator({ className, orientation = "horizontal", ...props }: SeparatorPrimitive.Props) {
  return (
    <SeparatorPrimitive
      data-slot="separator"
      orientation={orientation}
      className={className}
      {...props}
    />
  )
}

export { Separator }

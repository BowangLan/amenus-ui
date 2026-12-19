import { Collapsible as CollapsiblePrimitive } from "@base-ui/react/collapsible"
import { ChevronDown } from "@amenus/ui/lib/icons"
import { cn } from "@amenus/ui/lib/utils"

function Collapsible({ ...props }: CollapsiblePrimitive.Root.Props) {
  return <CollapsiblePrimitive.Root data-slot="collapsible" {...props} />
}

function CollapsibleTrigger({ ...props }: CollapsiblePrimitive.Trigger.Props) {
  return <CollapsiblePrimitive.Trigger data-slot="collapsible-trigger" {...props} />
}

function CollapsibleContent({ ...props }: CollapsiblePrimitive.Panel.Props) {
  return <CollapsiblePrimitive.Panel data-slot="collapsible-content" {...props} />
}

function CollapsibleChevron({ className, ...props }: React.ComponentProps<typeof ChevronDown>) {
  return (
    <ChevronDown
      aria-hidden="true"
      data-slot="collapsible-chevron"
      className={className}
      {...props}
    />
  )
}

function CollapsibleHeading({ children, className, ...props }: React.ComponentProps<"button">) {
  return (
    <CollapsibleTrigger
      data-collapse-heading
      className={cn("ui-interactive-row", className)}
      {...props}
    >
      {children}
      <CollapsibleChevron />
    </CollapsibleTrigger>
  )
}

export {
  CollapsibleChevron,
  CollapsibleHeading,
  Collapsible,
  CollapsibleTrigger,
  CollapsibleContent,
}

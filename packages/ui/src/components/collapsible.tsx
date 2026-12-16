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
      className={cn(
        "ms-auto -rotate-90 rtl:rotate-90 in-[[aria-expanded=true]]:rotate-0 rtl:in-[[aria-expanded=true]]:rotate-0 motion-safe:transition-transform motion-safe:duration-(--ui-feedback-duration)",
        className,
      )}
      {...props}
    />
  )
}

function CollapsibleHeading({ children, className, ...props }: React.ComponentProps<"button">) {
  return (
    <CollapsibleTrigger
      className={cn(
        "ui-interactive-row mb-0.5 flex min-h-(--ui-section-height) w-full cursor-(--ui-cursor) items-center justify-between rounded-lg px-(--ui-space-inline) outline-none focus-visible:ring-1 focus-visible:ring-ring",
        className,
      )}
      {...props}
    >
      {children}
      <CollapsibleChevron className="size-4 text-muted-foreground" />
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

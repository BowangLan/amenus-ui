import { Accordion as AccordionPrimitive } from "@base-ui/react/accordion"
import { cn } from "@amenus/ui/lib/utils"
import { ChevronDown as ChevronDownIcon } from "@amenus/ui/lib/icons"

function Accordion({
  className,
  compact,
  ...props
}: AccordionPrimitive.Root.Props & { compact?: boolean }) {
  return (
    <AccordionPrimitive.Root
      data-slot="accordion"
      data-compact={compact || undefined}
      className={cn("group/accordion flex w-full flex-col", className)}
      {...props}
    />
  )
}

function AccordionItem({ className, ...props }: AccordionPrimitive.Item.Props) {
  return (
    <AccordionPrimitive.Item
      data-slot="accordion-item"
      className={cn(
        "not-last:border-b-(length:--ui-content-border-width) not-last:border-b-(color:--ui-content-border)",
        className,
      )}
      {...props}
    />
  )
}

function AccordionTrigger({ className, children, ...props }: AccordionPrimitive.Trigger.Props) {
  return (
    <AccordionPrimitive.Header className="flex">
      <AccordionPrimitive.Trigger
        data-slot="accordion-trigger"
        className={cn(
          "group/accordion-trigger relative flex flex-1 group-data-compact/accordion:-mx-(--ui-space-inline) group-data-compact/accordion:gap-(--ui-space-inline) group-data-compact/accordion:rounded-(--ui-navigation-radius) group-data-compact/accordion:py-0.5 group-data-compact/accordion:text-start items-center justify-between rounded-lg border border-transparent px-(--ui-space-inline) py-(--ui-space-tight) text-left text-sm font-medium transition-colors outline-none hover:bg-accent focus-visible:border-ring focus-visible:ring-1 focus-visible:ring-ring focus-visible:after:border-ring aria-disabled:pointer-events-none aria-disabled:opacity-50 **:data-[slot=accordion-trigger-icon]:ml-auto **:data-[slot=accordion-trigger-icon]:size-3.5 **:data-[slot=accordion-trigger-icon]:text-muted-foreground",
          className,
        )}
        {...props}
      >
        {children}
        <ChevronDownIcon
          data-slot="accordion-trigger-icon"
          className="pointer-events-none shrink-0 motion-safe:transition-transform duration-(--ui-feedback-duration) group-aria-expanded/accordion-trigger:rotate-180"
        />
      </AccordionPrimitive.Trigger>
    </AccordionPrimitive.Header>
  )
}

function AccordionContent({ className, children, ...props }: AccordionPrimitive.Panel.Props) {
  return (
    <AccordionPrimitive.Panel
      data-slot="accordion-content"
      className="overflow-hidden text-sm h-(--accordion-panel-height) data-ending-style:h-0 data-starting-style:h-0 motion-safe:transition-[height] duration-200 ease-(--ui-ease-overlay)"
      {...props}
    >
      <div
        className={cn(
          "px-(--ui-space-inline) pt-(--ui-space-detail) pb-(--ui-space-row) group-data-compact/accordion:px-0 group-data-compact/accordion:pt-0 group-data-compact/accordion:pb-(--ui-space-group) group-data-compact/accordion:leading-relaxed group-data-compact/accordion:text-pretty group-data-compact/accordion:text-muted-foreground [&_a]:underline [&_a]:decoration-current/40 [&_a:hover]:decoration-current [&_a]:underline-offset-4 [&_a]:hover:text-foreground [&_p:not(:last-child)]:mb-(--ui-space-section)",
          className,
        )}
      >
        {children}
      </div>
    </AccordionPrimitive.Panel>
  )
}

export { Accordion, AccordionItem, AccordionTrigger, AccordionContent }

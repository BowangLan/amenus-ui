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
      className={cn("group/accordion", className)}
      {...props}
    />
  )
}

function AccordionItem({ className, ...props }: AccordionPrimitive.Item.Props) {
  return <AccordionPrimitive.Item data-slot="accordion-item" className={className} {...props} />
}

function AccordionTrigger({ className, children, ...props }: AccordionPrimitive.Trigger.Props) {
  return (
    <AccordionPrimitive.Header data-slot="accordion-header">
      <AccordionPrimitive.Trigger
        data-slot="accordion-trigger"
        className={cn("group/accordion-trigger", className)}
        {...props}
      >
        {children}
        <ChevronDownIcon data-slot="accordion-trigger-icon" />
      </AccordionPrimitive.Trigger>
    </AccordionPrimitive.Header>
  )
}

function AccordionContent({ className, children, ...props }: AccordionPrimitive.Panel.Props) {
  return (
    <AccordionPrimitive.Panel data-slot="accordion-content" {...props}>
      <div data-slot="accordion-body" className={cn(className)}>
        {children}
      </div>
    </AccordionPrimitive.Panel>
  )
}

export { Accordion, AccordionItem, AccordionTrigger, AccordionContent }

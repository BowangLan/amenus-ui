import { Radio as RadioPrimitive } from "@base-ui/react/radio"
import { RadioGroup as RadioGroupPrimitive } from "@base-ui/react/radio-group"
import { cn } from "@amenus/ui/lib/utils"

function RadioGroup({ className, ...props }: RadioGroupPrimitive.Props) {
  return (
    <RadioGroupPrimitive
      data-slot="radio-group"
      className={cn("grid w-full gap-(--ui-space-inline)", className)}
      {...props}
    />
  )
}

function RadioGroupItem({ className, ...props }: RadioPrimitive.Root.Props) {
  return (
    <RadioPrimitive.Root
      data-slot="radio-group-item"
      className={cn(
        "group/radio-group-item peer relative flex aspect-square size-(--ui-radio) shrink-0 rounded-full border border-(--ui-choice-border) transition-colors duration-(--ui-feedback-duration) hover:border-(--ui-choice-hover) outline-none group-has-[:focus-visible]/field-label:ring-0 group-has-[:focus-visible]/field-label:not-data-checked:border-input after:absolute after:-inset-1 pointer-coarse:after:-inset-x-3 pointer-coarse:after:-inset-y-2 focus-visible:border-ring focus-visible:ring-1 focus-visible:ring-ring data-disabled:cursor-not-allowed data-disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-1 aria-invalid:ring-destructive/20 aria-invalid:aria-checked:border-radio-selected data-checked:border-radio-selected data-checked:bg-radio-selected data-checked:text-radio-mark group-has-[:focus-visible]/field-label:data-checked:border-radio-selected",
        className,
      )}
      {...props}
    >
      <RadioPrimitive.Indicator
        data-slot="radio-group-indicator"
        className="flex size-full items-center justify-center motion-safe:transition-[opacity,scale] duration-(--ui-feedback-duration) ease-(--ui-ease-feedback) data-starting-style:scale-75 data-starting-style:opacity-0 data-ending-style:scale-75 data-ending-style:opacity-0"
      >
        <span className="absolute top-1/2 left-1/2 size-(--ui-radio-indicator) -translate-x-1/2 -translate-y-1/2 rounded-full bg-radio-mark" />
      </RadioPrimitive.Indicator>
    </RadioPrimitive.Root>
  )
}

export { RadioGroup, RadioGroupItem }

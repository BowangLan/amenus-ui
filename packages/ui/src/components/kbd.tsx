import { cn } from "@amenus/ui/lib/utils"

function Kbd({ className, ...props }: React.ComponentProps<"kbd">) {
  return (
    <kbd
      data-slot="kbd"
      className={cn(
        "pointer-events-none inline-flex h-(--ui-key) w-fit min-w-(--ui-key) items-center justify-center gap-1 rounded-sm border-(length:--ui-content-border-width) border-input bg-accent px-1 font-sans text-micro font-normal text-muted-foreground select-none in-data-[slot=tooltip-content]:text-foreground [&_svg:not([class*='size-'])]:size-3",
        className,
      )}
      {...props}
    />
  )
}

function KbdGroup({ className, ...props }: React.ComponentProps<"kbd">) {
  return (
    <kbd
      data-slot="kbd-group"
      className={cn("inline-flex items-center gap-1", className)}
      {...props}
    />
  )
}

function KbdHint({ className, ...props }: React.ComponentProps<"p">) {
  return (
    <p
      data-slot="kbd-hint"
      className={cn(
        "flex items-center justify-center gap-1 text-xs text-muted-foreground pointer-coarse:hidden",
        className,
      )}
      {...props}
    />
  )
}

export { KbdHint, Kbd, KbdGroup }

import * as React from "react"
import { Dialog as SheetPrimitive } from "@base-ui/react/dialog"
import { useDesignSystemPortalContainer } from "@amenus/ui/system"
import { cn } from "@amenus/ui/lib/utils"

import { Button } from "@amenus/ui/components/button"
import { X as XIcon } from "@amenus/ui/lib/icons"

function Sheet({ ...props }: SheetPrimitive.Root.Props) {
  return <SheetPrimitive.Root data-slot="sheet" {...props} />
}

function SheetTrigger({ ...props }: SheetPrimitive.Trigger.Props) {
  return <SheetPrimitive.Trigger data-slot="sheet-trigger" {...props} />
}

function SheetClose({ ...props }: SheetPrimitive.Close.Props) {
  return <SheetPrimitive.Close data-slot="sheet-close" {...props} />
}

function SheetPortal({ container, ...props }: SheetPrimitive.Portal.Props) {
  const host = useDesignSystemPortalContainer()
  if (container === undefined && host === null) return null
  return (
    <SheetPrimitive.Portal
      container={container === undefined ? host : container}
      data-slot="sheet-portal"
      {...props}
    />
  )
}

function SheetOverlay({ className, ...props }: SheetPrimitive.Backdrop.Props) {
  return (
    <SheetPrimitive.Backdrop
      data-slot="sheet-overlay"
      className={cn("fixed inset-0 z-(--ui-z-overlay) bg-(--ui-backdrop) ui-backdrop", className)}
      {...props}
    />
  )
}

function SheetContent({
  className,
  children,
  side = "right",
  showCloseButton = true,
  ...props
}: SheetPrimitive.Popup.Props & {
  side?: "top" | "right" | "bottom" | "left"
  showCloseButton?: boolean
}) {
  return (
    <SheetPortal>
      <SheetOverlay />
      <SheetPrimitive.Popup
        data-slot="sheet-content"
        data-side={side}
        className={cn(
          "fixed z-(--ui-z-overlay) flex flex-col gap-(--ui-space-section) bg-popover bg-clip-padding text-sm text-popover-foreground shadow-popup max-h-dvh overflow-y-auto overscroll-y-contain motion-safe:transition-[translate] duration-200 ease-(--ui-ease-overlay) has-[>[data-slot=sheet-close]]:[&>[data-slot=sheet-header]]:pe-[calc(var(--ui-space-section)+var(--ui-control))] data-[side=bottom]:inset-x-0 data-[side=bottom]:bottom-0 data-[side=bottom]:h-auto data-[side=bottom]:border-t-(length:--ui-content-border-width) data-[side=bottom]:border-t-(color:--ui-content-border) data-[side=bottom]:motion-safe:data-ending-style:translate-y-full data-[side=bottom]:motion-safe:data-starting-style:translate-y-full data-[side=left]:inset-y-0 data-[side=left]:left-0 data-[side=left]:h-full data-[side=left]:w-3/4 data-[side=left]:border-r-(length:--ui-content-border-width) data-[side=left]:border-r-(color:--ui-content-border) data-[side=left]:motion-safe:data-ending-style:-translate-x-full data-[side=left]:motion-safe:data-starting-style:-translate-x-full data-[side=right]:inset-y-0 data-[side=right]:right-0 data-[side=right]:h-full data-[side=right]:w-3/4 data-[side=right]:border-l-(length:--ui-content-border-width) data-[side=right]:border-l-(color:--ui-content-border) data-[side=right]:motion-safe:data-ending-style:translate-x-full data-[side=right]:motion-safe:data-starting-style:translate-x-full data-[side=top]:inset-x-0 data-[side=top]:top-0 data-[side=top]:h-auto data-[side=top]:border-b-(length:--ui-content-border-width) data-[side=top]:border-b-(color:--ui-content-border) data-[side=top]:motion-safe:data-ending-style:-translate-y-full data-[side=top]:motion-safe:data-starting-style:-translate-y-full data-[side=left]:sm:max-w-sm data-[side=right]:sm:max-w-sm",
          className,
        )}
        {...props}
      >
        {children}
        {showCloseButton && (
          <SheetPrimitive.Close
            data-slot="sheet-close"
            render={
              <Button
                variant="ghost"
                className="absolute top-[calc(var(--ui-space-section)-4px)] end-[calc(var(--ui-space-section)-4px)]"
                size="icon-sm"
              />
            }
          >
            <XIcon />
            <span className="sr-only">Close</span>
          </SheetPrimitive.Close>
        )}
      </SheetPrimitive.Popup>
    </SheetPortal>
  )
}

function SheetHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="sheet-header"
      className={cn("flex flex-col gap-0.5 p-(--ui-space-section)", className)}
      {...props}
    />
  )
}

function SheetFooter({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="sheet-footer"
      className={cn(
        "mt-auto flex flex-col gap-(--ui-space-inline) p-(--ui-space-section)",
        className,
      )}
      {...props}
    />
  )
}

function SheetTitle({ className, ...props }: SheetPrimitive.Title.Props) {
  return (
    <SheetPrimitive.Title
      data-slot="sheet-title"
      className={cn("text-title text-balance font-semibold text-foreground", className)}
      {...props}
    />
  )
}

function SheetDescription({ className, ...props }: SheetPrimitive.Description.Props) {
  return (
    <SheetPrimitive.Description
      data-slot="sheet-description"
      className={cn("text-sm text-pretty text-muted-foreground", className)}
      {...props}
    />
  )
}

function SheetBody({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="sheet-body"
      className={cn(
        "grid min-h-0 min-w-0 overflow-y-auto overscroll-y-contain gap-(--ui-space-section) px-(--ui-space-section) pb-(--ui-space-section)",
        className,
      )}
      {...props}
    />
  )
}

export {
  SheetBody,
  Sheet,
  SheetTrigger,
  SheetClose,
  SheetContent,
  SheetHeader,
  SheetFooter,
  SheetTitle,
  SheetDescription,
}

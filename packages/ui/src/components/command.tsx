import * as React from "react"
import { Command as CommandPrimitive } from "cmdk"
import { cn } from "@amenus/ui/lib/utils"
import { menuOptionVariants } from "@amenus/ui/lib/foundation"

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@amenus/ui/components/dialog"
import { InputGroup, InputGroupAddon } from "@amenus/ui/components/input-group"
import { Search as SearchIcon, Check as CheckIcon } from "@amenus/ui/lib/icons"

function Command({
  className,
  inline,
  ...props
}: React.ComponentProps<typeof CommandPrimitive> & { inline?: boolean }) {
  return (
    <CommandPrimitive
      data-slot="command"
      className={cn(
        // Every column starts at one inset: the input's search icon, group
        // headings and row content all sit at group padding + row gutter.
        "[--ui-command-inset:calc(var(--ui-menu-padding)+var(--ui-menu-item-gutter))]",
        "flex size-full flex-col overflow-hidden rounded-(--ui-popup-radius) bg-popover text-popover-foreground",
        inline && "ui-inline-command h-auto border focus-within:ring-2 focus-within:ring-ring/50",
        className,
      )}
      {...props}
    />
  )
}

function CommandDialog({
  title = "Command Palette",
  description = "Search for a command to run...",
  children,
  className,
  showCloseButton = false,
  ...props
}: Omit<React.ComponentProps<typeof Dialog>, "children"> & {
  title?: string
  description?: string
  className?: string
  showCloseButton?: boolean
  children: React.ReactNode
}) {
  return (
    <Dialog {...props}>
      <DialogHeader className="sr-only">
        <DialogTitle>{title}</DialogTitle>
        <DialogDescription>{description}</DialogDescription>
      </DialogHeader>
      <DialogContent
        className={cn(
          "top-[min(18dvh,10rem)] max-h-[calc(82dvh-1rem)] translate-y-0 overflow-hidden rounded-(--ui-popup-radius) p-0",
          className,
        )}
        showCloseButton={showCloseButton}
      >
        {children}
      </DialogContent>
    </Dialog>
  )
}

function CommandInput({
  className,
  ...props
}: React.ComponentProps<typeof CommandPrimitive.Input>) {
  return (
    <div data-slot="command-input-wrapper" className="shrink-0">
      <InputGroup className="[--control-size:var(--ui-command-input-height)] [--ui-field-gutter:var(--ui-command-inset)] [--ui-field-gap:var(--ui-menu-item-gap)] rounded-none! border-0 border-b-(length:--ui-content-border-width) border-b-(color:--ui-content-border) bg-transparent shadow-none!">
        <CommandPrimitive.Input
          data-slot="command-input"
          className={cn(
            "w-full ui-field-text outline-hidden disabled:cursor-not-allowed disabled:opacity-50",
            className,
          )}
          {...props}
        />
        <InputGroupAddon>
          <SearchIcon className="size-(--ui-menu-icon) shrink-0 opacity-50" />
        </InputGroupAddon>
      </InputGroup>
    </div>
  )
}

function CommandList({ className, ...props }: React.ComponentProps<typeof CommandPrimitive.List>) {
  return (
    <CommandPrimitive.List
      data-slot="command-list"
      className={cn(
        "no-scrollbar in-[.ui-inline-command]:mt-1 in-[.ui-inline-command]:scroll-py-0 min-h-0 max-h-72 scroll-py-1 overflow-x-hidden overflow-y-auto overscroll-y-contain outline-none",
        className,
      )}
      {...props}
    />
  )
}

function CommandEmpty({
  className,
  ...props
}: React.ComponentProps<typeof CommandPrimitive.Empty>) {
  return (
    <CommandPrimitive.Empty
      data-slot="command-empty"
      className={cn(
        "py-6 text-center text-sm in-[.ui-inline-command]:grid in-[.ui-inline-command]:h-full in-[.ui-inline-command]:place-content-center in-[.ui-inline-command]:gap-1",
        className,
      )}
      {...props}
    />
  )
}

function CommandGroup({
  className,
  ...props
}: React.ComponentProps<typeof CommandPrimitive.Group>) {
  return (
    <CommandPrimitive.Group
      data-slot="command-group"
      className={cn("overflow-hidden p-(--ui-menu-padding)", className)}
      {...props}
    />
  )
}

function CommandSeparator({
  className,
  ...props
}: React.ComponentProps<typeof CommandPrimitive.Separator>) {
  return (
    <CommandPrimitive.Separator
      data-slot="command-separator"
      className={cn("ui-menu-divider", className)}
      {...props}
    />
  )
}

function CommandItem({
  className,
  children,
  ...props
}: React.ComponentProps<typeof CommandPrimitive.Item>) {
  return (
    <CommandPrimitive.Item
      data-slot="command-item"
      className={cn(
        menuOptionVariants(),
        "group/command-item data-[checked=true]:font-medium",
        className,
      )}
      {...props}
    >
      {children}
      <CheckIcon className="ms-auto size-(--ui-menu-indicator) opacity-0 group-has-data-[slot=command-shortcut]/command-item:hidden group-data-[checked=true]/command-item:opacity-100" />
    </CommandPrimitive.Item>
  )
}

function CommandShortcut({ className, ...props }: React.ComponentProps<"span">) {
  return (
    <span
      data-slot="command-shortcut"
      className={cn("ui-menu-shortcut", className)}
      {...props}
    />
  )
}

export {
  Command,
  CommandDialog,
  CommandInput,
  CommandList,
  CommandEmpty,
  CommandGroup,
  CommandItem,
  CommandShortcut,
  CommandSeparator,
}

import { menuItemClass } from "@amenus/ui/system/recipes/menu-item"
import * as React from "react"
import { Command as CommandPrimitive } from "cmdk"
import { cn } from "@amenus/ui/lib/utils"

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
        // ui-menu-scope gives results the same items as every other menu.
        // Every column starts at one inset: the input's search icon, group
        // headings and row content sit at inline padding + row gutter.
        "ui-menu-scope",
        inline && "ui-inline-command",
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
      <DialogContent data-command-dialog="" className={className} showCloseButton={showCloseButton}>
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
    <div data-slot="command-input-wrapper">
      <InputGroup>
        <CommandPrimitive.Input
          data-slot="command-input"
          className={cn("ui-field-text", className)}
          {...props}
        />
        <InputGroupAddon>
          <SearchIcon data-slot="command-search-icon" />
        </InputGroupAddon>
      </InputGroup>
    </div>
  )
}

function CommandList({ className, ...props }: React.ComponentProps<typeof CommandPrimitive.List>) {
  return (
    <CommandPrimitive.List
      data-slot="command-list"
      className={cn("ui-menu-list", className)}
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
      className={cn("ui-menu-empty", className)}
      {...props}
    />
  )
}

function CommandGroup({
  className,
  ...props
}: React.ComponentProps<typeof CommandPrimitive.Group>) {
  return <CommandPrimitive.Group data-slot="command-group" className={className} {...props} />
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
      className={cn(menuItemClass({ indicator: "end" }), className)}
      {...props}
    >
      {children}
      <span className="ui-menu-indicator">
        <CheckIcon className="ui-menu-check" />
      </span>
    </CommandPrimitive.Item>
  )
}

function CommandShortcut({ className, ...props }: React.ComponentProps<"span">) {
  return (
    <span data-slot="command-shortcut" className={cn("ui-menu-shortcut", className)} {...props} />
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

import { Copy, Share, Archive, Link, Mail } from "@amenus/ui/lib/icons"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@amenus/ui/components/alert-dialog"
import { Button } from "@amenus/ui/components/button"
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@amenus/ui/components/command"
import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuSeparator,
  ContextMenuTrigger,
} from "@amenus/ui/components/context-menu"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@amenus/ui/components/dialog"
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "@amenus/ui/components/drawer"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuCheckboxItem,
  DropdownMenuItem,
  DropdownMenuGroup,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from "@amenus/ui/components/dropdown-menu"
import { HoverCard, HoverCardContent, HoverCardTrigger } from "@amenus/ui/components/hover-card"
import {
  Popover,
  PopoverContent,
  PopoverDescription,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
} from "@amenus/ui/components/popover"
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@amenus/ui/components/sheet"
import { Tooltip, TooltipContent, TooltipTrigger } from "@amenus/ui/components/tooltip"

import type { ShowcaseItem } from "./showcase-card"

export const overlaysItems: ShowcaseItem[] = [
  {
    id: "alert-dialog",
    title: "Alert Dialog",
    category: "overlays",
    render: () => (
      <AlertDialog>
        <AlertDialogTrigger render={<Button variant="outline" size="sm" />}>
          Delete item
        </AlertDialogTrigger>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
            <AlertDialogDescription>This action cannot be undone.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction variant="destructive">Delete</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    ),
  },
  {
    id: "command",
    title: "Command",
    category: "overlays",
    render: () => (
      <Command className="rounded-lg border">
        <CommandInput placeholder="Search commands..." />
        <CommandList>
          <CommandEmpty>No results found.</CommandEmpty>
          <CommandGroup heading="Suggestions">
            <CommandItem>Calendar</CommandItem>
            <CommandItem>Search Emoji</CommandItem>
            <CommandItem>Calculator</CommandItem>
          </CommandGroup>
        </CommandList>
      </Command>
    ),
  },
  {
    id: "context-menu",
    title: "Context Menu",
    category: "overlays",
    render: () => (
      <ContextMenu>
        <ContextMenuTrigger className="text-muted-foreground flex h-28 items-center justify-center rounded-lg border border-dashed text-xs">
          Right-click inside this area
        </ContextMenuTrigger>
        <ContextMenuContent>
          <ContextMenuItem>Copy</ContextMenuItem>
          <ContextMenuItem>Duplicate</ContextMenuItem>
          <ContextMenuSeparator />
          <ContextMenuItem variant="destructive">Delete</ContextMenuItem>
        </ContextMenuContent>
      </ContextMenu>
    ),
  },
  {
    id: "dialog",
    title: "Dialog",
    category: "overlays",
    render: () => (
      <Dialog>
        <DialogTrigger render={<Button variant="outline" size="sm" />}>Open dialog</DialogTrigger>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit profile</DialogTitle>
            <DialogDescription>
              Make changes to your profile here. Click save when done.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <DialogClose render={<Button variant="outline" size="sm" />}>Close</DialogClose>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    ),
  },
  {
    id: "drawer",
    title: "Drawer",
    category: "overlays",
    render: () => (
      <Drawer>
        <DrawerTrigger render={<Button variant="outline" size="sm" />}>Open drawer</DrawerTrigger>
        <DrawerContent>
          <DrawerHeader>
            <DrawerTitle>Quick Actions</DrawerTitle>
            <DrawerDescription>Swipe down or click close to dismiss.</DrawerDescription>
          </DrawerHeader>
          <DrawerFooter>
            <DrawerClose render={<Button variant="outline" size="sm" />}>Done</DrawerClose>
          </DrawerFooter>
        </DrawerContent>
      </Drawer>
    ),
  },
  {
    id: "dropdown-menu",
    title: "Dropdown Menu",
    category: "overlays",
    render: () => (
      <DropdownMenu>
        <DropdownMenuTrigger render={<Button variant="outline" size="sm" />}>
          Open menu
        </DropdownMenuTrigger>
        <DropdownMenuContent>
          <DropdownMenuGroup>
            <DropdownMenuLabel>Actions</DropdownMenuLabel>
            <DropdownMenuItem>
              <Copy />
              Duplicate
            </DropdownMenuItem>
            <DropdownMenuSub>
              <DropdownMenuSubTrigger>
                <Share />
                Share
              </DropdownMenuSubTrigger>
              <DropdownMenuSubContent>
                <DropdownMenuItem>
                  <Link />
                  Copy link
                </DropdownMenuItem>
                <DropdownMenuItem>
                  <Mail />
                  Email
                </DropdownMenuItem>
              </DropdownMenuSubContent>
            </DropdownMenuSub>
            <DropdownMenuItem>
              <Archive />
              Archive
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuCheckboxItem defaultChecked>Notifications</DropdownMenuCheckboxItem>
          </DropdownMenuGroup>
        </DropdownMenuContent>
      </DropdownMenu>
    ),
  },
  {
    id: "hover-card",
    title: "Hover Card",
    category: "overlays",
    render: () => (
      <HoverCard>
        <HoverCardTrigger render={<Button variant="link" size="sm" className="w-fit px-0" />}>
          @amenus/ui
        </HoverCardTrigger>
        <HoverCardContent>
          <p className="font-medium">Amenus UI</p>
          <p className="text-muted-foreground text-xs">
            Shared Base UI primitives for shadcn projects.
          </p>
        </HoverCardContent>
      </HoverCard>
    ),
  },
  {
    id: "popover",
    title: "Popover",
    category: "overlays",
    render: () => (
      <Popover>
        <PopoverTrigger render={<Button variant="outline" size="sm" />}>
          Open popover
        </PopoverTrigger>
        <PopoverContent>
          <PopoverHeader>
            <PopoverTitle>Dimensions</PopoverTitle>
            <PopoverDescription>Set the spacing tokens for this layer.</PopoverDescription>
          </PopoverHeader>
        </PopoverContent>
      </Popover>
    ),
  },
  {
    id: "sheet",
    title: "Sheet",
    category: "overlays",
    variants: [
      {
        label: "Sides",
        render: () => (
          <div className="flex flex-wrap gap-2">
            {(["right", "left", "top", "bottom"] as const).map((side) => (
              <Sheet key={side}>
                <SheetTrigger render={<Button variant="outline" size="sm" />}>
                  {side.charAt(0).toUpperCase() + side.slice(1)}
                </SheetTrigger>
                <SheetContent side={side}>
                  <SheetHeader>
                    <SheetTitle>Sheet ({side})</SheetTitle>
                    <SheetDescription>Slides in from the {side} edge.</SheetDescription>
                  </SheetHeader>
                  <SheetFooter>
                    <SheetClose render={<Button variant="outline" size="sm" />}>Close</SheetClose>
                  </SheetFooter>
                </SheetContent>
              </Sheet>
            ))}
          </div>
        ),
      },
    ],
  },
  {
    id: "tooltip",
    title: "Tooltip",
    category: "overlays",
    variants: [
      {
        label: "Sides",
        render: () => (
          <div className="flex flex-wrap gap-2">
            {(["top", "right", "bottom", "left"] as const).map((side) => (
              <Tooltip key={side}>
                <TooltipTrigger render={<Button variant="outline" size="sm" />}>
                  {side.charAt(0).toUpperCase() + side.slice(1)}
                </TooltipTrigger>
                <TooltipContent side={side}>Tooltip on {side}</TooltipContent>
              </Tooltip>
            ))}
          </div>
        ),
      },
    ],
  },
]

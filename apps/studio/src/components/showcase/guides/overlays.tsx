import { useState } from "react"
import { Copy, MoreHorizontal, Settings, Share, SquarePen } from "@amenus/ui/lib/icons"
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
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@amenus/ui/components/dropdown-menu"
import { HoverCard, HoverCardContent, HoverCardTrigger } from "@amenus/ui/components/hover-card"
import { Input } from "@amenus/ui/components/input"
import { Label } from "@amenus/ui/components/label"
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
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@amenus/ui/components/sheet"
import { Tooltip, TooltipContent, TooltipTrigger } from "@amenus/ui/components/tooltip"

import type { ComponentGuide } from "./types"

function RenameDialogExample() {
  const [name, setName] = useState("Design tokens")
  const [open, setOpen] = useState(false)
  return (
    <div className="flex flex-wrap items-center gap-3">
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogTrigger render={<Button variant="outline" />}>Rename project</DialogTrigger>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Rename project</DialogTitle>
            <DialogDescription>
              Update the display name shown across your workspace.
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-1.5">
            <Label htmlFor="uc-rename-project">Project name</Label>
            <Input id="uc-rename-project" value={name} onChange={(e) => setName(e.target.value)} />
          </div>
          <DialogFooter>
            <DialogClose render={<Button variant="outline" />}>Cancel</DialogClose>
            <Button onClick={() => setOpen(false)}>Save</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      <span className="text-xs text-muted-foreground">Current: {name}</span>
    </div>
  )
}

export const overlaysGuides: Record<string, ComponentGuide> = {
  "alert-dialog": {
    summary:
      "Interruptive confirmation modal requiring an explicit user decision before irreversible or destructive actions.",
    useCases: [
      {
        title: "Destructive deletion confirmation",
        description:
          "Guard irreversible actions with clear consequences and an explicit Cancel option.",
        preview: () => (
          <AlertDialog>
            <AlertDialogTrigger render={<Button variant="destructive" />}>
              Delete workspace
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Delete workspace?</AlertDialogTitle>
                <AlertDialogDescription>
                  This permanently removes all projects, API keys, and billing history.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancel</AlertDialogCancel>
                <AlertDialogAction variant="destructive">Delete</AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        ),
        code: `import {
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

export function DeleteWorkspaceDialog() {
  return (
    <AlertDialog>
      <AlertDialogTrigger render={<Button variant="destructive" />}>
        Delete workspace
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Delete workspace?</AlertDialogTitle>
          <AlertDialogDescription>
            This permanently removes all projects and API keys.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <AlertDialogAction variant="destructive">Delete</AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}`,
      },
    ],
  },
  command: {
    summary:
      "Fast keyboard-driven command palette and filterable list sharing the field search height and action menu row layout.",
    useCases: [
      {
        title: "Inline quick-jump menu",
        description: "Filter workspace actions and pages by typing immediately.",
        preview: () => (
          <Command className="w-full max-w-sm rounded-lg border">
            <CommandInput placeholder="Jump to action…" />
            <CommandList>
              <CommandEmpty>No matching commands.</CommandEmpty>
              <CommandGroup heading="Actions">
                <CommandItem>
                  <SquarePen /> New document
                </CommandItem>
                <CommandItem>
                  <Settings /> Workspace settings
                </CommandItem>
              </CommandGroup>
            </CommandList>
          </Command>
        ),
        code: `import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@amenus/ui/components/command"
import { Settings, SquarePen } from "@amenus/ui/lib/icons"

export function QuickJump() {
  return (
    <Command className="rounded-lg border">
      <CommandInput placeholder="Jump to action…" />
      <CommandList>
        <CommandEmpty>No matching commands.</CommandEmpty>
        <CommandGroup heading="Actions">
          <CommandItem><SquarePen /> New document</CommandItem>
          <CommandItem><Settings /> Workspace settings</CommandItem>
        </CommandGroup>
      </CommandList>
    </Command>
  )
}`,
      },
    ],
  },
  "context-menu": {
    summary:
      "Pointer right-click contextual menu sharing the unified action menu rows, dividers, and submenu styling.",
    useCases: [
      {
        title: "Canvas or file right-click menu",
        description:
          "Attach secondary actions to a surface without cluttering it with visible buttons.",
        preview: () => (
          <ContextMenu>
            <ContextMenuTrigger className="grid h-24 w-full max-w-xs place-items-center rounded-lg border border-dashed text-xs text-muted-foreground select-none">
              Right-click here for actions
            </ContextMenuTrigger>
            <ContextMenuContent>
              <ContextMenuItem>
                <Copy /> Duplicate
              </ContextMenuItem>
              <ContextMenuItem>
                <Share /> Share link
              </ContextMenuItem>
              <ContextMenuSeparator />
              <ContextMenuItem variant="destructive">Delete</ContextMenuItem>
            </ContextMenuContent>
          </ContextMenu>
        ),
        code: `import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuSeparator,
  ContextMenuTrigger,
} from "@amenus/ui/components/context-menu"
import { Copy, Share } from "@amenus/ui/lib/icons"

export function FileContextMenu() {
  return (
    <ContextMenu>
      <ContextMenuTrigger className="grid h-24 place-items-center rounded-lg border border-dashed">
        Right-click here for actions
      </ContextMenuTrigger>
      <ContextMenuContent>
        <ContextMenuItem><Copy /> Duplicate</ContextMenuItem>
        <ContextMenuItem><Share /> Share link</ContextMenuItem>
        <ContextMenuSeparator />
        <ContextMenuItem variant="destructive">Delete</ContextMenuItem>
      </ContextMenuContent>
    </ContextMenu>
  )
}`,
      },
    ],
  },
  dialog: {
    summary:
      "Accessible modal overlay with backdrop, focus trapping, optional close button, and profile-scaled gutter and radius.",
    useCases: [
      {
        title: "Rename project modal form",
        description:
          "Focus the user on a short edit task and return focus to the trigger on close.",
        preview: () => <RenameDialogExample />,
        code: `import { useState } from "react"
import { Button } from "@amenus/ui/components/button"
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
import { Input } from "@amenus/ui/components/input"
import { Label } from "@amenus/ui/components/label"

export function RenameProjectDialog() {
  const [name, setName] = useState("Design tokens")
  const [open, setOpen] = useState(false)

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={<Button variant="outline" />}>Rename project</DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Rename project</DialogTitle>
          <DialogDescription>Update the display name shown across your workspace.</DialogDescription>
        </DialogHeader>
        <div className="grid gap-1.5">
          <Label htmlFor="project-name">Project name</Label>
          <Input id="project-name" value={name} onChange={(e) => setName(e.target.value)} />
        </div>
        <DialogFooter>
          <DialogClose render={<Button variant="outline" />}>Cancel</DialogClose>
          <Button onClick={() => setOpen(false)}>Save</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}`,
      },
    ],
  },
  drawer: {
    summary:
      "Touch-friendly edge sheet with drag-to-dismiss gestures built on Vaul for mobile actions and detail panels.",
    useCases: [
      {
        title: "Mobile quick-action drawer",
        description:
          "Slide up contextual options on narrow viewports with natural swipe dismissal.",
        preview: () => (
          <Drawer>
            <DrawerTrigger render={<Button variant="outline" />}>Open drawer</DrawerTrigger>
            <DrawerContent>
              <DrawerHeader>
                <DrawerTitle>Export report</DrawerTitle>
                <DrawerDescription>
                  Choose a format to download this month's usage.
                </DrawerDescription>
              </DrawerHeader>
              <DrawerFooter>
                <Button>Download CSV</Button>
                <DrawerClose render={<Button variant="outline" />}>Cancel</DrawerClose>
              </DrawerFooter>
            </DrawerContent>
          </Drawer>
        ),
        code: `import { Button } from "@amenus/ui/components/button"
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

export function ExportDrawer() {
  return (
    <Drawer>
      <DrawerTrigger render={<Button variant="outline" />}>Open drawer</DrawerTrigger>
      <DrawerContent>
        <DrawerHeader>
          <DrawerTitle>Export report</DrawerTitle>
          <DrawerDescription>Choose a format to download this month's usage.</DrawerDescription>
        </DrawerHeader>
        <DrawerFooter>
          <Button>Download CSV</Button>
          <DrawerClose render={<Button variant="outline" />}>Cancel</DrawerClose>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  )
}`,
      },
    ],
  },
  "dropdown-menu": {
    summary:
      "Button-triggered action menu supporting groups, icons, shortcuts, checkboxes, radio items, and nested submenus.",
    useCases: [
      {
        title: "Table row overflow menu",
        description: "Keep secondary row actions behind a compact icon button.",
        preview: () => (
          <DropdownMenu>
            <DropdownMenuTrigger
              render={<Button variant="outline" iconOnly aria-label="Row actions" />}
            >
              <MoreHorizontal />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start">
              <DropdownMenuItem>
                <SquarePen /> Edit
              </DropdownMenuItem>
              <DropdownMenuItem>
                <Copy /> Duplicate
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem variant="destructive">Delete</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        ),
        code: `import { Button } from "@amenus/ui/components/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@amenus/ui/components/dropdown-menu"
import { Copy, MoreHorizontal, SquarePen } from "@amenus/ui/lib/icons"

export function RowActionsMenu() {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger render={<Button variant="outline" iconOnly aria-label="Row actions" />}>
        <MoreHorizontal />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start">
        <DropdownMenuItem><SquarePen /> Edit</DropdownMenuItem>
        <DropdownMenuItem><Copy /> Duplicate</DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem variant="destructive">Delete</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}`,
      },
    ],
  },
  "hover-card": {
    summary:
      "Rich preview popup revealed on pointer hover or focus for inspecting linked profiles, commits, or metadata.",
    useCases: [
      {
        title: "Inline profile preview card",
        description: "Preview collaborator details without navigating away from the current view.",
        preview: () => (
          <HoverCard>
            <HoverCardTrigger render={<Button variant="link" className="px-0" />}>
              @amenus-ui
            </HoverCardTrigger>
            <HoverCardContent className="w-64">
              <div className="grid gap-1">
                <p className="text-sm font-semibold">Amenus UI</p>
                <p className="text-xs text-muted-foreground">
                  Multi-profile React component system built on Base UI and Tailwind CSS v4.
                </p>
              </div>
            </HoverCardContent>
          </HoverCard>
        ),
        code: `import { Button } from "@amenus/ui/components/button"
import { HoverCard, HoverCardContent, HoverCardTrigger } from "@amenus/ui/components/hover-card"

export function RepoHoverCard() {
  return (
    <HoverCard>
      <HoverCardTrigger render={<Button variant="link" className="px-0" />}>
        @amenus-ui
      </HoverCardTrigger>
      <HoverCardContent className="w-64">
        <p className="text-sm font-semibold">Amenus UI</p>
        <p className="text-xs text-muted-foreground">
          Multi-profile React component system built on Base UI.
        </p>
      </HoverCardContent>
    </HoverCard>
  )
}`,
      },
    ],
  },
  popover: {
    summary:
      "Non-modal anchored floating panel for compact forms, filters, and pickers with independent trigger and popup radii.",
    useCases: [
      {
        title: "Quick filter popover",
        description: "Place lightweight controls in a floating panel anchored to a toolbar button.",
        preview: () => (
          <Popover>
            <PopoverTrigger render={<Button variant="outline" />}>Filter options</PopoverTrigger>
            <PopoverContent className="w-64">
              <PopoverHeader>
                <PopoverTitle>Filter releases</PopoverTitle>
                <PopoverDescription>Narrow results by environment or branch.</PopoverDescription>
              </PopoverHeader>
              <Input placeholder="Branch name…" />
            </PopoverContent>
          </Popover>
        ),
        code: `import { Button } from "@amenus/ui/components/button"
import { Input } from "@amenus/ui/components/input"
import {
  Popover,
  PopoverContent,
  PopoverDescription,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
} from "@amenus/ui/components/popover"

export function FilterPopover() {
  return (
    <Popover>
      <PopoverTrigger render={<Button variant="outline" />}>Filter options</PopoverTrigger>
      <PopoverContent className="w-64">
        <PopoverHeader>
          <PopoverTitle>Filter releases</PopoverTitle>
          <PopoverDescription>Narrow results by environment or branch.</PopoverDescription>
        </PopoverHeader>
        <Input placeholder="Branch name…" />
      </PopoverContent>
    </Popover>
  )
}`,
      },
    ],
  },
  sheet: {
    summary:
      "Slide-over side panel anchored to any viewport edge for detail inspectors, navigation drawers, and multi-step forms.",
    useCases: [
      {
        title: "Right-side inspector sheet",
        description:
          "Display detailed record settings while preserving context on the underlying page.",
        preview: () => (
          <Sheet>
            <SheetTrigger render={<Button variant="outline" />}>Open inspector</SheetTrigger>
            <SheetContent>
              <SheetHeader>
                <SheetTitle>Deployment details</SheetTitle>
                <SheetDescription>Inspect environment variables and build logs.</SheetDescription>
              </SheetHeader>
              <div className="grid gap-3 px-4 text-sm text-muted-foreground">
                <p>Region: us-east-1</p>
                <p>Commit: 9a4f2c1</p>
              </div>
            </SheetContent>
          </Sheet>
        ),
        code: `import { Button } from "@amenus/ui/components/button"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@amenus/ui/components/sheet"

export function InspectorSheet() {
  return (
    <Sheet>
      <SheetTrigger render={<Button variant="outline" />}>Open inspector</SheetTrigger>
      <SheetContent>
        <SheetHeader>
          <SheetTitle>Deployment details</SheetTitle>
          <SheetDescription>Inspect environment variables and build logs.</SheetDescription>
        </SheetHeader>
      </SheetContent>
    </Sheet>
  )
}`,
      },
    ],
  },
  tooltip: {
    summary:
      "Brief floating label revealed on hover or keyboard focus to explain icon-only controls and truncated text.",
    useCases: [
      {
        title: "Icon button with accessible tooltip",
        description:
          "Pair icon-only toolbar actions with a concise Tooltip so affordances stay clear.",
        preview: () => (
          <Tooltip>
            <TooltipTrigger render={<Button variant="outline" iconOnly aria-label="Copy link" />}>
              <Copy />
            </TooltipTrigger>
            <TooltipContent>Copy share link</TooltipContent>
          </Tooltip>
        ),
        code: `import { Button } from "@amenus/ui/components/button"
import { Tooltip, TooltipContent, TooltipTrigger } from "@amenus/ui/components/tooltip"
import { Copy } from "@amenus/ui/lib/icons"

export function CopyLinkButton() {
  return (
    <Tooltip>
      <TooltipTrigger render={<Button variant="outline" iconOnly aria-label="Copy link" />}>
        <Copy />
      </TooltipTrigger>
      <TooltipContent>Copy share link</TooltipContent>
    </Tooltip>
  )
}`,
      },
    ],
  },
}

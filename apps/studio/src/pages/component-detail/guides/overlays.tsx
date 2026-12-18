import { useState } from "react"
import { Archive, Copy, MoreHorizontal, Settings, Share, SquarePen, X } from "@amenus/ui/lib/icons"
import { actionMenuItemVariants, overlayVariants } from "@amenus/ui/lib/foundation"
import { Kbd } from "@amenus/ui/components/kbd"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogMedia,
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
    anatomyPreview: () => (
      <div
        data-slot="alert-dialog-content"
        className={`${overlayVariants({ surface: "dialog" })} grid w-full max-w-sm gap-(--ui-space-section) text-sm`}
      >
        <AlertDialogHeader>
          <AlertDialogMedia>
            <Archive />
          </AlertDialogMedia>
          <div data-slot="alert-dialog-title" className="text-base font-medium">
            Delete workspace?
          </div>
          <div data-slot="alert-dialog-description" className="text-sm text-muted-foreground">
            This permanently removes all projects and API keys.
          </div>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <Button data-slot="alert-dialog-cancel" variant="outline">
            Cancel
          </Button>
          <Button data-slot="alert-dialog-action" variant="destructive">
            Delete
          </Button>
        </AlertDialogFooter>
      </div>
    ),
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
  AlertDialogMedia,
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
    anatomyPreview: () => (
      <div
        data-slot="context-menu-content"
        className={`${overlayVariants({ surface: "menu" })} w-56`}
      >
        <div data-slot="context-menu-label" className="ui-menu-label">
          Actions
        </div>
        <div data-slot="context-menu-item" className={actionMenuItemVariants()}>
          <Copy />
          <span>Duplicate</span>
          <span data-slot="context-menu-shortcut" className="ms-auto text-xs text-muted-foreground">
            ⌘D
          </span>
        </div>
        <div data-slot="context-menu-item" className={actionMenuItemVariants()}>
          <Share />
          <span>Share link</span>
        </div>
        <div
          data-slot="context-menu-separator"
          className="-mx-(--ui-menu-padding) my-1 h-px bg-border"
        />
        <div
          data-slot="context-menu-item"
          data-variant="destructive"
          className={actionMenuItemVariants()}
        >
          <span>Delete</span>
        </div>
      </div>
    ),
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
    anatomyPreview: () => (
      <div
        data-slot="dialog-content"
        className={`${overlayVariants({ surface: "dialog" })} relative flex w-full max-w-sm flex-col gap-(--ui-space-section) text-sm`}
      >
        <DialogHeader className="pe-(--ui-control)">
          <div data-slot="dialog-title" className="text-base font-medium leading-none">
            Rename project
          </div>
          <div data-slot="dialog-description" className="text-sm text-muted-foreground">
            Update the display name shown across your workspace.
          </div>
        </DialogHeader>
        <div className="grid gap-1.5">
          <Label htmlFor="anatomy-dialog-input">Project name</Label>
          <Input id="anatomy-dialog-input" defaultValue="Design tokens" />
        </div>
        <DialogFooter>
          <Button variant="outline">Cancel</Button>
          <Button>Save</Button>
        </DialogFooter>
        <Button
          data-slot="dialog-close"
          variant="ghost"
          size="icon-sm"
          aria-label="Close"
          className="absolute top-[calc(var(--ui-space-section)-4px)] end-[calc(var(--ui-space-section)-4px)]"
        >
          <X />
        </Button>
      </div>
    ),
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
    anatomyPreview: () => (
      <div
        data-slot="drawer-content"
        className="flex w-full max-w-sm flex-col rounded-t-xl border bg-background text-sm shadow-popup"
      >
        <div className="mx-auto mt-3 h-1.5 w-16 shrink-0 rounded-full bg-muted" />
        <DrawerHeader>
          <div data-slot="drawer-title" className="text-base font-medium text-foreground">
            Export report
          </div>
          <div data-slot="drawer-description" className="text-sm text-muted-foreground">
            Choose a format to download this month's usage.
          </div>
        </DrawerHeader>
        <DrawerFooter>
          <Button>Download CSV</Button>
          <Button variant="outline">Cancel</Button>
        </DrawerFooter>
      </div>
    ),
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
    anatomyPreview: () => (
      <div
        data-slot="dropdown-menu-content"
        className={`${overlayVariants({ surface: "menu" })} w-56`}
      >
        <div data-slot="dropdown-menu-label" className="ui-menu-label">
          Row actions
        </div>
        <div data-slot="dropdown-menu-item" className={actionMenuItemVariants()}>
          <SquarePen />
          <span>Edit</span>
          <span
            data-slot="dropdown-menu-shortcut"
            className="ms-auto text-xs text-muted-foreground"
          >
            ⌘E
          </span>
        </div>
        <div data-slot="dropdown-menu-item" className={actionMenuItemVariants()}>
          <Copy />
          <span>Duplicate</span>
        </div>
        <div
          data-slot="dropdown-menu-separator"
          className="-mx-(--ui-menu-padding) my-1 h-px bg-border"
        />
        <div
          data-slot="dropdown-menu-item"
          data-variant="destructive"
          className={actionMenuItemVariants()}
        >
          <span>Delete</span>
        </div>
      </div>
    ),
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
    anatomyPreview: () => (
      <div
        data-slot="hover-card-content"
        className={`${overlayVariants({ surface: "popover" })} flex w-64 flex-col gap-(--ui-space-inline) p-(--ui-space-group) text-sm`}
      >
        <p className="font-semibold text-foreground">Amenus UI</p>
        <p className="text-xs text-muted-foreground">
          Multi-profile React component system built on Base UI and Tailwind CSS v4.
        </p>
      </div>
    ),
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
    anatomyPreview: () => (
      <div
        data-slot="popover-content"
        className={`${overlayVariants({ surface: "popover" })} flex w-68 flex-col gap-(--ui-space-row) p-(--ui-space-row) text-sm`}
      >
        <PopoverHeader>
          <div data-slot="popover-title" className="font-medium">
            Filter releases
          </div>
          <div data-slot="popover-description" className="text-muted-foreground">
            Narrow results by environment or branch.
          </div>
        </PopoverHeader>
        <Input placeholder="Branch name…" />
      </div>
    ),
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
    anatomyPreview: () => (
      <div
        data-slot="sheet-content"
        className="relative flex w-full max-w-xs flex-col gap-(--ui-space-section) rounded-xl border bg-background text-sm shadow-popup"
      >
        <SheetHeader>
          <div data-slot="sheet-title" className="text-base font-medium text-foreground">
            Deployment details
          </div>
          <div data-slot="sheet-description" className="text-sm text-muted-foreground">
            Inspect environment variables and build logs.
          </div>
        </SheetHeader>
        <div className="grid gap-1.5 px-(--ui-space-section) pb-(--ui-space-section) text-xs text-muted-foreground">
          <span>Region: us-east-1</span>
          <span>Commit: 9a4f2c1</span>
        </div>
        <Button
          data-slot="sheet-close"
          variant="ghost"
          size="icon-sm"
          aria-label="Close"
          className="absolute top-[calc(var(--ui-space-section)-4px)] end-[calc(var(--ui-space-section)-4px)]"
        >
          <X />
        </Button>
      </div>
    ),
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
    anatomyPreview: () => (
      <div className="flex flex-col items-center gap-2">
        <div
          data-slot="tooltip-content"
          className="inline-flex w-fit items-center gap-1.5 ui-tooltip bg-tooltip text-tooltip-foreground shadow-tooltip ring-(length:--ui-popup-ring) ring-overlay-border has-data-[slot=kbd]:pe-1.5"
        >
          <span>Copy share link</span>
          <Kbd>⌘C</Kbd>
        </div>
        <Button data-slot="tooltip-trigger" variant="outline" iconOnly aria-label="Copy link">
          <Copy />
        </Button>
      </div>
    ),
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

import { useState, type ReactNode } from "react"
import { PreviewCell, PreviewGrid, PreviewOptions } from "./preview-matrix"
import { controlSizes, surfaceVariants } from "@amenus/ui/system/recipes/hooks"
import { Kbd } from "@amenus/ui/components/kbd"
import { Copy, Share, Archive, Link, Mail, Info, FileText, X } from "@amenus/ui/lib/icons"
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
  CommandDialog,
  CommandShortcut,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@amenus/ui/components/command"
import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuCheckboxItem,
  ContextMenuRadioGroup,
  ContextMenuRadioItem,
  ContextMenuGroup,
  ContextMenuLabel,
  ContextMenuShortcut,
  ContextMenuSub,
  ContextMenuSubTrigger,
  ContextMenuSubContent,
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
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuShortcut,
  DropdownMenuGroup,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from "@amenus/ui/components/dropdown-menu"
import { HoverCard, HoverCardContent, HoverCardTrigger } from "@amenus/ui/components/hover-card"
import { ItemContent, ItemDescription, ItemMedia, ItemTitle } from "@amenus/ui/components/item"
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
  SheetBody,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@amenus/ui/components/sheet"
import { Tooltip, TooltipContent, TooltipTrigger } from "@amenus/ui/components/tooltip"

import type { ShowcaseItem } from "./showcase-card"

const contentFormats = ["Text", "Icon + text", "Icon"] as const
type ContentFormat = (typeof contentFormats)[number]
const sides = ["top", "right", "bottom", "left"] as const
const popupSides = [...sides, "inline-start", "inline-end"] as const
const alignments = ["start", "center", "end"] as const
type Placement = { side: (typeof popupSides)[number]; align: (typeof alignments)[number] }

function content(format: ContentFormat, label: string, Icon: typeof Copy) {
  return (
    <>
      {format !== "Text" && (
        <Icon data-icon={format === "Icon" ? undefined : "inline-start"} size={16} />
      )}
      <span className={format === "Icon" ? "sr-only" : undefined}>{label}</span>
    </>
  )
}

function trigger(format: ContentFormat, label: string) {
  return (
    <Button variant="outline" size="sm" iconOnly={format === "Icon"}>
      {content(format, label, Info)}
    </Button>
  )
}

function ModalOptions({
  children,
}: {
  children: (modal: boolean | "trap-focus", format: ContentFormat) => ReactNode
}) {
  return (
    <PreviewOptions label="Mode" options={["Modal", "Non-modal", "Trap focus"] as const}>
      {(mode) => (
        <PreviewOptions label="Trigger" options={contentFormats}>
          {(format) => children(mode === "Trap focus" ? "trap-focus" : mode === "Modal", format)}
        </PreviewOptions>
      )}
    </PreviewOptions>
  )
}

function PlacementGrid({
  children,
}: {
  children: (placement: Placement, label: string) => ReactNode
}) {
  return (
    <PreviewGrid min="10rem">
      {popupSides.flatMap((side) =>
        alignments.map((align) => {
          const label = side + " · " + align
          return (
            <PreviewCell key={label} label={label}>
              {children({ side, align }, label)}
            </PreviewCell>
          )
        }),
      )}
    </PreviewGrid>
  )
}

const variants = Object.keys(surfaceVariants.variant) as (keyof typeof surfaceVariants.variant)[]
const actionIntents = Object.keys(surfaceVariants.intent) as (keyof typeof surfaceVariants.intent)[]
const actionSizes = Object.keys(controlSizes) as (keyof typeof controlSizes)[]

function AlertMatrix() {
  const [active, setActive] = useState("")
  return (
    <PreviewOptions label="Action style" options={variants}>
      {(variant) => (
        <PreviewOptions label="Action intent" options={["Inherited", ...actionIntents] as const}>
          {(intent) => (
            <PreviewOptions label="Cancel style" options={variants}>
              {(cancelVariant) => (
                <PreviewOptions label="Button size" options={actionSizes}>
                  {(buttonSize) => (
                    <PreviewOptions label="Actions" options={contentFormats}>
                      {(format) => (
                        <PreviewGrid>
                          {(["default", "sm"] as const).flatMap((size) =>
                            [false, true].map((media) => {
                              const label = size + (media ? " · With media" : " · Text only")
                              return (
                                <PreviewCell key={label} label={label}>
                                  <AlertDialog
                                    open={active === label}
                                    onOpenChange={(open) => setActive(open ? label : "")}
                                  >
                                    <AlertDialogTrigger
                                      render={<Button variant="outline" size="sm" />}
                                    >
                                      Archive file
                                    </AlertDialogTrigger>
                                    <AlertDialogContent size={size}>
                                      <AlertDialogHeader>
                                        {media && (
                                          <AlertDialogMedia>
                                            <Archive />
                                          </AlertDialogMedia>
                                        )}
                                        <AlertDialogTitle>Archive the draft?</AlertDialogTitle>
                                        <AlertDialogDescription>
                                          You can restore the file later.
                                        </AlertDialogDescription>
                                      </AlertDialogHeader>
                                      <AlertDialogFooter>
                                        <AlertDialogCancel
                                          variant={cancelVariant}
                                          size={buttonSize}
                                        >
                                          {content(format, "Cancel", X)}
                                        </AlertDialogCancel>
                                        <AlertDialogAction
                                          variant={variant}
                                          intent={intent === "Inherited" ? undefined : intent}
                                          size={buttonSize}
                                          iconOnly={format === "Icon"}
                                          onClick={() => setActive("")}
                                        >
                                          {content(format, "Archive", Archive)}
                                        </AlertDialogAction>
                                      </AlertDialogFooter>
                                    </AlertDialogContent>
                                  </AlertDialog>
                                </PreviewCell>
                              )
                            }),
                          )}
                        </PreviewGrid>
                      )}
                    </PreviewOptions>
                  )}
                </PreviewOptions>
              )}
            </PreviewOptions>
          )}
        </PreviewOptions>
      )}
    </PreviewOptions>
  )
}

function DialogMatrix() {
  return (
    <ModalOptions>
      {(modal, format) => (
        <PreviewGrid>
          {[false, true].flatMap((header) =>
            [false, true].map((footer) => {
              const label = [
                header ? "Header close" : "Plain header",
                footer ? "Footer close" : "Action only",
              ].join(" · ")
              return (
                <PreviewCell label={label} key={label}>
                  <Dialog modal={modal}>
                    <DialogTrigger render={trigger(format, "Open dialog")} />
                    <DialogContent showCloseButton={header}>
                      <DialogHeader>
                        <DialogTitle>Workspace details</DialogTitle>
                        <DialogDescription>
                          Three members have access to this workspace.
                        </DialogDescription>
                      </DialogHeader>
                      <DialogFooter showCloseButton={footer}>
                        <DialogClose render={<Button size="sm" />}>Done</DialogClose>
                      </DialogFooter>
                    </DialogContent>
                  </Dialog>
                </PreviewCell>
              )
            }),
          )}
        </PreviewGrid>
      )}
    </ModalOptions>
  )
}

function DrawerMatrix() {
  return (
    <ModalOptions>
      {(modal, format) => (
        <PreviewGrid>
          {(["up", "down", "left", "right"] as const).flatMap((swipeDirection) =>
            [false, true].flatMap((handle) =>
              (swipeDirection === "up" || swipeDirection === "down" ? [false, true] : [false]).map(
                (snap) => {
                  const label = [
                    swipeDirection,
                    handle ? "Handle" : "No handle",
                    snap ? "Snap points" : "Free",
                  ].join(" · ")
                  return (
                    <PreviewCell key={label} label={label}>
                      <Drawer
                        swipeDirection={swipeDirection}
                        modal={modal}
                        showSwipeHandle={handle}
                        snapPoints={snap ? [0.5, 0.85] : undefined}
                      >
                        <DrawerTrigger render={trigger(format, "Swipe " + swipeDirection)} />
                        <DrawerContent>
                          <DrawerHeader>
                            <DrawerTitle>Quick actions</DrawerTitle>
                            <DrawerDescription>
                              Swipe {swipeDirection} to dismiss.
                            </DrawerDescription>
                          </DrawerHeader>
                          <DrawerFooter>
                            <DrawerClose render={<Button size="sm" />}>Done</DrawerClose>
                          </DrawerFooter>
                        </DrawerContent>
                      </Drawer>
                    </PreviewCell>
                  )
                },
              ),
            ),
          )}
        </PreviewGrid>
      )}
    </ModalOptions>
  )
}

function SheetMatrix() {
  return (
    <ModalOptions>
      {(modal, format) => (
        <PreviewOptions label="Content" options={["With body", "Header and footer"]}>
          {(body) => (
            <PreviewGrid>
              {sides.flatMap((side) =>
                [false, true].map((close) => {
                  const label = side + (close ? " · Close icon" : " · Footer only")
                  return (
                    <PreviewCell key={label} label={label}>
                      <Sheet modal={modal}>
                        <SheetTrigger render={trigger(format, "Open " + side)} />
                        <SheetContent side={side} showCloseButton={close}>
                          <SheetHeader>
                            <SheetTitle>Activity report</SheetTitle>
                            <SheetDescription>Changes this week</SheetDescription>
                          </SheetHeader>
                          {body === "With body" && (
                            <SheetBody>
                              <p>12 new files</p>
                              <p>3 archived files</p>
                            </SheetBody>
                          )}
                          <SheetFooter>
                            <SheetClose render={<Button size="sm" />}>Done</SheetClose>
                          </SheetFooter>
                        </SheetContent>
                      </Sheet>
                    </PreviewCell>
                  )
                }),
              )}
            </PreviewGrid>
          )}
        </PreviewOptions>
      )}
    </ModalOptions>
  )
}

function PopoverMatrix() {
  return (
    <ModalOptions>
      {(modal, format) => (
        <PreviewOptions label="Padding" options={["Default", "Flush"]}>
          {(padding) => (
            <PlacementGrid>
              {(placement, label) => (
                <Popover modal={modal}>
                  <PopoverTrigger render={trigger(format, label)} />
                  <PopoverContent {...placement} flush={padding === "Flush"}>
                    <PopoverHeader>
                      <PopoverTitle>Sharing</PopoverTitle>
                      <PopoverDescription>Anyone with the link can view.</PopoverDescription>
                    </PopoverHeader>
                  </PopoverContent>
                </Popover>
              )}
            </PlacementGrid>
          )}
        </PreviewOptions>
      )}
    </ModalOptions>
  )
}

function HoverMatrix() {
  return (
    <PreviewOptions label="Trigger" options={contentFormats}>
      {(format) => (
        <PreviewOptions label="Card" options={["Summary", "Details"]}>
          {(detail) => (
            <PlacementGrid>
              {(placement, label) => (
                <HoverCard>
                  <HoverCardTrigger render={trigger(format, label)} />
                  <HoverCardContent {...placement}>
                    <p className="font-medium">Design library</p>
                    {detail === "Details" && (
                      <p className="text-muted-foreground">Updated yesterday by Alex.</p>
                    )}
                  </HoverCardContent>
                </HoverCard>
              )}
            </PlacementGrid>
          )}
        </PreviewOptions>
      )}
    </PreviewOptions>
  )
}

function TooltipMatrix() {
  return (
    <PreviewOptions label="Trigger" options={contentFormats}>
      {(format) => (
        <PreviewOptions label="Tooltip" options={contentFormats}>
          {(body) => (
            <PreviewOptions label="Shortcut" options={["Hidden", "Visible"]}>
              {(shortcut) => (
                <PlacementGrid>
                  {(placement, label) => (
                    <Tooltip>
                      <TooltipTrigger render={trigger(format, label)} />
                      <TooltipContent {...placement}>
                        {content(body, "Copy link", Copy)}
                        {shortcut === "Visible" && <Kbd>⌘C</Kbd>}
                      </TooltipContent>
                    </Tooltip>
                  )}
                </PlacementGrid>
              )}
            </PreviewOptions>
          )}
        </PreviewOptions>
      )}
    </PreviewOptions>
  )
}

function MenuRows({
  context,
  inset,
  format,
  disabled,
}: {
  context: boolean
  inset: boolean
  format: ContentFormat
  disabled: boolean
}) {
  const Group = context ? ContextMenuGroup : DropdownMenuGroup
  const Label = context ? ContextMenuLabel : DropdownMenuLabel
  const Item = context ? ContextMenuItem : DropdownMenuItem
  const Shortcut = context ? ContextMenuShortcut : DropdownMenuShortcut
  const Check = context ? ContextMenuCheckboxItem : DropdownMenuCheckboxItem
  const RadioGroup = context ? ContextMenuRadioGroup : DropdownMenuRadioGroup
  const Radio = context ? ContextMenuRadioItem : DropdownMenuRadioItem
  const Divider = context ? ContextMenuSeparator : DropdownMenuSeparator
  const Sub = context ? ContextMenuSub : DropdownMenuSub
  const SubTrigger = context ? ContextMenuSubTrigger : DropdownMenuSubTrigger
  const SubContent = context ? ContextMenuSubContent : DropdownMenuSubContent
  const row = { inset, disabled }
  return (
    <Group>
      <Label inset={inset}>File actions</Label>
      {(["default", "destructive"] as const).flatMap((variant) =>
        [false, true].map((shortcut) => (
          <Item key={variant + shortcut} {...row} variant={variant}>
            {variant === "default"
              ? content(format, "Copy", Copy)
              : content(format, "Archive", Archive)}
            {shortcut && <Shortcut>{variant === "default" ? "⌘C" : "⌘⇧A"}</Shortcut>}
          </Item>
        )),
      )}
      <Sub>
        <SubTrigger {...row}>{content(format, "Share", Share)}</SubTrigger>
        <SubContent>
          <Item {...row}>{content(format, "Email", Mail)}</Item>
          <Item {...row}>{content(format, "Copy link", Link)}</Item>
        </SubContent>
      </Sub>
      <Divider />
      <Check {...row} defaultChecked>
        {content(format, "Notify me", Mail)}
      </Check>
      <Check {...row}>{content(format, "Public link", Link)}</Check>
      <Divider />
      <RadioGroup defaultValue="view">
        <Radio {...row} value="view">
          {content(format, "View", Info)}
        </Radio>
        <Radio {...row} value="edit">
          {content(format, "Edit", FileText)}
        </Radio>
      </RadioGroup>
    </Group>
  )
}

function MenuMatrix({ context = false }: { context?: boolean }) {
  return (
    <PreviewOptions label="Rows" options={contentFormats}>
      {(format) => (
        <PreviewOptions label="Inset" options={["Standard", "Inset"]}>
          {(inset) => (
            <PreviewOptions label="State" options={["Enabled", "Disabled"]}>
              {(state) => {
                const rows = (
                  <MenuRows
                    context={context}
                    format={format}
                    inset={inset === "Inset"}
                    disabled={state === "Disabled"}
                  />
                )
                if (context)
                  return (
                    <PlacementGrid>
                      {(placement, label) => (
                        <ContextMenu>
                          <ContextMenuTrigger
                            tabIndex={0}
                            aria-label={"Context menu " + label}
                            className="rounded-lg border border-dashed p-4 text-center text-xs"
                          >
                            Right-click or long press
                          </ContextMenuTrigger>
                          <ContextMenuContent {...placement}>{rows}</ContextMenuContent>
                        </ContextMenu>
                      )}
                    </PlacementGrid>
                  )
                return (
                  <PreviewOptions label="Mode" options={["Modal", "Non-modal"]}>
                    {(mode) => (
                      <PreviewOptions label="Trigger" options={contentFormats}>
                        {(triggerFormat) => (
                          <PlacementGrid>
                            {(placement, label) => (
                              <DropdownMenu modal={mode === "Modal"}>
                                <DropdownMenuTrigger render={trigger(triggerFormat, label)} />
                                <DropdownMenuContent {...placement}>{rows}</DropdownMenuContent>
                              </DropdownMenu>
                            )}
                          </PlacementGrid>
                        )}
                      </PreviewOptions>
                    )}
                  </PreviewOptions>
                )
              }}
            </PreviewOptions>
          )}
        </PreviewOptions>
      )}
    </PreviewOptions>
  )
}

const commands = [
  { name: "Copy", icon: Copy, description: "Copy to clipboard", shortcut: "⌘C" },
  { name: "Share", icon: Share, description: "Invite collaborators", shortcut: "⌘S" },
  { name: "Archive", icon: Archive, description: "Move to archive", shortcut: "⌘A" },
]

function CommandExample({
  inline,
  format,
  detail,
  shortcut,
  disabled,
}: {
  inline: boolean
  format: ContentFormat
  detail: boolean
  shortcut: boolean
  disabled: boolean
}) {
  const [checked, setChecked] = useState("Share")
  return (
    <Command inline={inline} label="File commands" className="h-auto">
      <CommandInput placeholder="Find a command…" />
      <CommandList>
        <CommandEmpty>No commands found.</CommandEmpty>
        <CommandGroup heading="File">
          {commands.map(({ name, icon: Icon, description, shortcut: hint }) => (
            <CommandItem
              key={name}
              value={name}
              aria-label={name}
              disabled={disabled}
              data-checked={checked === name}
              onSelect={() => setChecked(checked === name ? "" : name)}
            >
              {detail ? (
                <>
                  {format !== "Text" && (
                    <ItemMedia aria-hidden="true">
                      <Icon size={16} />
                    </ItemMedia>
                  )}
                  <ItemContent>
                    <ItemTitle>
                      <span className={format === "Icon" ? "sr-only" : undefined}>{name}</span>
                    </ItemTitle>
                    {description && <ItemDescription>{description}</ItemDescription>}
                  </ItemContent>
                </>
              ) : (
                content(format, name, Icon)
              )}
              {shortcut && <CommandShortcut>{hint}</CommandShortcut>}
            </CommandItem>
          ))}
        </CommandGroup>
      </CommandList>
    </Command>
  )
}

function CommandLauncher({ close, children }: { close: boolean; children: ReactNode }) {
  const [open, setOpen] = useState(false)
  return (
    <>
      <Button
        variant="outline"
        size="sm"
        aria-haspopup="dialog"
        aria-expanded={open}
        onClick={() => setOpen(true)}
      >
        {close ? "Dialog with close" : "Dialog"}
      </Button>
      <CommandDialog open={open} showCloseButton={close} onOpenChange={setOpen}>
        {children}
        <DialogClose render={<Button variant="ghost" size="sm" />}>Done</DialogClose>
      </CommandDialog>
    </>
  )
}

function CommandMatrix() {
  return (
    <PreviewOptions label="Content" options={contentFormats}>
      {(format) => (
        <PreviewOptions label="Items" options={["Enabled", "Disabled"]}>
          {(state) => (
            <PreviewOptions label="Shortcut" options={["Hidden", "Visible"]}>
              {(shortcut) => (
                <PreviewGrid min="20rem">
                  {[false, true].flatMap((inline) =>
                    [false, true].map((detail) => {
                      const label = [
                        inline ? "Inline" : "Default",
                        detail ? "Description" : "Single line",
                      ].join(" · ")
                      const example = (
                        <CommandExample
                          inline={inline}
                          format={format}
                          detail={detail}
                          shortcut={shortcut === "Visible"}
                          disabled={state === "Disabled"}
                        />
                      )
                      return (
                        <PreviewCell key={label} label={label}>
                          {example}
                          <div className="mt-3 flex flex-wrap gap-2">
                            <CommandLauncher close={false}>{example}</CommandLauncher>
                            <CommandLauncher close>{example}</CommandLauncher>
                          </div>
                        </PreviewCell>
                      )
                    }),
                  )}
                </PreviewGrid>
              )}
            </PreviewOptions>
          )}
        </PreviewOptions>
      )}
    </PreviewOptions>
  )
}

export const overlaysItems: ShowcaseItem[] = [
  {
    id: "alert-dialog",
    combinations: () => <AlertMatrix />,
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
    combinations: () => <CommandMatrix />,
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
    combinations: () => <MenuMatrix context />,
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
    combinations: () => <DialogMatrix />,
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
    combinations: () => <DrawerMatrix />,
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
    combinations: () => <MenuMatrix />,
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
    combinations: () => <HoverMatrix />,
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
    combinations: () => <PopoverMatrix />,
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
    combinations: () => <SheetMatrix />,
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
    combinations: () => <TooltipMatrix />,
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

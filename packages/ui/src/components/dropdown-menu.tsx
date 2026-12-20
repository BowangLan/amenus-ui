import { menuItemClass } from "@amenus/ui/system/recipes/menu-item"
import * as React from "react"
import { Menu as MenuPrimitive } from "@base-ui/react/menu"
import { useDesignSystemPortalContainer } from "@amenus/ui/system"
import { cn } from "@amenus/ui/lib/utils"
import { overlayVariants } from "@amenus/ui/system/recipes/hooks"
import {
  ChevronRight as ChevronRightIcon,
  Check as CheckIcon,
  Search as SearchIcon,
} from "@amenus/ui/lib/icons"
import { InputGroup, InputGroupAddon } from "@amenus/ui/components/input-group"

/** Filtering options for a searchable menu or submenu: `true`, or the provider's options. */
type DropdownMenuSearchable = boolean | MenuPrimitive.FilterProvider.Props

// Whether the nearest menu or submenu is searchable, so its popup can keep its anchor alignment.
const SearchableContext = React.createContext(false)

/** Wraps a root or submenu root in its own filter provider when `searchable` is set. */
function withSearch(searchable: DropdownMenuSearchable | undefined, root: React.ReactNode) {
  if (!searchable)
    return <SearchableContext.Provider value={false}>{root}</SearchableContext.Provider>
  const options = searchable === true ? {} : searchable
  return (
    <SearchableContext.Provider value>
      <MenuPrimitive.FilterProvider {...options}>{root}</MenuPrimitive.FilterProvider>
    </SearchableContext.Provider>
  )
}

function DropdownMenu({
  searchable,
  ...props
}: MenuPrimitive.Root.Props & {
  /** Lets `DropdownMenuSearch` filter this menu's items. */
  searchable?: DropdownMenuSearchable
}) {
  return withSearch(searchable, <MenuPrimitive.Root data-slot="dropdown-menu" {...props} />)
}

function DropdownMenuPortal({ container, ...props }: MenuPrimitive.Portal.Props) {
  const host = useDesignSystemPortalContainer()
  if (container === undefined && host === null) return null
  return (
    <MenuPrimitive.Portal
      container={container === undefined ? host : container}
      data-slot="dropdown-menu-portal"
      {...props}
    />
  )
}

function DropdownMenuTrigger({ ...props }: MenuPrimitive.Trigger.Props) {
  return <MenuPrimitive.Trigger data-slot="dropdown-menu-trigger" {...props} />
}

function DropdownMenuContent({
  align = "start",
  alignOffset = 0,
  side = "bottom",
  sideOffset = 4,
  collisionAvoidance,
  className,
  ...props
}: MenuPrimitive.Popup.Props &
  Pick<
    MenuPrimitive.Positioner.Props,
    "align" | "alignOffset" | "side" | "sideOffset" | "collisionAvoidance"
  >) {
  const searchable = React.useContext(SearchableContext)
  return (
    <DropdownMenuPortal>
      <MenuPrimitive.Positioner
        data-slot="dropdown-menu-positioner"
        align={align}
        alignOffset={alignOffset}
        side={side}
        sideOffset={sideOffset}
        // A searchable list shrinks to the available height instead of sliding off its anchor.
        collisionAvoidance={
          collisionAvoidance ?? (searchable ? { side: "flip", align: "none" } : undefined)
        }
      >
        <MenuPrimitive.Popup
          data-slot="dropdown-menu-content"
          className={cn(
            overlayVariants({ surface: "menu" }),
            // With a search field, the field stays pinned and the list scrolls beneath it.
            "has-data-menu-search:flex has-data-menu-search:max-h-(--available-height) has-data-menu-search:flex-col has-data-menu-search:overflow-hidden has-data-menu-search:p-0",
            className,
          )}
          {...props}
        />
      </MenuPrimitive.Positioner>
    </DropdownMenuPortal>
  )
}

function DropdownMenuGroup({ ...props }: MenuPrimitive.Group.Props) {
  return <MenuPrimitive.Group data-slot="dropdown-menu-group" {...props} />
}

function DropdownMenuLabel({
  className,
  inset,
  ...props
}: MenuPrimitive.GroupLabel.Props & {
  inset?: boolean
}) {
  return (
    <MenuPrimitive.GroupLabel
      data-slot="dropdown-menu-label"
      data-inset={inset}
      className={cn("ui-menu-label", className)}
      {...props}
    />
  )
}

function DropdownMenuItem({
  className,
  inset,
  variant = "default",
  ...props
}: MenuPrimitive.Item.Props & {
  inset?: boolean
  variant?: "default" | "destructive"
}) {
  return (
    <MenuPrimitive.Item
      data-slot="dropdown-menu-item"
      data-inset={inset}
      data-variant={variant}
      className={cn("group/dropdown-menu-item", menuItemClass(), className)}
      {...props}
    />
  )
}

function DropdownMenuSub({
  searchable,
  ...props
}: MenuPrimitive.SubmenuRoot.Props & {
  /** Lets `DropdownMenuSearch` filter this submenu's items. */
  searchable?: DropdownMenuSearchable
}) {
  return withSearch(
    searchable,
    <MenuPrimitive.SubmenuRoot data-slot="dropdown-menu-sub" {...props} />,
  )
}

/** Search field for a `searchable` menu. Place it first in the content, before `DropdownMenuList`. */
function DropdownMenuSearch({
  className,
  icon = <SearchIcon />,
  ...props
}: MenuPrimitive.Input.Props & {
  /** Leading icon; pass `null` for a plain field. */
  icon?: React.ReactNode
}) {
  return (
    <div data-slot="command-input-wrapper" data-menu-search="">
      <InputGroup>
        <MenuPrimitive.Input
          data-slot="command-input"
          // Without the icon addon, the input takes the gutter the addon would have provided.
          className={cn("ui-field-text", !icon && "ps-(--ui-field-gutter)", className)}
          {...props}
        />
        {icon && <InputGroupAddon>{icon}</InputGroupAddon>}
      </InputGroup>
    </div>
  )
}

/** The filtered items of a searchable menu. Scrolls beneath the search field. */
function DropdownMenuList({ className, ...props }: MenuPrimitive.List.Props) {
  return (
    <MenuPrimitive.List
      data-slot="dropdown-menu-list"
      className={cn("ui-menu-list max-h-72 min-h-0 overflow-y-auto overscroll-contain", className)}
      {...props}
    />
  )
}

/** Shown in a searchable menu when no items match the query. */
function DropdownMenuEmpty({ className, ...props }: MenuPrimitive.Empty.Props) {
  return (
    <MenuPrimitive.Empty
      data-slot="dropdown-menu-empty"
      className={cn("ui-menu-empty", className)}
      {...props}
    />
  )
}

function DropdownMenuSubTrigger({
  className,
  inset,
  children,
  ...props
}: MenuPrimitive.SubmenuTrigger.Props & {
  inset?: boolean
}) {
  return (
    <MenuPrimitive.SubmenuTrigger
      data-slot="dropdown-menu-sub-trigger"
      data-inset={inset}
      className={cn(
        menuItemClass(),
        // A shortcut already takes the free space, so the arrow follows it directly.
        "[&>.ui-menu-shortcut~.ui-menu-arrow]:ms-0",
        className,
      )}
      {...props}
    >
      {children}
      <ChevronRightIcon className="ui-menu-arrow" />
    </MenuPrimitive.SubmenuTrigger>
  )
}

function DropdownMenuSubContent({
  align = "start",
  alignOffset,
  side = "right",
  sideOffset,
  className,
  ...props
}: React.ComponentProps<typeof DropdownMenuContent>) {
  return (
    <DropdownMenuContent
      data-slot="dropdown-menu-sub-content"
      className={cn(
        "ui-submenu",
        alignOffset === undefined && "ui-align-submenu",
        sideOffset === undefined && "ui-join-submenu",
        className,
      )}
      align={align}
      alignOffset={alignOffset ?? 0}
      side={side}
      sideOffset={sideOffset ?? 0}
      {...props}
    />
  )
}

function DropdownMenuCheckboxItem({
  className,
  children,
  checked,
  inset,
  ...props
}: MenuPrimitive.CheckboxItem.Props & {
  inset?: boolean
}) {
  return (
    <MenuPrimitive.CheckboxItem
      data-slot="dropdown-menu-checkbox-item"
      data-inset={inset}
      className={cn(menuItemClass({ indicator: "end" }), className)}
      checked={checked}
      {...props}
    >
      <span className="ui-menu-indicator" data-slot="dropdown-menu-checkbox-item-indicator">
        <MenuPrimitive.CheckboxItemIndicator>
          <CheckIcon className="ui-menu-check" />
        </MenuPrimitive.CheckboxItemIndicator>
      </span>
      {children}
    </MenuPrimitive.CheckboxItem>
  )
}

function DropdownMenuRadioGroup({ ...props }: MenuPrimitive.RadioGroup.Props) {
  return <MenuPrimitive.RadioGroup data-slot="dropdown-menu-radio-group" {...props} />
}

function DropdownMenuRadioItem({
  className,
  children,
  inset,
  ...props
}: MenuPrimitive.RadioItem.Props & {
  inset?: boolean
}) {
  return (
    <MenuPrimitive.RadioItem
      data-slot="dropdown-menu-radio-item"
      data-inset={inset}
      className={cn(menuItemClass({ indicator: "end" }), className)}
      {...props}
    >
      <span className="ui-menu-indicator" data-slot="dropdown-menu-radio-item-indicator">
        <MenuPrimitive.RadioItemIndicator>
          <CheckIcon className="ui-menu-check" />
        </MenuPrimitive.RadioItemIndicator>
      </span>
      {children}
    </MenuPrimitive.RadioItem>
  )
}

function DropdownMenuSeparator({ className, ...props }: MenuPrimitive.Separator.Props) {
  return (
    <MenuPrimitive.Separator
      data-slot="dropdown-menu-separator"
      className={cn("ui-menu-divider", className)}
      {...props}
    />
  )
}

function DropdownMenuShortcut({ className, ...props }: React.ComponentProps<"span">) {
  return (
    <span
      data-slot="dropdown-menu-shortcut"
      className={cn("ui-menu-shortcut", className)}
      {...props}
    />
  )
}

export {
  DropdownMenu,
  DropdownMenuPortal,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuLabel,
  DropdownMenuItem,
  DropdownMenuCheckboxItem,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuSub,
  DropdownMenuSubTrigger,
  DropdownMenuSubContent,
  DropdownMenuSearch,
  DropdownMenuList,
  DropdownMenuEmpty,
  type DropdownMenuSearchable,
}

import * as React from "react"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@amenus/ui/components/alert-dialog"
import { Button, InlineButton } from "@amenus/ui/components/button"
import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuSeparator,
  ContextMenuShortcut,
  ContextMenuTrigger,
} from "@amenus/ui/components/context-menu"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuTrigger,
} from "@amenus/ui/components/dropdown-menu"
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemTitle,
} from "@amenus/ui/components/item"
import { MoreHorizontal } from "@amenus/ui/lib/icons"
import type {
  CollectionCommand,
  CollectionItem,
  CollectionRowCommandsBinding,
} from "@amenus/ui/patterns/bindings"

export type RowActionsAccess =
  | "visible-menu"
  | "button-and-context"
  | "context-only"
  | "direct-action"
  | "reveal-on-hover"
  | "none"

export type RowActionsProps = {
  decisionId?: string
  access: RowActionsAccess
  commands?: readonly CollectionCommand[] | CollectionRowCommandsBinding
}

type RowContextValue = {
  itemLabel: string
  commands: readonly CollectionCommand[]
}

const CollectionRowContext = React.createContext<RowContextValue | null>(null)

function partitionCommands(commands: readonly CollectionCommand[]) {
  const normal = commands.filter((c) => !c.destructive)
  const destructive = commands.filter((c) => c.destructive)
  return { normal, destructive }
}

export function CommandConfirmDialog({
  pending,
  onClose,
}: {
  pending: {
    title: string
    description: string
    actionLabel: string
    onConfirm: () => void
  } | null
  onClose: () => void
}) {
  return (
    <AlertDialog
      open={pending !== null}
      onOpenChange={(open) => {
        if (!open) onClose()
      }}
    >
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{pending?.title}</AlertDialogTitle>
          <AlertDialogDescription>{pending?.description}</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <AlertDialogAction
            variant="destructive"
            onClick={() => {
              pending?.onConfirm()
              onClose()
            }}
          >
            {pending?.actionLabel ?? "Continue"}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}

export function useCommandRunner() {
  const [pending, setPending] = React.useState<{
    title: string
    description: string
    actionLabel: string
    onConfirm: () => void
  } | null>(null)

  const run = React.useCallback((command: CollectionCommand) => {
    if (command.disabled) return
    if (command.confirm) {
      setPending({
        title: command.confirm.title,
        description: command.confirm.description,
        actionLabel: command.confirm.actionLabel ?? command.label,
        onConfirm: command.onRun,
      })
      return
    }
    command.onRun()
  }, [])

  return { pending, clearPending: () => setPending(null), run }
}

export function RowActionsControls({
  access,
  itemLabel,
  commands,
  disabled,
  hidden,
  onRun,
}: {
  access: RowActionsAccess
  itemLabel: string
  commands: readonly CollectionCommand[]
  disabled?: boolean
  hidden?: boolean
  onRun: (command: CollectionCommand) => void
}) {
  if (hidden || access === "none" || access === "context-only" || commands.length === 0) {
    return null
  }

  const renderMenu = (menuCommands: readonly CollectionCommand[], label: string) => {
    const { normal, destructive } = partitionCommands(menuCommands)
    return (
      <DropdownMenu>
        <DropdownMenuTrigger
          render={
            <Button
              variant="ghost"
              size="sm"
              iconOnly
              disabled={disabled}
              aria-label={label}
              title="Actions"
              onClick={(event) => event.stopPropagation()}
            />
          }
        >
          <MoreHorizontal />
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          {normal.map((cmd) => {
            const Icon = cmd.icon
            return (
              <DropdownMenuItem
                key={cmd.id}
                disabled={disabled || cmd.disabled}
                onClick={() => onRun(cmd)}
              >
                {Icon && <Icon />}
                {cmd.label}
                {cmd.shortcut && <DropdownMenuShortcut>{cmd.shortcut}</DropdownMenuShortcut>}
              </DropdownMenuItem>
            )
          })}
          {normal.length > 0 && destructive.length > 0 && <DropdownMenuSeparator />}
          {destructive.map((cmd) => {
            const Icon = cmd.icon
            return (
              <DropdownMenuItem
                key={cmd.id}
                variant="destructive"
                disabled={disabled || cmd.disabled}
                onClick={() => onRun(cmd)}
              >
                {Icon && <Icon />}
                {cmd.label}
                {cmd.shortcut && <DropdownMenuShortcut>{cmd.shortcut}</DropdownMenuShortcut>}
              </DropdownMenuItem>
            )
          })}
        </DropdownMenuContent>
      </DropdownMenu>
    )
  }

  if (access === "direct-action") {
    const primary = commands.find((c) => c.primary) ?? commands[0]!
    const rest = commands.filter((c) => c.id !== primary.id)
    const PrimaryIcon = primary.icon
    return (
      <div data-slot="collection-row-actions">
        <Button
          variant={primary.destructive ? "destructive" : "outline"}
          size="xs"
          disabled={disabled || primary.disabled}
          onClick={(event) => {
            event.stopPropagation()
            onRun(primary)
          }}
        >
          {PrimaryIcon && <PrimaryIcon />}
          {primary.label}
        </Button>
        {rest.length > 0 && renderMenu(rest, `More actions for ${itemLabel}`)}
      </div>
    )
  }

  const menu = renderMenu(commands, `Actions for ${itemLabel}`)

  if (access === "reveal-on-hover") {
    return <ItemActions reveal>{menu}</ItemActions>
  }

  return <div data-slot="collection-row-actions">{menu}</div>
}

export function RowContextMenuShell({
  enabled,
  itemLabel,
  commands,
  disabled,
  onRun,
  renderTrigger,
  preserveSlot,
  children,
}: {
  enabled: boolean
  itemLabel: string
  commands: readonly CollectionCommand[]
  disabled?: boolean
  onRun: (command: CollectionCommand) => void
  renderTrigger?: React.ReactElement
  preserveSlot?: string
  children: React.ReactNode
}) {
  if (!enabled || commands.length === 0) {
    if (renderTrigger) {
      return React.cloneElement(renderTrigger, undefined, children)
    }
    return <>{children}</>
  }

  const { normal, destructive } = partitionCommands(commands)

  const triggerRender = renderTrigger
    ? preserveSlot
      ? (triggerProps: React.HTMLAttributes<HTMLElement>) =>
          React.cloneElement(renderTrigger, {
            ...triggerProps,
            "data-slot": preserveSlot,
          } as Record<string, unknown>)
      : renderTrigger
    : undefined

  return (
    <ContextMenu>
      <ContextMenuTrigger render={triggerRender}>{children}</ContextMenuTrigger>
      <ContextMenuContent aria-label={`Actions for ${itemLabel}`}>
        {normal.map((cmd) => {
          const Icon = cmd.icon
          return (
            <ContextMenuItem
              key={cmd.id}
              disabled={disabled || cmd.disabled}
              onClick={() => onRun(cmd)}
            >
              {Icon && <Icon />}
              {cmd.label}
              {cmd.shortcut && <ContextMenuShortcut>{cmd.shortcut}</ContextMenuShortcut>}
            </ContextMenuItem>
          )
        })}
        {normal.length > 0 && destructive.length > 0 && <ContextMenuSeparator />}
        {destructive.map((cmd) => {
          const Icon = cmd.icon
          return (
            <ContextMenuItem
              key={cmd.id}
              variant="destructive"
              disabled={disabled || cmd.disabled}
              onClick={() => onRun(cmd)}
            >
              {Icon && <Icon />}
              {cmd.label}
              {cmd.shortcut && <ContextMenuShortcut>{cmd.shortcut}</ContextMenuShortcut>}
            </ContextMenuItem>
          )
        })}
      </ContextMenuContent>
    </ContextMenu>
  )
}

export function RowActions({ access, commands }: RowActionsProps) {
  const rowCtx = React.useContext(CollectionRowContext)
  const { pending, clearPending, run } = useCommandRunner()

  if (!rowCtx) return null
  const resolvedCommands = Array.isArray(commands) ? commands : rowCtx.commands
  return (
    <>
      <RowActionsControls
        access={access}
        itemLabel={rowCtx.itemLabel}
        commands={resolvedCommands}
        onRun={run}
      />
      <CommandConfirmDialog pending={pending} onClose={clearPending} />
    </>
  )
}

export type CollectionRowProps = {
  item: Pick<CollectionItem, "id" | "title"> | { id: string; title?: string; name?: string }
  interactive?: boolean
  children: React.ReactNode
}

export function CollectionRow({ item, interactive = true, children }: CollectionRowProps) {
  const { pending, clearPending, run } = useCommandRunner()
  const childArray = React.Children.toArray(children)
  const actionsEl = childArray.find(
    (child): child is React.ReactElement<RowActionsProps> =>
      React.isValidElement(child) && child.type === RowActions,
  )

  const itemLabel = ("title" in item && item.title) || ("name" in item && item.name) || item.id
  const rawCommands = actionsEl?.props.commands
  const commands: readonly CollectionCommand[] = Array.isArray(rawCommands) ? rawCommands : []
  const access = actionsEl?.props.access ?? "none"
  const hasContextMenu =
    (access === "button-and-context" || access === "context-only") && commands.length > 0

  return (
    <CollectionRowContext.Provider value={{ itemLabel, commands }}>
      <RowContextMenuShell
        enabled={hasContextMenu}
        itemLabel={itemLabel}
        commands={commands}
        onRun={run}
        preserveSlot="item"
        renderTrigger={<Item interactive={interactive} size="default" />}
      >
        {children}
      </RowContextMenuShell>
      <CommandConfirmDialog pending={pending} onClose={clearPending} />
    </CollectionRowContext.Provider>
  )
}

export type RowTitleProps = {
  text: string
  description?: string
  onOpen?: () => void
}

export function RowTitle({ text, description, onOpen }: RowTitleProps) {
  return (
    <ItemContent>
      <ItemTitle>
        {onOpen ? (
          <InlineButton data-collection-title="" onClick={onOpen}>
            {text}
          </InlineButton>
        ) : (
          <span>{text}</span>
        )}
      </ItemTitle>
      {description && <ItemDescription>{description}</ItemDescription>}
    </ItemContent>
  )
}

export type RowMetaProps = {
  label?: string
  value: string | number
}

export function RowMeta({ label, value }: RowMetaProps) {
  return (
    <span data-slot="collection-list-meta" aria-label={label ? `${label}: ${value}` : undefined}>
      {value}
    </span>
  )
}

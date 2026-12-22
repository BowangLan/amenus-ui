import * as React from "react"
import { Badge } from "@amenus/ui/components/badge"
import { Button } from "@amenus/ui/components/button"
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardMeta,
  CardTitle,
} from "@amenus/ui/components/card"
import { Checkbox } from "@amenus/ui/components/checkbox"
import { Empty, EmptyDescription, EmptyHeader, EmptyTitle } from "@amenus/ui/components/empty"
import { InputGroup, InputGroupAddon, InputGroupInput } from "@amenus/ui/components/input-group"
import { Spinner } from "@amenus/ui/components/spinner"
import { StatusBadge } from "@amenus/ui/components/status-badge"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@amenus/ui/components/table"
import { ChevronDown, ChevronRight, Search, X } from "@amenus/ui/lib/icons"
import {
  fieldText,
  type CollectionAction,
  type CollectionCommand,
  type CollectionFieldSpec,
  type CollectionSearchBinding,
  type CollectionTone,
} from "@amenus/ui/patterns/bindings"
import {
  collectDescendantIds,
  computeNodeCheckState,
  filterTreeNodes,
  type TreeCheckState,
  type TreeNode,
} from "@amenus/ui/patterns/tree-helpers"
import {
  CommandConfirmDialog,
  RowActions,
  RowActionsControls,
  useCommandRunner,
  type RowActionsProps,
} from "@amenus/ui/patterns/row-actions"

export {
  collectDescendantIds,
  computeNodeCheckState,
  filterTreeNodes,
  type TreeCheckState,
  type TreeNode,
}

export type TreeVariant = "outline" | "tree-table" | "checkable"
export type TreeSurface = "card" | "plain"
export type TreeDensity = "default" | "compact"

export type TreeSelectionBinding = {
  checkedIds: readonly string[]
  onToggleNode: (nodeId: string, checked: boolean) => void
  onClear?: () => void
}

export type TreeRowCommandsBinding = {
  forNode: (node: TreeNode) => readonly CollectionCommand[]
}

export type TreeBindings = {
  nodes: readonly TreeNode[]
  expandedIds: readonly string[]
  onToggleExpand: (nodeId: string) => void
  onExpandAll?: () => void
  onCollapseAll?: () => void
  activeId?: string | null
  onSelectNode?: (nodeId: string) => void
  search?: CollectionSearchBinding
  fields?: readonly CollectionFieldSpec[]
  selection?: TreeSelectionBinding
  rowCommands?: TreeRowCommandsBinding
  primaryAction?: CollectionAction
}

type FlatTreeEntry = {
  node: TreeNode
  depth: number
  parentId: string | null
  hasBranch: boolean
  isExpanded: boolean
}

function flattenVisibleTree(
  nodes: readonly TreeNode[],
  expandedSet: ReadonlySet<string>,
  forceExpand: boolean,
  depth = 0,
  parentId: string | null = null,
): FlatTreeEntry[] {
  const entries: FlatTreeEntry[] = []
  for (const node of nodes) {
    const hasBranch = Boolean((node.children && node.children.length > 0) || node.hasChildren)
    const isExpanded = hasBranch && (forceExpand || expandedSet.has(node.id))
    entries.push({ node, depth, parentId, hasBranch, isExpanded })
    if (isExpanded && node.children && node.children.length > 0) {
      entries.push(
        ...flattenVisibleTree(node.children, expandedSet, forceExpand, depth + 1, node.id),
      )
    }
  }
  return entries
}

export type TreeHeaderProps = {
  title: string
  description?: string
  badge?: string
  primaryAction?: CollectionAction
}

export type TreeToolbarProps = {
  search?: CollectionSearchBinding
  onExpandAll?: () => void
  onCollapseAll?: () => void
}

type TreeViewBaseProps = {
  decisionId?: string
  surface?: TreeSurface
  density?: TreeDensity
  ariaLabel?: string
  nodes: readonly TreeNode[]
  expandedIds: readonly string[]
  onToggleExpand: (nodeId: string) => void
  activeId?: string | null
  onSelectNode?: (nodeId: string) => void
  search?: CollectionSearchBinding
  children?: React.ReactNode
}

export type TreeViewProps =
  | (TreeViewBaseProps & {
      variant: "outline"
      fields?: never
      selection?: never
    })
  | (TreeViewBaseProps & {
      variant: "tree-table"
      fields: readonly CollectionFieldSpec[]
      selection?: never
    })
  | (TreeViewBaseProps & {
      variant: "checkable"
      selection: TreeSelectionBinding
      fields?: never
    })

export function TreeHeader(_props: TreeHeaderProps) {
  return null
}

export function TreeToolbar(_props: TreeToolbarProps) {
  return null
}

function renderStatus(label: string, tone: CollectionTone = "neutral") {
  if (tone === "danger") {
    return (
      <Badge variant="secondary" intent="danger">
        {label}
      </Badge>
    )
  }
  return <StatusBadge tone={tone}>{label}</StatusBadge>
}

export function TreeView(props: TreeViewProps) {
  const {
    variant,
    surface = "card",
    density = "default",
    ariaLabel = "Hierarchy tree",
    nodes,
    expandedIds,
    onToggleExpand,
    activeId,
    onSelectNode,
    search: searchProp,
    children,
  } = props

  const fields = variant === "tree-table" ? props.fields : undefined
  const selection = variant === "checkable" ? props.selection : undefined

  const { pending, clearPending, run } = useCommandRunner()
  const rowRefs = React.useRef<Map<string, HTMLElement>>(new Map())

  const childArray = React.Children.toArray(children)
  const headerEl = childArray.find(
    (c): c is React.ReactElement<TreeHeaderProps> =>
      React.isValidElement(c) && c.type === TreeHeader,
  )
  const toolbarEl = childArray.find(
    (c): c is React.ReactElement<TreeToolbarProps> =>
      React.isValidElement(c) && c.type === TreeToolbar,
  )
  const rowActionsEl = childArray.find(
    (c): c is React.ReactElement<RowActionsProps> =>
      React.isValidElement(c) && c.type === RowActions,
  )

  const search = toolbarEl?.props.search ?? searchProp
  const query = search?.value ?? ""
  const filteredNodes = filterTreeNodes(nodes, query)
  const expandedSet = new Set(expandedIds)
  const checkedSet = new Set(selection?.checkedIds ?? [])
  const visibleEntries = flattenVisibleTree(filteredNodes, expandedSet, query.trim().length > 0)

  const focusNode = (nodeId: string) => {
    rowRefs.current.get(nodeId)?.focus()
  }

  const handleKeyDown = (event: React.KeyboardEvent, entry: FlatTreeEntry, index: number) => {
    if (event.key === "ArrowDown") {
      event.preventDefault()
      const next = visibleEntries[index + 1]
      if (next) focusNode(next.node.id)
    } else if (event.key === "ArrowUp") {
      event.preventDefault()
      const prev = visibleEntries[index - 1]
      if (prev) focusNode(prev.node.id)
    } else if (event.key === "ArrowRight") {
      event.preventDefault()
      if (entry.hasBranch && !entry.isExpanded) {
        onToggleExpand(entry.node.id)
      } else if (entry.hasBranch && entry.isExpanded) {
        const firstChild = visibleEntries[index + 1]
        if (firstChild && firstChild.parentId === entry.node.id) {
          focusNode(firstChild.node.id)
        }
      }
    } else if (event.key === "ArrowLeft") {
      event.preventDefault()
      if (entry.hasBranch && entry.isExpanded) {
        onToggleExpand(entry.node.id)
      } else if (entry.parentId) {
        focusNode(entry.parentId)
      }
    } else if (event.key === "Home") {
      event.preventDefault()
      if (visibleEntries[0]) focusNode(visibleEntries[0].node.id)
    } else if (event.key === "End") {
      event.preventDefault()
      const last = visibleEntries[visibleEntries.length - 1]
      if (last) focusNode(last.node.id)
    } else if (event.key === "Enter" || event.key === " ") {
      event.preventDefault()
      if (selection && !entry.node.disabled) {
        const state = computeNodeCheckState(entry.node, checkedSet)
        selection.onToggleNode(entry.node.id, state !== "checked")
      } else if (onSelectNode) {
        onSelectNode(entry.node.id)
      } else if (entry.hasBranch) {
        onToggleExpand(entry.node.id)
      }
    }
  }

  const renderToggle = (entry: FlatTreeEntry) => {
    if (!entry.hasBranch) {
      return <span data-slot="tree-node-toggle" aria-hidden="true" />
    }
    return (
      <Button
        type="button"
        variant="ghost"
        size="icon-xs"
        tabIndex={-1}
        aria-label={
          entry.isExpanded ? `Collapse ${entry.node.label}` : `Expand ${entry.node.label}`
        }
        onClick={(e) => {
          e.stopPropagation()
          onToggleExpand(entry.node.id)
        }}
      >
        {entry.node.loading ? (
          <Spinner />
        ) : entry.isExpanded ? (
          <ChevronDown aria-hidden="true" />
        ) : (
          <ChevronRight aria-hidden="true" />
        )}
      </Button>
    )
  }

  const toolbarBlock =
    search || toolbarEl?.props.onExpandAll || toolbarEl?.props.onCollapseAll || selection ? (
      <div data-slot="tree-toolbar">
        {search && (
          <div data-slot="tree-search">
            <InputGroup>
              <InputGroupAddon align="inline-start">
                <Search aria-hidden="true" />
              </InputGroupAddon>
              <InputGroupInput
                type="search"
                value={search.value}
                onChange={(e) => search.onChange(e.target.value)}
                placeholder={search.placeholder ?? "Filter hierarchy…"}
                aria-label={search.label ?? "Filter hierarchy"}
              />
              {search.value && (
                <InputGroupAddon align="inline-end">
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-xs"
                    aria-label="Clear filter"
                    onClick={() => search.onChange("")}
                  >
                    <X aria-hidden="true" />
                  </Button>
                </InputGroupAddon>
              )}
            </InputGroup>
          </div>
        )}
        <div data-slot="tree-toolbar-actions">
          {selection && selection.checkedIds.length > 0 && (
            <>
              <Badge variant="secondary">{selection.checkedIds.length} selected</Badge>
              {selection.onClear && (
                <Button type="button" variant="ghost" size="sm" onClick={selection.onClear}>
                  Clear
                </Button>
              )}
            </>
          )}
          {toolbarEl?.props.onExpandAll && (
            <Button type="button" variant="ghost" size="sm" onClick={toolbarEl.props.onExpandAll}>
              Expand all
            </Button>
          )}
          {toolbarEl?.props.onCollapseAll && (
            <Button type="button" variant="ghost" size="sm" onClick={toolbarEl.props.onCollapseAll}>
              Collapse all
            </Button>
          )}
        </div>
      </div>
    ) : null

  const emptyBlock = (
    <Empty>
      <EmptyHeader>
        <EmptyTitle>{query.trim() ? "No matching nodes" : "No items yet"}</EmptyTitle>
        <EmptyDescription>
          {query.trim()
            ? "Try a different filter term to reveal matching branches."
            : "Hierarchical items will appear here once added."}
        </EmptyDescription>
      </EmptyHeader>
    </Empty>
  )

  const renderTreeBody = () => {
    if (visibleEntries.length === 0) return emptyBlock

    if (variant === "tree-table" && fields) {
      const hasRowActions = Boolean(rowActionsEl && rowActionsEl.props.access !== "none")
      return (
        <div data-slot="tree-table-scroll">
          <Table flush={surface === "card"} compact={density === "compact"}>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                {fields.map((spec) => (
                  <TableHead key={spec.key}>{spec.label}</TableHead>
                ))}
                {hasRowActions && (
                  <TableHead>
                    <span className="sr-only">Actions</span>
                  </TableHead>
                )}
              </TableRow>
            </TableHeader>
            <TableBody>
              {visibleEntries.map((entry, index) => {
                const Icon = entry.node.icon
                const nodeCommands = rowActionsEl?.props.commands
                  ? ((rowActionsEl.props.commands as unknown as TreeRowCommandsBinding).forNode?.(
                      entry.node,
                    ) ?? [])
                  : []
                return (
                  <TableRow
                    key={entry.node.id}
                    ref={(el) => {
                      if (el) rowRefs.current.set(entry.node.id, el)
                      else rowRefs.current.delete(entry.node.id)
                    }}
                    tabIndex={index === 0 ? 0 : -1}
                    aria-level={entry.depth + 1}
                    aria-expanded={entry.hasBranch ? entry.isExpanded : undefined}
                    data-state={activeId === entry.node.id ? "selected" : undefined}
                    onClick={() => onSelectNode?.(entry.node.id)}
                    onKeyDown={(e) => handleKeyDown(e, entry, index)}
                  >
                    <TableCell>
                      <div
                        data-slot="tree-node-indent"
                        style={{ paddingInlineStart: `${entry.depth * 1.25}rem` }}
                      >
                        {renderToggle(entry)}
                        {Icon && <Icon aria-hidden="true" />}
                        <span data-slot="tree-node-label">{entry.node.label}</span>
                        {entry.node.code && <CardMeta>{entry.node.code}</CardMeta>}
                      </div>
                    </TableCell>
                    {fields.map((spec) => {
                      const raw = entry.node.fields?.[spec.key]
                      return (
                        <TableCell key={spec.key}>
                          {spec.kind === "status" && entry.node.status
                            ? renderStatus(entry.node.status.label, entry.node.status.tone)
                            : raw !== undefined
                              ? fieldText(raw)
                              : "—"}
                        </TableCell>
                      )
                    })}
                    {hasRowActions && rowActionsEl && (
                      <TableCell>
                        <RowActionsControls
                          access={rowActionsEl.props.access}
                          commands={nodeCommands}
                          onRun={run}
                          itemLabel={entry.node.label}
                        />
                      </TableCell>
                    )}
                  </TableRow>
                )
              })}
            </TableBody>
          </Table>
        </div>
      )
    }

    return (
      <ul role="tree" aria-label={ariaLabel} data-slot="tree-list">
        {visibleEntries.map((entry, index) => {
          const Icon = entry.node.icon
          const checkState = selection ? computeNodeCheckState(entry.node, checkedSet) : undefined
          return (
            <li
              key={entry.node.id}
              role="treeitem"
              ref={(el) => {
                if (el) rowRefs.current.set(entry.node.id, el)
                else rowRefs.current.delete(entry.node.id)
              }}
              tabIndex={index === 0 ? 0 : -1}
              aria-level={entry.depth + 1}
              aria-expanded={entry.hasBranch ? entry.isExpanded : undefined}
              aria-selected={activeId === entry.node.id}
              aria-checked={
                checkState === "indeterminate"
                  ? "mixed"
                  : checkState === "checked"
                    ? true
                    : checkState === "unchecked"
                      ? false
                      : undefined
              }
              data-slot="tree-node-row"
              data-active={activeId === entry.node.id ? "true" : undefined}
              style={{
                paddingInlineStart: `calc(var(--ui-card-px, 0.75rem) + ${entry.depth * 1.25}rem)`,
              }}
              onClick={() => {
                if (selection && !entry.node.disabled) {
                  selection.onToggleNode(entry.node.id, checkState !== "checked")
                } else if (onSelectNode) {
                  onSelectNode(entry.node.id)
                } else if (entry.hasBranch) {
                  onToggleExpand(entry.node.id)
                }
              }}
              onKeyDown={(e) => handleKeyDown(e, entry, index)}
            >
              {renderToggle(entry)}
              {selection && (
                <Checkbox
                  aria-label={`Select ${entry.node.label}`}
                  checked={checkState === "checked"}
                  indeterminate={checkState === "indeterminate"}
                  disabled={entry.node.disabled}
                  onClick={(e) => e.stopPropagation()}
                  onCheckedChange={(checked) =>
                    selection.onToggleNode(entry.node.id, Boolean(checked))
                  }
                />
              )}
              {Icon && <Icon aria-hidden="true" />}
              <span data-slot="tree-node-label">{entry.node.label}</span>
              <span data-slot="tree-node-meta">
                {entry.node.status && renderStatus(entry.node.status.label, entry.node.status.tone)}
                {entry.node.badge && <Badge variant="secondary">{entry.node.badge}</Badge>}
              </span>
            </li>
          )
        })}
      </ul>
    )
  }

  const headerNode = headerEl ? (
    <CardHeader>
      <CardTitle>{headerEl.props.title}</CardTitle>
      {headerEl.props.description && (
        <CardDescription>{headerEl.props.description}</CardDescription>
      )}
      {(headerEl.props.badge || headerEl.props.primaryAction) && (
        <CardAction>
          {headerEl.props.badge && <Badge variant="secondary">{headerEl.props.badge}</Badge>}
          {headerEl.props.primaryAction && (
            <Button
              type="button"
              size="sm"
              disabled={headerEl.props.primaryAction.disabled}
              onClick={headerEl.props.primaryAction.onRun}
            >
              {headerEl.props.primaryAction.label}
            </Button>
          )}
        </CardAction>
      )}
    </CardHeader>
  ) : null

  return (
    <section
      aria-label={ariaLabel}
      data-slot="tree-view"
      data-variant={variant}
      data-density={density}
    >
      {surface === "card" ? (
        <Card>
          {headerNode}
          <CardContent>
            {toolbarBlock}
            {renderTreeBody()}
          </CardContent>
        </Card>
      ) : (
        <>
          {headerNode}
          {toolbarBlock}
          {renderTreeBody()}
        </>
      )}
      <CommandConfirmDialog pending={pending} onClose={clearPending} />
    </section>
  )
}

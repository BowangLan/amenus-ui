import * as React from "react"
import { Avatar, AvatarDetails, AvatarFallback, AvatarImage } from "@amenus/ui/components/avatar"
import { Badge } from "@amenus/ui/components/badge"
import { Button, InlineButton } from "@amenus/ui/components/button"
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardMeta,
  CardTitle,
} from "@amenus/ui/components/card"
import { Checkbox } from "@amenus/ui/components/checkbox"
import {
  Collapsible,
  CollapsibleChevron,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@amenus/ui/components/collapsible"
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@amenus/ui/components/dropdown-menu"
import { Empty, EmptyDescription, EmptyHeader, EmptyTitle } from "@amenus/ui/components/empty"
import { InputGroup, InputGroupAddon, InputGroupInput } from "@amenus/ui/components/input-group"
import {
  Item,
  ItemContent,
  ItemDescription,
  ItemGroup,
  ItemMedia,
  ItemSeparator,
  ItemTitle,
} from "@amenus/ui/components/item"
import { Kbd } from "@amenus/ui/components/kbd"
import { Progress, ProgressValue } from "@amenus/ui/components/progress"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@amenus/ui/components/select"
import { Separator } from "@amenus/ui/components/separator"
import {
  Sheet,
  SheetBody,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@amenus/ui/components/sheet"
import { StatusBadge } from "@amenus/ui/components/status-badge"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  TableValue,
} from "@amenus/ui/components/table"
import { Tabs, TabsList, TabsTrigger } from "@amenus/ui/components/tabs"
import {
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  ListFilter,
  Search,
  X,
} from "@amenus/ui/lib/icons"
import {
  computeVisibleViewCount,
  fieldText,
  useCollectionBindings,
  type CollectionAction,
  type CollectionBatchCommand,
  type CollectionBindings,
  type CollectionCommand,
  type CollectionDetailBinding,
  type CollectionEmptyBinding,
  type CollectionFieldRichValue,
  type CollectionFieldSpec,
  type CollectionFieldValue,
  type CollectionFilterFacet,
  type CollectionFiltersBinding,
  type CollectionGroup,
  type CollectionItem,
  type CollectionPaginationBinding,
  type CollectionRowCommandsBinding,
  type CollectionSearchBinding,
  type CollectionSelectionBinding,
  type CollectionSortBinding,
  type CollectionTone,
  type CollectionViewsBinding,
  type UseCollectionBindingsOptions,
} from "@amenus/ui/patterns/bindings"
import { DetailHostContext } from "@amenus/ui/patterns/detail-page"
import {
  CollectionRow,
  CommandConfirmDialog,
  RowActions,
  RowActionsControls,
  RowContextMenuShell,
  RowMeta,
  RowTitle,
  useCommandRunner,
  type RowActionsAccess,
  type RowActionsProps,
} from "@amenus/ui/patterns/row-actions"

export type CollectionSurface = "card" | "plain"
export type CollectionLayout = "table" | "list" | "cards"
export type CollectionDensity = "default" | "compact"
export type CollectionTableHeaderBehavior = "scrolling" | "sticky"
export type CollectionGrouping = "none" | "collapsible"
export type CollectionNarrowingMode =
  | "visible-controls"
  | "filter-menu"
  | "structured-query"
  | "search-only"
  | "none"
export type CollectionSortPlacement = "column-header" | "separate-control" | "none"
export type CollectionSelectionMode =
  | "selection-toolbar"
  | "contextual-commands"
  | "selection-summary"
  | "none"
export type RowActionSelectionBehavior = "disable" | "hide" | "keep"
export type CollectionDetailPresentation =
  | "expanded-row"
  | "adjacent-inspector"
  | "detail-view"
  | "sheet"
  | "none"
export type CollectionPaginationMode = "page-controls" | "load-more" | "show-all"

export type CollectionViewProps = {
  surface?: CollectionSurface
  ariaLabel?: string
  children: React.ReactNode
}

export type CollectionHeaderProps = {
  title: string
  description?: string
  badge?: string
  primaryAction?: CollectionAction
  secondaryActions?: readonly CollectionAction[]
}

export type CollectionToolbarProps = {
  children?: React.ReactNode
}

export type CollectionNarrowingProps = {
  decisionId?: string
  mode: CollectionNarrowingMode
  search?: CollectionSearchBinding
  filters?: CollectionFiltersBinding
  views?: CollectionViewsBinding
}

export type CollectionSortProps = {
  decisionId?: string
  placement: CollectionSortPlacement
  sort?: CollectionSortBinding
}

export type CollectionSelectionProps = {
  decisionId?: string
  mode: CollectionSelectionMode
  selection?: CollectionSelectionBinding
  commands?: readonly CollectionBatchCommand[]
  rowActionBehavior?: RowActionSelectionBehavior
}

export type CollectionFieldProps = {
  field: string
  label?: string
  align?: "start" | "end"
}

export type CollectionEmptyProps = CollectionEmptyBinding

type CollectionPresentationBaseProps = {
  decisionId?: string
  density?: CollectionDensity
  items: readonly CollectionItem[]
  fields: readonly CollectionFieldSpec[]
  empty?: CollectionEmptyBinding
  children?: React.ReactNode
}

export type CollectionPresentationProps =
  | (CollectionPresentationBaseProps & {
      layout: "table"
      headerBehavior?: CollectionTableHeaderBehavior
      headerDecisionId?: string
      grouping?: never
      groupingDecisionId?: never
      groups?: never
    })
  | (CollectionPresentationBaseProps & {
      layout: "list"
      grouping?: CollectionGrouping
      groupingDecisionId?: string
      groups?: readonly CollectionGroup[]
      headerBehavior?: never
      headerDecisionId?: never
    })
  | (CollectionPresentationBaseProps & {
      layout: "cards"
      headerBehavior?: never
      headerDecisionId?: never
      grouping?: never
      groupingDecisionId?: never
      groups?: never
    })

export type CollectionDetailProps = {
  decisionId?: string
  presentation: CollectionDetailPresentation
  detail?: CollectionDetailBinding
  children?: React.ReactNode
}

export type CollectionPaginationProps = {
  decisionId?: string
  mode: CollectionPaginationMode
  pagination?: CollectionPaginationBinding
}

type CoordinatedConfig = {
  surface: CollectionSurface
  sortPlacement: CollectionSortPlacement
  sort?: CollectionSortBinding
  selectionMode: CollectionSelectionMode
  selection?: CollectionSelectionBinding
  rowActionBehavior: RowActionSelectionBehavior
  detailPresentation: CollectionDetailPresentation
  detail?: CollectionDetailBinding
  items: readonly CollectionItem[]
  isFiltered: boolean
  onClearFilters?: () => void
  expandedIds: ReadonlySet<string>
  onToggleExpanded: (id: string) => void
  openDetail: (id: string) => void
  closeDetail: () => void
}

const CollectionContext = React.createContext<CoordinatedConfig | null>(null)

function countActiveFilters(filters?: CollectionFiltersBinding): number {
  if (!filters) return 0
  let count = 0
  for (const val of Object.values(filters.active)) {
    if (Array.isArray(val)) count += val.length
    else if (val && val !== "all") count += 1
  }
  return count
}

function isRichValue(val: CollectionFieldValue): val is CollectionFieldRichValue {
  return typeof val === "object" && val !== null
}

function renderStatusBadge(label: string, tone: CollectionTone = "neutral") {
  if (tone === "danger") {
    return (
      <Badge variant="secondary" intent="danger">
        {label}
      </Badge>
    )
  }
  return <StatusBadge tone={tone}>{label}</StatusBadge>
}

function renderFieldValue(
  spec: CollectionFieldSpec,
  value: CollectionFieldValue,
  item: CollectionItem,
  index: number,
) {
  const kind = spec.kind ?? "text"

  if (kind === "person") {
    const label = fieldText(value) || item.title
    const description = isRichValue(value) ? value.description : item.subtitle
    const initials =
      (isRichValue(value) ? value.initials : undefined) ??
      item.avatar?.initials ??
      label
        .split(/\s+/)
        .slice(0, 2)
        .map((part) => part[0] ?? "")
        .join("")
        .toUpperCase()
    const src = isRichValue(value) ? value.src : item.avatar?.src
    const colorIndex =
      (isRichValue(value) ? value.colorIndex : undefined) ?? item.avatar?.colorIndex ?? index
    return (
      <span data-slot="collection-cell-person">
        <Avatar size="sm">
          {src && <AvatarImage src={src} alt="" />}
          <AvatarFallback colorIndex={colorIndex}>{initials}</AvatarFallback>
        </Avatar>
        <AvatarDetails name={label} description={description ?? ""} />
      </span>
    )
  }

  if (kind === "status") {
    const label = fieldText(value)
    if (!label) return "—"
    const tone: CollectionTone = (isRichValue(value) ? value.tone : undefined) ?? "neutral"
    return renderStatusBadge(label, tone)
  }

  if (kind === "badge") {
    const label = fieldText(value)
    if (!label) return "—"
    const tone = isRichValue(value) ? value.tone : undefined
    const intent = tone === "neutral" || !tone ? undefined : tone
    return (
      <Badge variant="outline" intent={intent}>
        {label}
      </Badge>
    )
  }

  if (kind === "progress") {
    const pct =
      typeof value === "number"
        ? value
        : isRichValue(value) && value.progress !== undefined
          ? value.progress
          : Number(fieldText(value).replace("%", "")) || 0
    return (
      <div data-slot="collection-cell-progress">
        <Progress value={pct} inset highlightComplete aria-label={`${item.title} ${spec.label}`}>
          <ProgressValue>{(_, current) => `${Math.round(current ?? 0)}%`}</ProgressValue>
        </Progress>
      </div>
    )
  }

  if (kind === "number" || kind === "currency") {
    const text = fieldText(value)
    return <TableValue>{text || "—"}</TableValue>
  }

  return <span>{fieldText(value) || "—"}</span>
}

function resolveFields(
  fields: readonly CollectionFieldSpec[],
  overrides: readonly React.ReactElement<CollectionFieldProps>[],
): readonly CollectionFieldSpec[] {
  if (overrides.length === 0) return fields
  const byKey = new Map(fields.map((f) => [f.key, f]))
  const resolved: CollectionFieldSpec[] = []
  for (const el of overrides) {
    const base = byKey.get(el.props.field)
    if (base) {
      resolved.push({
        ...base,
        label: el.props.label ?? base.label,
        align: el.props.align ?? base.align,
      })
    } else {
      resolved.push({
        key: el.props.field,
        label: el.props.label ?? el.props.field,
        align: el.props.align,
      })
    }
  }
  return resolved
}

function DetailBody({
  item,
  fields,
  actions,
  onRun,
}: {
  item: CollectionItem
  fields: readonly CollectionFieldSpec[]
  actions: readonly CollectionCommand[]
  onRun: (cmd: CollectionCommand) => void
}) {
  const properties =
    item.detail?.properties ??
    fields.map((f) => ({
      label: f.label,
      value: fieldText(item.fields[f.key]) || "—",
      tone: isRichValue(item.fields[f.key])
        ? (item.fields[f.key] as CollectionFieldRichValue).tone
        : undefined,
    }))

  return (
    <div data-slot="collection-detail-pane">
      {item.detail?.summary && (
        <p data-slot="collection-plain-description">{item.detail.summary}</p>
      )}
      {item.detail?.description && (
        <p data-slot="collection-detail-description">{item.detail.description}</p>
      )}
      {properties.length > 0 && (
        <dl data-slot="collection-detail-fields">
          {properties.map((prop) => (
            <div key={prop.label} data-slot="collection-detail-field">
              <dt data-slot="collection-detail-term">{prop.label}</dt>
              <dd data-slot="collection-detail-value">
                {prop.tone ? renderStatusBadge(prop.value, prop.tone) : prop.value}
              </dd>
            </div>
          ))}
        </dl>
      )}
      {item.detail?.activity && item.detail.activity.length > 0 && (
        <>
          <Separator />
          <section aria-label="Activity">
            <CardMeta>Activity</CardMeta>
            <ul data-slot="collection-detail-activity">
              {item.detail.activity.map((entry) => (
                <li key={entry.id} data-slot="collection-detail-activity-item">
                  <span>
                    {entry.actor ? <strong>{entry.actor} </strong> : null}
                    {entry.text}
                  </span>
                  <CardMeta>{entry.time}</CardMeta>
                </li>
              ))}
            </ul>
          </section>
        </>
      )}
      {actions.length > 0 && (
        <div data-slot="collection-header-actions">
          {actions.map((cmd) => {
            const Icon = cmd.icon
            return (
              <Button
                key={cmd.id}
                size="sm"
                variant={cmd.destructive ? "destructive" : cmd.primary ? "default" : "outline"}
                disabled={cmd.disabled}
                onClick={() => onRun(cmd)}
              >
                {Icon && <Icon />}
                {cmd.label}
              </Button>
            )
          })}
        </div>
      )}
    </div>
  )
}

export function CollectionHeader({
  title,
  description,
  badge,
  primaryAction,
  secondaryActions,
}: CollectionHeaderProps) {
  const ctx = React.useContext(CollectionContext)
  const actions = (
    <div data-slot="collection-header-actions">
      {badge && <Badge variant="secondary">{badge}</Badge>}
      {secondaryActions?.map((action) => {
        const Icon = action.icon
        return (
          <Button
            key={action.id ?? action.label}
            variant="outline"
            disabled={action.disabled}
            onClick={action.onRun}
          >
            {Icon && <Icon />}
            {action.label}
          </Button>
        )
      })}
      {primaryAction && (
        <Button
          variant={primaryAction.intent === "destructive" ? "destructive" : "default"}
          disabled={primaryAction.disabled}
          onClick={primaryAction.onRun}
        >
          {primaryAction.icon && <primaryAction.icon />}
          {primaryAction.label}
        </Button>
      )}
    </div>
  )

  if (ctx?.surface === "plain") {
    return (
      <header data-slot="collection-plain-header">
        <div data-slot="collection-plain-heading">
          <h1 data-slot="collection-plain-title">{title}</h1>
          {description && <p data-slot="collection-plain-description">{description}</p>}
        </div>
        {(badge || primaryAction || (secondaryActions && secondaryActions.length > 0)) && actions}
      </header>
    )
  }

  return (
    <CardHeader>
      <CardTitle>{title}</CardTitle>
      {description && <CardDescription>{description}</CardDescription>}
      {(badge || primaryAction || (secondaryActions && secondaryActions.length > 0)) && (
        <CardAction>{actions}</CardAction>
      )}
    </CardHeader>
  )
}

export function CollectionToolbar({ children }: CollectionToolbarProps) {
  const ctx = React.useContext(CollectionContext)
  const childArray = React.Children.toArray(children)
  if (childArray.length === 0) return null

  const body = (
    <section aria-label="Collection controls" data-slot="collection-toolbar">
      {children}
    </section>
  )

  return ctx?.surface === "card" ? <CardContent>{body}</CardContent> : body
}

function FacetSelect({
  facet,
  value,
  onChange,
}: {
  facet: CollectionFilterFacet
  value: string
  onChange: (next: string) => void
}) {
  const selectedLabel =
    value === "all"
      ? `All ${facet.label.toLowerCase()}`
      : (facet.options.find((opt) => opt.value === value)?.label ?? value)
  return (
    <Select value={value} onValueChange={(next) => next && onChange(next)}>
      <SelectTrigger aria-label={`Filter by ${facet.label}`}>
        <SelectValue>{selectedLabel}</SelectValue>
      </SelectTrigger>
      <SelectContent>
        <SelectItem value="all">All {facet.label.toLowerCase()}</SelectItem>
        {facet.options.map((opt) => (
          <SelectItem key={opt.value} value={opt.value}>
            {opt.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}

function CollectionViewsBar({ views }: { views: CollectionViewsBinding }) {
  const containerRef = React.useRef<HTMLDivElement | null>(null)
  const measureListRef = React.useRef<HTMLDivElement | null>(null)
  const measureMoreRef = React.useRef<HTMLSpanElement | null>(null)
  const [visibleCount, setVisibleCount] = React.useState(views.options.length)

  const optionSignature = views.options
    .map((opt) => `${opt.value}:${opt.label}:${opt.count ?? ""}`)
    .join("|")

  React.useEffect(() => {
    const container = containerRef.current
    if (!container) return

    const recompute = () => {
      const containerWidth = container.getBoundingClientRect().width
      const measureItems = measureListRef.current
        ? Array.from(measureListRef.current.children).map((el) => el.getBoundingClientRect().width)
        : []
      const moreWidth = measureMoreRef.current?.getBoundingClientRect().width ?? 88
      if (measureItems.length !== views.options.length || containerWidth <= 0) {
        setVisibleCount(views.options.length)
        return
      }
      const next = computeVisibleViewCount({
        containerWidth,
        itemWidths: measureItems,
        moreButtonWidth: moreWidth,
        gap: 6,
        minVisible: 1,
      })
      setVisibleCount(next)
    }

    recompute()
    if (typeof ResizeObserver === "undefined") return
    const observer = new ResizeObserver(recompute)
    observer.observe(container)
    return () => observer.disconnect()
  }, [optionSignature, views.options.length])

  const clampedVisible = Math.min(views.options.length, Math.max(1, visibleCount))
  const visibleOptions = views.options.slice(0, clampedVisible)
  const overflowOptions = views.options.slice(clampedVisible)
  const activeOverflow = overflowOptions.find((opt) => opt.value === views.active)

  return (
    <div ref={containerRef} data-slot="collection-views">
      <Tabs value={views.active} onValueChange={(next) => next && views.onChange(String(next))}>
        <TabsList aria-label={views.label ?? "Views"}>
          {visibleOptions.map((opt) => (
            <TabsTrigger key={opt.value} value={opt.value}>
              {opt.label}
              {opt.count !== undefined && <CardMeta>{opt.count}</CardMeta>}
            </TabsTrigger>
          ))}
        </TabsList>
      </Tabs>
      {overflowOptions.length > 0 && (
        <DropdownMenu>
          <DropdownMenuTrigger
            render={
              <Button
                type="button"
                variant={activeOverflow ? "secondary" : "ghost"}
                size="sm"
                data-slot="collection-views-more"
                aria-label={
                  activeOverflow
                    ? `More ${views.label ?? "views"} (${activeOverflow.label} selected)`
                    : `More ${views.label ?? "views"}`
                }
              />
            }
          >
            <span>{activeOverflow ? `More · ${activeOverflow.label}` : "More"}</span>
            {!activeOverflow && <Badge variant="secondary">{overflowOptions.length}</Badge>}
            <ChevronDown aria-hidden="true" />
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuLabel>{views.label ?? "More views"}</DropdownMenuLabel>
            <DropdownMenuRadioGroup
              value={views.active}
              onValueChange={(next) => views.onChange(String(next))}
            >
              {overflowOptions.map((opt) => (
                <DropdownMenuRadioItem key={opt.value} value={opt.value}>
                  <span>{opt.label}</span>
                  {opt.count !== undefined && <CardMeta>{opt.count}</CardMeta>}
                </DropdownMenuRadioItem>
              ))}
            </DropdownMenuRadioGroup>
          </DropdownMenuContent>
        </DropdownMenu>
      )}
      <div aria-hidden="true" data-slot="collection-views-measure">
        <div ref={measureListRef} data-slot="collection-views-measure-list">
          {views.options.map((opt) => (
            <span key={opt.value} data-slot="collection-views-measure-item">
              {opt.label}
              {opt.count !== undefined ? ` ${opt.count}` : ""}
            </span>
          ))}
        </div>
        <span ref={measureMoreRef} data-slot="collection-views-measure-more">
          More 99
        </span>
      </div>
    </div>
  )
}

export function CollectionNarrowing({ mode, search, filters, views }: CollectionNarrowingProps) {
  const activeCount = countActiveFilters(filters)
  const hasActiveQuery = Boolean(search?.value.trim())
  const hasAnyActive = activeCount > 0 || hasActiveQuery

  const appendQueryToken = (token: string) => {
    if (!search) return
    const existing = search.value.trim()
    if (existing.split(/\s+/).includes(token)) {
      const next = existing
        .split(/\s+/)
        .filter((part) => part !== token)
        .join(" ")
      search.onChange(next)
    } else {
      search.onChange(existing ? `${existing} ${token}` : token)
    }
  }

  const clearEverything = () => {
    search?.onChange("")
    filters?.onClear()
  }

  return (
    <div data-slot="collection-narrowing">
      {views && views.options.length > 0 && <CollectionViewsBar views={views} />}

      {mode !== "none" && search && (
        <div data-slot="collection-search">
          <InputGroup>
            <InputGroupAddon>
              <Search />
            </InputGroupAddon>
            <InputGroupInput
              type="search"
              aria-label={search.label ?? "Search items"}
              placeholder={
                mode === "structured-query"
                  ? (search.placeholder ?? "Filter with key:value or keywords…")
                  : (search.placeholder ?? "Search…")
              }
              value={search.value}
              onChange={(event) => search.onChange(event.target.value)}
            />
            {search.shortcutHint && (
              <InputGroupAddon align="inline-end">
                <Kbd>{search.shortcutHint}</Kbd>
              </InputGroupAddon>
            )}
          </InputGroup>
        </div>
      )}

      {mode === "visible-controls" &&
        filters?.facets.map((facet) => {
          const current = filters.active[facet.key]
          const strValue = typeof current === "string" ? current : "all"
          return (
            <FacetSelect
              key={facet.key}
              facet={facet}
              value={strValue}
              onChange={(next) => filters.onChange(facet.key, next)}
            />
          )
        })}

      {mode === "filter-menu" && filters && (
        <DropdownMenu>
          <DropdownMenuTrigger render={<Button variant="outline" />}>
            <ListFilter />
            Filter
            {activeCount > 0 && <Badge variant="secondary">{activeCount}</Badge>}
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start">
            {filters.facets.map((facet, index) => {
              const current = filters.active[facet.key]
              return (
                <React.Fragment key={facet.key}>
                  {index > 0 && <DropdownMenuSeparator />}
                  <DropdownMenuGroup>
                    <DropdownMenuLabel>{facet.label}</DropdownMenuLabel>
                    {facet.multiple ? (
                      facet.options.map((opt) => {
                        const list = Array.isArray(current) ? current : []
                        const checked = list.includes(opt.value)
                        return (
                          <DropdownMenuCheckboxItem
                            key={opt.value}
                            checked={checked}
                            onCheckedChange={(isChecked) => {
                              const next = isChecked
                                ? [...list, opt.value]
                                : list.filter((item) => item !== opt.value)
                              filters.onChange(facet.key, next)
                            }}
                          >
                            {opt.label}
                          </DropdownMenuCheckboxItem>
                        )
                      })
                    ) : (
                      <DropdownMenuRadioGroup
                        value={typeof current === "string" ? current : "all"}
                        onValueChange={(next) => filters.onChange(facet.key, next)}
                      >
                        <DropdownMenuRadioItem value="all">
                          All {facet.label.toLowerCase()}
                        </DropdownMenuRadioItem>
                        {facet.options.map((opt) => (
                          <DropdownMenuRadioItem key={opt.value} value={opt.value}>
                            {opt.label}
                          </DropdownMenuRadioItem>
                        ))}
                      </DropdownMenuRadioGroup>
                    )}
                  </DropdownMenuGroup>
                </React.Fragment>
              )
            })}
            {activeCount > 0 && (
              <>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={filters.onClear}>
                  <X />
                  Clear filters
                </DropdownMenuItem>
              </>
            )}
          </DropdownMenuContent>
        </DropdownMenu>
      )}

      {mode !== "none" && hasAnyActive && (
        <Button variant="ghost" size="sm" onClick={clearEverything}>
          <X />
          Clear
        </Button>
      )}

      {mode === "structured-query" && filters && filters.facets.length > 0 && (
        <div data-slot="collection-query-chips" aria-label="Quick query filters">
          {filters.facets.slice(0, 3).flatMap((facet) =>
            facet.options.slice(0, 2).map((opt) => {
              const token = `${facet.key}:${opt.value}`
              const active = search?.value.split(/\s+/).includes(token) ?? false
              return (
                <Button
                  key={token}
                  size="xs"
                  variant={active ? "secondary" : "outline"}
                  aria-pressed={active}
                  onClick={() => appendQueryToken(token)}
                >
                  {token}
                </Button>
              )
            }),
          )}
        </div>
      )}
    </div>
  )
}

export function CollectionSort({ placement, sort }: CollectionSortProps) {
  if (placement !== "separate-control" || !sort) return null

  const activeKey = sort.value?.key ?? "default"
  const direction = sort.value?.direction ?? "asc"
  const activeLabel =
    activeKey === "default"
      ? "Default order"
      : `Sort: ${sort.options.find((opt) => opt.key === activeKey)?.label ?? activeKey}`

  return (
    <div data-slot="collection-sort">
      <Select
        value={activeKey}
        onValueChange={(next) => {
          if (!next || next === "default") {
            sort.onChange(null)
          } else {
            sort.onChange({ key: next, direction })
          }
        }}
      >
        <SelectTrigger aria-label="Sort by">
          <SelectValue>{activeLabel}</SelectValue>
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="default">Default order</SelectItem>
          {sort.options.map((opt) => (
            <SelectItem key={opt.key} value={opt.key}>
              Sort: {opt.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      {sort.value && (
        <Button
          variant="outline"
          size="icon-sm"
          aria-label={direction === "asc" ? "Sort descending" : "Sort ascending"}
          title={direction === "asc" ? "Ascending" : "Descending"}
          onClick={() =>
            sort.onChange({
              key: sort.value!.key,
              direction: direction === "asc" ? "desc" : "asc",
            })
          }
        >
          {direction === "asc" ? <ArrowUp /> : <ArrowDown />}
        </Button>
      )}
    </div>
  )
}

export function CollectionSelection({ mode, selection, commands }: CollectionSelectionProps) {
  const ctx = React.useContext(CollectionContext)
  const [pendingBatch, setPendingBatch] = React.useState<{
    title: string
    description: string
    actionLabel: string
    onConfirm: () => void
  } | null>(null)

  const selectedCount = selection?.selectedIds.length ?? 0

  React.useEffect(() => {
    if (mode !== "contextual-commands" || selectedCount === 0 || !selection) return
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !event.defaultPrevented && !pendingBatch) {
        selection.onClear()
      }
    }
    window.addEventListener("keydown", onKeyDown)
    return () => window.removeEventListener("keydown", onKeyDown)
  }, [mode, selectedCount, selection, pendingBatch])

  if (mode === "none" || !selection || selectedCount === 0) return null

  const runBatch = (cmd: CollectionBatchCommand) => {
    if (cmd.disabled) return
    if (cmd.confirm) {
      setPendingBatch({
        title: cmd.confirm.title,
        description: cmd.confirm.description(selectedCount),
        actionLabel: cmd.confirm.actionLabel ?? cmd.label,
        onConfirm: () => cmd.onRun(selection.selectedIds),
      })
      return
    }
    cmd.onRun(selection.selectedIds)
  }

  const label =
    selection.totalCount !== undefined
      ? `${selectedCount} of ${selection.totalCount} selected`
      : `${selectedCount} selected`

  const bar = (
    <section aria-label="Selection actions" data-slot="collection-selection-bar" data-mode={mode}>
      <output>{label}</output>
      <div data-slot="collection-selection-actions">
        {mode !== "selection-summary" &&
          commands?.map((cmd) => {
            const Icon = cmd.icon
            return (
              <Button
                key={cmd.id}
                size="sm"
                variant={cmd.destructive ? "destructive" : "outline"}
                disabled={cmd.disabled}
                onClick={() => runBatch(cmd)}
              >
                {Icon && <Icon />}
                {cmd.label}
              </Button>
            )
          })}
        <Button size="sm" variant="ghost" onClick={selection.onClear}>
          Clear
          {mode === "contextual-commands" && <Kbd>Esc</Kbd>}
        </Button>
      </div>
      <CommandConfirmDialog pending={pendingBatch} onClose={() => setPendingBatch(null)} />
    </section>
  )

  return ctx?.surface === "card" ? <CardContent>{bar}</CardContent> : bar
}

export function CollectionField(_props: CollectionFieldProps) {
  return null
}

export function CollectionEmpty(_props: CollectionEmptyProps) {
  return null
}

export function CollectionPresentation({
  layout,
  density = "default",
  headerBehavior = "scrolling",
  grouping = "none",
  items,
  fields: rawFields,
  groups,
  empty: emptyProp,
  children,
}: CollectionPresentationProps) {
  const ctx = React.useContext(CollectionContext)
  const { pending, clearPending, run } = useCommandRunner()

  const childArray = React.Children.toArray(children)
  const actionsEl = childArray.find(
    (child): child is React.ReactElement<RowActionsProps> =>
      React.isValidElement(child) && child.type === RowActions,
  )
  const emptyEl = childArray.find(
    (child): child is React.ReactElement<CollectionEmptyProps> =>
      React.isValidElement(child) && child.type === CollectionEmpty,
  )
  const fieldEls = childArray.filter(
    (child): child is React.ReactElement<CollectionFieldProps> =>
      React.isValidElement(child) && child.type === CollectionField,
  )

  const fields = resolveFields(rawFields, fieldEls)
  const emptyConfig = emptyEl?.props ?? emptyProp
  const access: RowActionsAccess = actionsEl?.props.access ?? "none"
  const rawRowCommands = actionsEl?.props.commands
  const getCommands = (item: CollectionItem): readonly CollectionCommand[] => {
    if (!rawRowCommands) return []
    return typeof rawRowCommands === "function" ? rawRowCommands(item) : rawRowCommands
  }

  const selectionActive = ctx !== null && ctx.selectionMode !== "none" && Boolean(ctx.selection)
  const selectedIds = ctx?.selection?.selectedIds ?? []
  const selectedSet = new Set(selectedIds)
  const multiSelected = selectedIds.length >= 2
  const suppressRowActions = multiSelected ? (ctx?.rowActionBehavior ?? "disable") : "keep"
  const rowActionsDisabled = suppressRowActions === "disable"
  const rowActionsHidden = suppressRowActions === "hide"

  const canExpand = ctx?.detailPresentation === "expanded-row" && Boolean(ctx.detail)
  const canOpenDetail =
    ctx !== null &&
    ctx.detailPresentation !== "none" &&
    ctx.detailPresentation !== "expanded-row" &&
    Boolean(ctx.detail)
  const activeDetailId = ctx?.detail?.activeId ?? null

  const columnSortActive = ctx?.sortPlacement === "column-header" && Boolean(ctx.sort)
  const sortableKeys = new Set(ctx?.sort?.options.map((o) => o.key) ?? [])

  const toggleColumnSort = (key: string) => {
    if (!ctx?.sort) return
    const current = ctx.sort.value
    if (!current || current.key !== key) {
      ctx.sort.onChange({ key, direction: "asc" })
    } else if (current.direction === "asc") {
      ctx.sort.onChange({ key, direction: "desc" })
    } else {
      ctx.sort.onChange(null)
    }
  }

  const anyVisibleRowAction =
    access !== "none" &&
    access !== "context-only" &&
    !rowActionsHidden &&
    items.some((item) => getCommands(item).length > 0)

  const hasContextMenu = access === "button-and-context" || access === "context-only"

  const renderEmpty = () => {
    const filtered = ctx?.isFiltered ?? false
    const title = filtered
      ? (emptyConfig?.filteredTitle ?? "No matching items")
      : (emptyConfig?.title ?? "No items yet")
    const description = filtered
      ? (emptyConfig?.filteredDescription ?? "Try adjusting or clearing your search and filters.")
      : emptyConfig?.description
    return (
      <Empty compact>
        <EmptyHeader>
          <EmptyTitle>{title}</EmptyTitle>
          {description && <EmptyDescription>{description}</EmptyDescription>}
        </EmptyHeader>
        {filtered && ctx?.onClearFilters && (
          <Button variant="outline" size="sm" onClick={ctx.onClearFilters}>
            Clear filters
          </Button>
        )}
        {!filtered && emptyConfig?.action && (
          <Button size="sm" onClick={emptyConfig.action.onRun}>
            {emptyConfig.action.icon && <emptyConfig.action.icon />}
            {emptyConfig.action.label}
          </Button>
        )}
      </Empty>
    )
  }

  const wrapCardContent = (node: React.ReactNode, flush: boolean) => {
    if (ctx?.surface === "card") {
      return <CardContent flush={flush}>{node}</CardContent>
    }
    return node
  }

  if (items.length === 0) {
    return wrapCardContent(renderEmpty(), false)
  }

  // --- TABLE LAYOUT ---
  if (layout === "table") {
    const allVisibleSelected = items.length > 0 && items.every((item) => selectedSet.has(item.id))
    const someVisibleSelected = items.some((item) => selectedSet.has(item.id))
    const totalCols =
      fields.length +
      (selectionActive ? 1 : 0) +
      (canExpand ? 1 : 0) +
      (anyVisibleRowAction ? 1 : 0)

    const isStickyHeader = headerBehavior === "sticky"
    const tableNode = (
      <div data-slot="collection-table-scroll" data-sticky={isStickyHeader ? "true" : undefined}>
        <Table
          flush={ctx?.surface === "card"}
          sticky={isStickyHeader}
          compact={density === "compact"}
        >
          <TableHeader>
            <TableRow>
              {selectionActive && (
                <TableHead>
                  <Checkbox
                    aria-label="Select all visible items"
                    checked={allVisibleSelected}
                    indeterminate={!allVisibleSelected && someVisibleSelected}
                    onCheckedChange={(checked) => ctx?.selection?.onToggleAll(Boolean(checked))}
                  />
                </TableHead>
              )}
              {canExpand && (
                <TableHead>
                  <span className="sr-only">Expand</span>
                </TableHead>
              )}
              {fields.map((spec) => {
                const numeric =
                  spec.align === "end" || spec.kind === "number" || spec.kind === "currency"
                const sortable = columnSortActive && (spec.sortable ?? sortableKeys.has(spec.key))
                const activeSort =
                  ctx?.sort?.value?.key === spec.key ? (ctx?.sort?.value ?? null) : null
                return (
                  <TableHead
                    key={spec.key}
                    data-collection-align={numeric ? "end" : undefined}
                    aria-sort={
                      activeSort
                        ? activeSort.direction === "asc"
                          ? "ascending"
                          : "descending"
                        : undefined
                    }
                  >
                    {sortable ? (
                      <Button variant="ghost" size="xs" onClick={() => toggleColumnSort(spec.key)}>
                        {spec.label}
                        {activeSort &&
                          (activeSort.direction === "asc" ? <ChevronUp /> : <ChevronDown />)}
                      </Button>
                    ) : (
                      spec.label
                    )}
                  </TableHead>
                )
              })}
              {anyVisibleRowAction && (
                <TableHead data-collection-align="end">
                  <span className="sr-only">Actions</span>
                </TableHead>
              )}
            </TableRow>
          </TableHeader>
          <TableBody>
            {items.map((item, index) => {
              const selected = selectedSet.has(item.id) || activeDetailId === item.id
              const expanded = ctx?.expandedIds.has(item.id) ?? false
              const commands = getCommands(item)
              const detailActions = ctx?.detail?.actions?.(item) ?? []

              const rowCells = (
                <>
                  {selectionActive && (
                    <TableCell>
                      <Checkbox
                        aria-label={`Select ${item.title}`}
                        checked={selectedSet.has(item.id)}
                        onCheckedChange={() => ctx?.selection?.onToggle(item.id)}
                      />
                    </TableCell>
                  )}
                  {canExpand && (
                    <TableCell>
                      <Button
                        variant="ghost"
                        size="icon-xs"
                        aria-expanded={expanded}
                        aria-label={`${expanded ? "Collapse" : "Expand"} details for ${item.title}`}
                        onClick={() => ctx?.onToggleExpanded(item.id)}
                      >
                        {expanded ? <ChevronDown /> : <ChevronRight />}
                      </Button>
                    </TableCell>
                  )}
                  {fields.map((spec, colIndex) => {
                    const isPrimary = spec.primary ?? colIndex === 0
                    const numeric =
                      spec.align === "end" || spec.kind === "number" || spec.kind === "currency"
                    const val = item.fields[spec.key]
                    const cellContent =
                      isPrimary && canOpenDetail ? (
                        <InlineButton
                          data-collection-title=""
                          aria-label={`Open details for ${item.title}`}
                          onClick={() => ctx?.openDetail(item.id)}
                        >
                          {renderFieldValue(spec, val, item, index)}
                        </InlineButton>
                      ) : (
                        renderFieldValue(spec, val, item, index)
                      )
                    return (
                      <TableCell
                        key={spec.key}
                        rowHeader={isPrimary}
                        data-collection-align={numeric ? "end" : undefined}
                      >
                        {cellContent}
                      </TableCell>
                    )
                  })}
                  {anyVisibleRowAction && (
                    <TableCell data-collection-align="end">
                      <RowActionsControls
                        access={access}
                        itemLabel={item.title}
                        commands={commands}
                        disabled={rowActionsDisabled}
                        hidden={rowActionsHidden}
                        onRun={run}
                      />
                    </TableCell>
                  )}
                </>
              )

              return (
                <React.Fragment key={item.id}>
                  <RowContextMenuShell
                    enabled={hasContextMenu}
                    itemLabel={item.title}
                    commands={commands}
                    disabled={rowActionsDisabled}
                    onRun={run}
                    preserveSlot="table-row"
                    renderTrigger={<TableRow data-state={selected ? "selected" : undefined} />}
                  >
                    {rowCells}
                  </RowContextMenuShell>
                  {canExpand && expanded && (
                    <TableRow>
                      <TableCell colSpan={totalCols}>
                        <div data-slot="collection-expanded-panel">
                          <DetailBody
                            item={item}
                            fields={fields}
                            actions={detailActions}
                            onRun={run}
                          />
                        </div>
                      </TableCell>
                    </TableRow>
                  )}
                </React.Fragment>
              )
            })}
          </TableBody>
        </Table>
        <CommandConfirmDialog pending={pending} onClose={clearPending} />
      </div>
    )

    return wrapCardContent(tableNode, true)
  }

  // --- LIST LAYOUT ---
  if (layout === "list") {
    const trailingFields = fields.filter((f, idx) => !(f.primary ?? idx === 0) && !f.hideInList)

    const renderListRows = (listItems: readonly CollectionItem[]) => (
      <ItemGroup>
        {listItems.map((item, index) => {
          const selected = selectedSet.has(item.id) || activeDetailId === item.id
          const expanded = ctx?.expandedIds.has(item.id) ?? false
          const commands = getCommands(item)
          const detailActions = ctx?.detail?.actions?.(item) ?? []
          const ItemIcon = item.icon

          return (
            <React.Fragment key={item.id}>
              {index > 0 && <ItemSeparator />}
              <RowContextMenuShell
                enabled={hasContextMenu}
                itemLabel={item.title}
                commands={commands}
                disabled={rowActionsDisabled}
                onRun={run}
                preserveSlot="item"
                renderTrigger={
                  <Item
                    interactive
                    size={density === "compact" ? "xs" : "sm"}
                    data-selected={selected ? "true" : undefined}
                  />
                }
              >
                {(selectionActive || canExpand || item.avatar || ItemIcon || item.code) && (
                  <div data-slot="collection-list-leading">
                    {selectionActive && (
                      <Checkbox
                        aria-label={`Select ${item.title}`}
                        checked={selectedSet.has(item.id)}
                        onCheckedChange={() => ctx?.selection?.onToggle(item.id)}
                      />
                    )}
                    {canExpand && (
                      <Button
                        variant="ghost"
                        size="icon-xs"
                        aria-expanded={expanded}
                        aria-label={`${expanded ? "Collapse" : "Expand"} details for ${item.title}`}
                        onClick={() => ctx?.onToggleExpanded(item.id)}
                      >
                        {expanded ? <ChevronDown /> : <ChevronRight />}
                      </Button>
                    )}
                    {item.avatar && (
                      <ItemMedia>
                        <Avatar size="sm">
                          {item.avatar.src && <AvatarImage src={item.avatar.src} alt="" />}
                          <AvatarFallback colorIndex={item.avatar.colorIndex ?? index}>
                            {item.avatar.initials}
                          </AvatarFallback>
                        </Avatar>
                      </ItemMedia>
                    )}
                    {!item.avatar && ItemIcon && (
                      <ItemMedia variant="icon">
                        <ItemIcon />
                      </ItemMedia>
                    )}
                    {item.code && <span data-slot="collection-row-code">{item.code}</span>}
                  </div>
                )}

                <ItemContent>
                  <ItemTitle>
                    {canOpenDetail ? (
                      <InlineButton
                        data-collection-title=""
                        aria-label={`Open details for ${item.title}`}
                        onClick={() => ctx?.openDetail(item.id)}
                      >
                        {item.title}
                      </InlineButton>
                    ) : (
                      <span>{item.title}</span>
                    )}
                    {item.status && renderStatusBadge(item.status.label, item.status.tone)}
                  </ItemTitle>
                  {item.subtitle && <ItemDescription>{item.subtitle}</ItemDescription>}
                </ItemContent>

                {trailingFields.length > 0 && (
                  <div data-slot="collection-list-meta">
                    {trailingFields.map((spec) => (
                      <span key={spec.key}>
                        {renderFieldValue(spec, item.fields[spec.key], item, index)}
                      </span>
                    ))}
                  </div>
                )}

                <RowActionsControls
                  access={access}
                  itemLabel={item.title}
                  commands={commands}
                  disabled={rowActionsDisabled}
                  hidden={rowActionsHidden}
                  onRun={run}
                />

                {canExpand && expanded && (
                  <div data-slot="collection-list-row-expanded">
                    <div data-slot="collection-expanded-panel">
                      <DetailBody item={item} fields={fields} actions={detailActions} onRun={run} />
                    </div>
                  </div>
                )}
              </RowContextMenuShell>
            </React.Fragment>
          )
        })}
      </ItemGroup>
    )

    if (grouping === "collapsible" && groups && groups.length > 0) {
      const groupedNode = (
        <div data-slot="collection-list-groups">
          {groups.map((group) => {
            const groupItems = items.filter((item) => item.groupId === group.id)
            if (groupItems.length === 0) return null
            return (
              <section key={group.id} aria-label={group.label}>
                <Collapsible defaultOpen={group.defaultOpen ?? true}>
                  <div data-slot="collection-group-header">
                    <CollapsibleTrigger
                      aria-label={`Toggle ${group.label}`}
                      render={<Button variant="ghost" size="sm" />}
                    >
                      <CollapsibleChevron />
                      {group.label}
                      <CardMeta>{groupItems.length}</CardMeta>
                    </CollapsibleTrigger>
                  </div>
                  <CollapsibleContent>{renderListRows(groupItems)}</CollapsibleContent>
                </Collapsible>
              </section>
            )
          })}
          <CommandConfirmDialog pending={pending} onClose={clearPending} />
        </div>
      )
      return wrapCardContent(groupedNode, true)
    }

    const listNode = (
      <>
        {renderListRows(items)}
        <CommandConfirmDialog pending={pending} onClose={clearPending} />
      </>
    )
    return wrapCardContent(listNode, true)
  }

  // --- CARDS LAYOUT ---
  const cardFields = fields.filter((f, idx) => !(f.primary ?? idx === 0) && !f.hideInCard)
  const cardsNode = (
    <div data-slot="collection-cards">
      {items.map((item, index) => {
        const selected = selectedSet.has(item.id) || activeDetailId === item.id
        const commands = getCommands(item)

        return (
          <RowContextMenuShell
            key={item.id}
            enabled={hasContextMenu}
            itemLabel={item.title}
            commands={commands}
            disabled={rowActionsDisabled}
            onRun={run}
            preserveSlot="card"
            renderTrigger={
              <Card
                size="sm"
                data-collection-card=""
                data-selected={selected ? "true" : undefined}
              />
            }
          >
            <CardHeader>
              <CardTitle>
                <span data-slot="collection-list-leading">
                  {selectionActive && (
                    <Checkbox
                      aria-label={`Select ${item.title}`}
                      checked={selectedSet.has(item.id)}
                      onCheckedChange={() => ctx?.selection?.onToggle(item.id)}
                    />
                  )}
                  {canOpenDetail ? (
                    <InlineButton
                      data-collection-title=""
                      aria-label={`Open details for ${item.title}`}
                      onClick={() => ctx?.openDetail(item.id)}
                    >
                      {item.title}
                    </InlineButton>
                  ) : (
                    <span>{item.title}</span>
                  )}
                </span>
              </CardTitle>
              {item.subtitle && <CardDescription>{item.subtitle}</CardDescription>}
              <CardAction>
                <RowActionsControls
                  access={access}
                  itemLabel={item.title}
                  commands={commands}
                  disabled={rowActionsDisabled}
                  hidden={rowActionsHidden}
                  onRun={run}
                />
              </CardAction>
            </CardHeader>
            <CardContent>
              {item.status && renderStatusBadge(item.status.label, item.status.tone)}
              {cardFields.length > 0 && (
                <dl data-slot="collection-card-fields">
                  {cardFields.map((spec) => (
                    <div key={spec.key} data-slot="collection-card-field-row">
                      <dt>
                        <CardMeta>{spec.label}</CardMeta>
                      </dt>
                      <dd>{renderFieldValue(spec, item.fields[spec.key], item, index)}</dd>
                    </div>
                  ))}
                </dl>
              )}
            </CardContent>
            {canOpenDetail && (
              <CardFooter plain>
                <Button variant="ghost" size="xs" onClick={() => ctx?.openDetail(item.id)}>
                  View details
                </Button>
              </CardFooter>
            )}
          </RowContextMenuShell>
        )
      })}
      <CommandConfirmDialog pending={pending} onClose={clearPending} />
    </div>
  )

  return wrapCardContent(cardsNode, false)
}

export function CollectionDetail({ presentation, detail }: CollectionDetailProps) {
  const ctx = React.useContext(CollectionContext)
  const { pending, clearPending, run } = useCommandRunner()

  if (presentation === "none" || presentation === "expanded-row" || !detail) return null

  const activeItem =
    detail.activeItem ??
    (detail.activeId ? (ctx?.items.find((i) => i.id === detail.activeId) ?? null) : null)
  const detailActions = activeItem && detail.actions ? detail.actions(activeItem) : []

  if (presentation === "sheet") {
    return (
      <>
        <Sheet
          open={activeItem !== null}
          onOpenChange={(open) => {
            if (!open) ctx?.closeDetail()
          }}
        >
          <SheetContent side="right">
            {activeItem && (
              <>
                <SheetHeader>
                  <SheetTitle>{activeItem.title}</SheetTitle>
                  {activeItem.subtitle && (
                    <SheetDescription>{activeItem.subtitle}</SheetDescription>
                  )}
                </SheetHeader>
                <SheetBody>
                  <DetailBody item={activeItem} fields={[]} actions={[]} onRun={run} />
                </SheetBody>
                {detailActions.length > 0 && (
                  <SheetFooter>
                    {detailActions.map((cmd) => {
                      const Icon = cmd.icon
                      return (
                        <Button
                          key={cmd.id}
                          size="sm"
                          variant={
                            cmd.destructive ? "destructive" : cmd.primary ? "default" : "outline"
                          }
                          disabled={cmd.disabled}
                          onClick={() => run(cmd)}
                        >
                          {Icon && <Icon />}
                          {cmd.label}
                        </Button>
                      )
                    })}
                  </SheetFooter>
                )}
              </>
            )}
          </SheetContent>
        </Sheet>
        <CommandConfirmDialog pending={pending} onClose={clearPending} />
      </>
    )
  }

  if (presentation === "adjacent-inspector") {
    if (!activeItem) return null
    return (
      <aside aria-label="Item inspector">
        <Card size="sm">
          <CardHeader>
            {activeItem.code && <CardMeta>{activeItem.code}</CardMeta>}
            <CardTitle>{activeItem.title}</CardTitle>
            {activeItem.subtitle && <CardDescription>{activeItem.subtitle}</CardDescription>}
            <CardAction>
              <Button
                variant="ghost"
                size="icon-sm"
                aria-label="Close details"
                onClick={() => ctx?.closeDetail()}
              >
                <X />
              </Button>
            </CardAction>
          </CardHeader>
          <CardContent>
            {activeItem.status &&
              renderStatusBadge(activeItem.status.label, activeItem.status.tone)}
            <DetailBody item={activeItem} fields={[]} actions={detailActions} onRun={run} />
          </CardContent>
        </Card>
        <CommandConfirmDialog pending={pending} onClose={clearPending} />
      </aside>
    )
  }

  return null
}

function FullDetailView({
  item,
  detail,
  onClose,
}: {
  item: CollectionItem
  detail: CollectionDetailBinding
  onClose: () => void
}) {
  const backRef = React.useRef<HTMLButtonElement>(null)
  const { pending, clearPending, run } = useCommandRunner()
  const actions = detail.actions ? detail.actions(item) : []

  React.useEffect(() => {
    backRef.current?.focus()
  }, [item.id])

  React.useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !event.defaultPrevented && !pending) {
        onClose()
      }
    }
    window.addEventListener("keydown", onKeyDown)
    return () => window.removeEventListener("keydown", onKeyDown)
  }, [onClose, pending])

  return (
    <article aria-label={`${item.title} details`} data-slot="collection-detail-pane">
      <div data-slot="collection-detail-header">
        <Button ref={backRef} variant="ghost" size="sm" onClick={onClose}>
          <ArrowLeft />
          Back to collection
        </Button>
        {item.status && renderStatusBadge(item.status.label, item.status.tone)}
      </div>
      <Separator />
      <div data-slot="collection-plain-heading">
        {item.code && <CardMeta>{item.code}</CardMeta>}
        <h2 data-slot="collection-plain-title">{item.title}</h2>
        {item.subtitle && <p data-slot="collection-plain-description">{item.subtitle}</p>}
      </div>
      <DetailBody item={item} fields={[]} actions={actions} onRun={run} />
      <CommandConfirmDialog pending={pending} onClose={clearPending} />
    </article>
  )
}

function visiblePageNumbers(current: number, total: number): Array<number | "ellipsis"> {
  if (total <= 7) return Array.from({ length: total }, (_, idx) => idx + 1)
  const pages: Array<number | "ellipsis"> = [1]
  const start = Math.max(2, current - 1)
  const end = Math.min(total - 1, current + 1)
  if (start > 2) pages.push("ellipsis")
  for (let p = start; p <= end; p++) pages.push(p)
  if (end < total - 1) pages.push("ellipsis")
  pages.push(total)
  return pages
}

export function CollectionPagination({ mode, pagination }: CollectionPaginationProps) {
  const ctx = React.useContext(CollectionContext)
  const itemCount = pagination?.totalItems ?? ctx?.items.length ?? 0

  let content: React.ReactNode = null

  if (mode === "show-all") {
    content = (
      <div data-slot="collection-pagination">
        <CardMeta>
          {itemCount} {itemCount === 1 ? "item" : "items"}
        </CardMeta>
      </div>
    )
  } else if (mode === "load-more" && pagination) {
    const shown = pagination.loadedCount ?? ctx?.items.length ?? 0
    const hasMore = pagination.hasMore ?? shown < pagination.totalItems
    content = (
      <div data-slot="collection-pagination">
        <CardMeta>
          Showing {shown} of {pagination.totalItems}
        </CardMeta>
        {hasMore && pagination.onLoadMore && (
          <Button variant="outline" size="sm" onClick={pagination.onLoadMore}>
            Load more
          </Button>
        )}
      </div>
    )
  } else if (mode === "page-controls" && pagination) {
    const totalPages = Math.max(1, Math.ceil(pagination.totalItems / pagination.pageSize))
    const start = pagination.totalItems === 0 ? 0 : (pagination.page - 1) * pagination.pageSize + 1
    const end = Math.min(pagination.totalItems, pagination.page * pagination.pageSize)
    const pages = visiblePageNumbers(pagination.page, totalPages)

    content = (
      <div data-slot="collection-pagination">
        <CardMeta>
          {pagination.totalItems === 0
            ? "No results"
            : `Showing ${start}–${end} of ${pagination.totalItems}`}
        </CardMeta>
        <div data-slot="collection-pagination-controls">
          {pagination.pageSizeOptions && pagination.onPageSizeChange && (
            <Select
              value={String(pagination.pageSize)}
              onValueChange={(next) => next && pagination.onPageSizeChange?.(Number(next))}
            >
              <SelectTrigger size="sm" aria-label="Items per page">
                <SelectValue>{pagination.pageSize} / page</SelectValue>
              </SelectTrigger>
              <SelectContent>
                {pagination.pageSizeOptions.map((size) => (
                  <SelectItem key={size} value={String(size)}>
                    {size} / page
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
          <nav aria-label="Pagination" data-slot="collection-pagination-controls">
            <Button
              variant="ghost"
              size="sm"
              disabled={pagination.page <= 1}
              aria-label="Go to previous page"
              onClick={() => pagination.onPageChange(pagination.page - 1)}
            >
              <ChevronLeft />
              Previous
            </Button>
            {pages.map((entry, idx) =>
              entry === "ellipsis" ? (
                <CardMeta key={`e-${idx}`}>…</CardMeta>
              ) : (
                <Button
                  key={entry}
                  variant={entry === pagination.page ? "outline" : "ghost"}
                  size="sm"
                  aria-current={entry === pagination.page ? "page" : undefined}
                  onClick={() => pagination.onPageChange(entry)}
                >
                  {entry}
                </Button>
              ),
            )}
            <Button
              variant="ghost"
              size="sm"
              disabled={pagination.page >= totalPages}
              aria-label="Go to next page"
              onClick={() => pagination.onPageChange(pagination.page + 1)}
            >
              Next
              <ChevronRight />
            </Button>
          </nav>
        </div>
      </div>
    )
  }

  if (!content) return null
  return ctx?.surface === "card" ? <CardFooter>{content}</CardFooter> : content
}

export function CollectionView({ surface = "card", ariaLabel, children }: CollectionViewProps) {
  const [expandedIds, setExpandedIds] = React.useState<Set<string>>(() => new Set())
  const lastOpenerRef = React.useRef<HTMLElement | null>(null)

  const directChildren = React.Children.toArray(children)

  let sortEl: React.ReactElement<CollectionSortProps> | undefined
  let narrowingEl: React.ReactElement<CollectionNarrowingProps> | undefined
  let selectionEl: React.ReactElement<CollectionSelectionProps> | undefined
  let presentationEl: React.ReactElement<CollectionPresentationProps> | undefined
  let detailEl: React.ReactElement<CollectionDetailProps> | undefined

  for (const child of directChildren) {
    if (!React.isValidElement(child)) continue
    if (child.type === CollectionSort) sortEl = child as React.ReactElement<CollectionSortProps>
    if (child.type === CollectionSelection)
      selectionEl = child as React.ReactElement<CollectionSelectionProps>
    if (child.type === CollectionPresentation)
      presentationEl = child as React.ReactElement<CollectionPresentationProps>
    if (child.type === CollectionDetail)
      detailEl = child as React.ReactElement<CollectionDetailProps>
    if (child.type === CollectionToolbar) {
      const toolbarChildren = React.Children.toArray(
        (child as React.ReactElement<CollectionToolbarProps>).props.children,
      )
      for (const tc of toolbarChildren) {
        if (!React.isValidElement(tc)) continue
        if (tc.type === CollectionNarrowing)
          narrowingEl = tc as React.ReactElement<CollectionNarrowingProps>
        if (tc.type === CollectionSort) sortEl = tc as React.ReactElement<CollectionSortProps>
      }
    }
  }

  const items = presentationEl?.props.items ?? []
  const search = narrowingEl?.props.search
  const filters = narrowingEl?.props.filters
  const isFiltered = Boolean(search?.value.trim()) || countActiveFilters(filters) > 0
  const onClearFilters =
    search || filters
      ? () => {
          search?.onChange("")
          filters?.onClear()
        }
      : undefined

  const detailPresentation = detailEl?.props.presentation ?? "none"
  const detail = detailEl?.props.detail
  const activeDetailItem =
    detail?.activeItem ??
    (detail?.activeId ? (items.find((i) => i.id === detail.activeId) ?? null) : null)

  const openDetail = (id: string) => {
    if (typeof document !== "undefined" && document.activeElement instanceof HTMLElement) {
      lastOpenerRef.current = document.activeElement
    }
    detail?.onOpen(id)
  }

  const closeDetail = () => {
    detail?.onClose()
    if (typeof requestAnimationFrame !== "undefined") {
      requestAnimationFrame(() => {
        if (lastOpenerRef.current?.isConnected) {
          lastOpenerRef.current.focus()
        }
      })
    }
  }

  const onToggleExpanded = (id: string) => {
    setExpandedIds((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  const config: CoordinatedConfig = {
    surface,
    sortPlacement: sortEl?.props.placement ?? "none",
    sort: sortEl?.props.sort,
    selectionMode: selectionEl?.props.mode ?? "none",
    selection: selectionEl?.props.selection,
    rowActionBehavior: selectionEl?.props.rowActionBehavior ?? "disable",
    detailPresentation,
    detail,
    items,
    isFiltered,
    onClearFilters,
    expandedIds,
    onToggleExpanded,
    openDetail,
    closeDetail,
  }

  const showingFullDetail =
    detailPresentation === "detail-view" && activeDetailItem !== null && detail
  const inspectorOpen = detailPresentation === "adjacent-inspector" && activeDetailItem !== null

  const headerNode = directChildren.find(
    (c) => React.isValidElement(c) && c.type === CollectionHeader,
  )
  const toolbarNode = directChildren.find(
    (c) => React.isValidElement(c) && c.type === CollectionToolbar,
  )
  const selectionNode = directChildren.find(
    (c) => React.isValidElement(c) && c.type === CollectionSelection,
  )
  const paginationNode = directChildren.find(
    (c) => React.isValidElement(c) && c.type === CollectionPagination,
  )

  const selectionIsContextual = selectionEl?.props.mode === "contextual-commands"
  const selectionIsToolbarActive =
    selectionEl?.props.mode === "selection-toolbar" &&
    (selectionEl.props.selection?.selectedIds.length ?? 0) > 0

  const customDetailPage =
    detailPresentation === "detail-view" && detailEl?.props.children
      ? detailEl.props.children
      : null

  const fullDetailNode = showingFullDetail ? (
    customDetailPage ? (
      <DetailHostContext.Provider
        value={{
          item: activeDetailItem,
          backLabel: "Back to list",
          onBack: closeDetail,
          actions: detail.actions ? detail.actions(activeDetailItem) : [],
        }}
      >
        {customDetailPage}
      </DetailHostContext.Provider>
    ) : (
      <FullDetailView item={activeDetailItem} detail={detail} onClose={closeDetail} />
    )
  ) : null

  const body = showingFullDetail ? (
    surface === "card" ? (
      <Card>
        {headerNode}
        <CardContent>{fullDetailNode}</CardContent>
      </Card>
    ) : (
      <>
        {headerNode}
        {fullDetailNode}
      </>
    )
  ) : surface === "card" ? (
    <div data-slot="collection-workspace" data-inspector-open={inspectorOpen ? "true" : undefined}>
      <div data-slot="collection-main">
        <Card>
          {headerNode}
          {!selectionIsToolbarActive && toolbarNode}
          {!selectionIsContextual && selectionNode}
          {presentationEl}
          {selectionIsContextual && selectionNode}
          {paginationNode}
        </Card>
      </div>
      {detailPresentation === "adjacent-inspector" && detailEl}
      {detailPresentation === "sheet" && detailEl}
    </div>
  ) : (
    <>
      {headerNode}
      {!selectionIsToolbarActive && toolbarNode}
      {!selectionIsContextual && selectionNode}
      <div
        data-slot="collection-workspace"
        data-inspector-open={inspectorOpen ? "true" : undefined}
      >
        <div data-slot="collection-main">
          {presentationEl}
          {selectionIsContextual && selectionNode}
          {paginationNode}
        </div>
        {detailPresentation === "adjacent-inspector" && detailEl}
        {detailPresentation === "sheet" && detailEl}
      </div>
    </>
  )

  return (
    <CollectionContext.Provider value={config}>
      <section aria-label={ariaLabel ?? "Collection"} data-slot="collection-view">
        {body}
      </section>
    </CollectionContext.Provider>
  )
}

export {
  CollectionRow,
  RowActions,
  RowMeta,
  RowTitle,
  useCollectionBindings,
  type CollectionAction,
  type CollectionBatchCommand,
  type CollectionBindings,
  type CollectionCommand,
  type CollectionDetailBinding,
  type CollectionEmptyBinding,
  type CollectionFieldSpec,
  type CollectionFieldValue,
  type CollectionFilterFacet,
  type CollectionFiltersBinding,
  type CollectionGroup,
  type CollectionItem,
  type CollectionPaginationBinding,
  type CollectionRowCommandsBinding,
  type CollectionSearchBinding,
  type CollectionSelectionBinding,
  type CollectionSortBinding,
  type CollectionTone,
  type CollectionViewsBinding,
  type RowActionsAccess,
  type RowActionsProps,
  type UseCollectionBindingsOptions,
}

import { useMemo, useState, type ComponentType } from "react"

export type CollectionIcon = ComponentType<{ className?: string }>

export type CollectionTone = "neutral" | "success" | "warning" | "danger"

export type CollectionFieldKind =
  | "text"
  | "number"
  | "currency"
  | "status"
  | "badge"
  | "progress"
  | "date"
  | "person"

export type CollectionFieldRichValue = {
  label: string
  tone?: CollectionTone
  description?: string
  initials?: string
  src?: string
  colorIndex?: number
  progress?: number
  sortValue?: string | number
}

export type CollectionFieldValue = string | number | CollectionFieldRichValue | null | undefined

export type CollectionFieldSpec = {
  key: string
  label: string
  kind?: CollectionFieldKind
  align?: "start" | "end"
  sortable?: boolean
  primary?: boolean
  hideInList?: boolean
  hideInCard?: boolean
}

export type CollectionDetailField = {
  label: string
  value: string
  tone?: CollectionTone
}

export type CollectionDetailActivity = {
  id: string
  actor?: string
  text: string
  time: string
}

export type CollectionItem = {
  id: string
  title: string
  subtitle?: string
  code?: string
  avatar?: { initials: string; src?: string; colorIndex?: number }
  icon?: CollectionIcon
  groupId?: string
  status?: { label: string; tone?: CollectionTone }
  badges?: readonly { label: string; tone?: CollectionTone }[]
  fields: Readonly<Record<string, CollectionFieldValue>>
  detail?: {
    summary?: string
    description?: string
    properties?: readonly CollectionDetailField[]
    activity?: readonly CollectionDetailActivity[]
  }
}

export type CollectionGroup = {
  id: string
  label: string
  defaultOpen?: boolean
}

export type CollectionAction = {
  id?: string
  label: string
  icon?: CollectionIcon
  intent?: "default" | "destructive"
  disabled?: boolean
  shortcut?: string
  onRun: () => void
}

export type CollectionCommand = {
  id: string
  label: string
  icon?: CollectionIcon
  destructive?: boolean
  primary?: boolean
  disabled?: boolean
  shortcut?: string
  confirm?: {
    title: string
    description: string
    actionLabel?: string
  }
  onRun: () => void
}

export type CollectionBatchCommand = {
  id: string
  label: string
  icon?: CollectionIcon
  destructive?: boolean
  disabled?: boolean
  confirm?: {
    title: string
    description: (count: number) => string
    actionLabel?: string
  }
  onRun: (selectedIds: readonly string[]) => void
}

export type CollectionFilterOption = {
  value: string
  label: string
}

export type CollectionFilterFacet = {
  key: string
  label: string
  multiple?: boolean
  options: readonly CollectionFilterOption[]
}

export type CollectionFiltersBinding = {
  facets: readonly CollectionFilterFacet[]
  active: Readonly<Record<string, string | readonly string[]>>
  onChange: (key: string, value: string | readonly string[]) => void
  onClear: () => void
}

export type CollectionSearchBinding = {
  value: string
  onChange: (value: string) => void
  placeholder?: string
  label?: string
  shortcutHint?: string
}

export type CollectionViewOption = {
  value: string
  label: string
  count?: number
}

export type CollectionViewsBinding = {
  label?: string
  options: readonly CollectionViewOption[]
  active: string
  onChange: (value: string) => void
}

export function computeVisibleViewCount({
  containerWidth,
  itemWidths,
  moreButtonWidth,
  gap = 4,
  minVisible = 1,
}: {
  containerWidth: number
  itemWidths: readonly number[]
  moreButtonWidth: number
  gap?: number
  minVisible?: number
}): number {
  const count = itemWidths.length
  if (count === 0 || containerWidth <= 0) return count

  let totalWidth = 0
  for (let i = 0; i < count; i += 1) {
    totalWidth += itemWidths[i]!
    if (i > 0) totalWidth += gap
  }
  if (totalWidth <= containerWidth) return count

  const budget = Math.max(0, containerWidth - moreButtonWidth - gap)
  let used = 0
  let visible = 0
  for (let i = 0; i < count - 1; i += 1) {
    const next = itemWidths[i]! + (i > 0 ? gap : 0)
    if (used + next > budget) break
    used += next
    visible += 1
  }

  return Math.min(count - 1, Math.max(minVisible, visible))
}

export type CollectionSortOption = {
  key: string
  label: string
}

export type CollectionSortValue = {
  key: string
  direction: "asc" | "desc"
} | null

export type CollectionSortBinding = {
  options: readonly CollectionSortOption[]
  value: CollectionSortValue
  onChange: (next: CollectionSortValue) => void
}

export type CollectionSelectionBinding = {
  selectedIds: readonly string[]
  totalCount?: number
  onToggle: (id: string) => void
  onToggleAll: (checked: boolean) => void
  onClear: () => void
}

export type CollectionDetailBinding = {
  activeId: string | null
  activeItem?: CollectionItem | null
  onOpen: (id: string) => void
  onClose: () => void
  actions?: (item: CollectionItem) => readonly CollectionCommand[]
}

export type CollectionPaginationBinding = {
  page: number
  pageSize: number
  pageSizeOptions?: readonly number[]
  totalItems: number
  loadedCount?: number
  hasMore?: boolean
  onPageChange: (page: number) => void
  onPageSizeChange?: (size: number) => void
  onLoadMore?: () => void
}

export type CollectionEmptyBinding = {
  title: string
  description?: string
  filteredTitle?: string
  filteredDescription?: string
  action?: CollectionAction
}

export type CollectionRowCommandsBinding = (item: CollectionItem) => readonly CollectionCommand[]

export type CollectionBindings = {
  items: readonly CollectionItem[]
  fields: readonly CollectionFieldSpec[]
  groups?: readonly CollectionGroup[]
  primaryAction?: CollectionAction
  secondaryActions?: readonly CollectionAction[]
  badge?: string
  search?: CollectionSearchBinding
  filters?: CollectionFiltersBinding
  views?: CollectionViewsBinding
  sort?: CollectionSortBinding
  selection?: CollectionSelectionBinding
  rowCommands?: CollectionRowCommandsBinding
  batchCommands?: readonly CollectionBatchCommand[]
  detail?: CollectionDetailBinding
  pagination?: CollectionPaginationBinding
  empty?: CollectionEmptyBinding
}

export function fieldText(value: CollectionFieldValue): string {
  if (value === null || value === undefined) return ""
  if (typeof value === "string" || typeof value === "number") return String(value)
  return value.label
}

function fieldComparable(value: CollectionFieldValue): string | number {
  if (value === null || value === undefined) return ""
  if (typeof value === "number") return value
  if (typeof value === "string") {
    const numeric = Number(value.replace(/[$,%\s,]/g, ""))
    if (
      value.trim() !== "" &&
      Number.isFinite(numeric) &&
      /^[$€£]?-?[\d,.]+%?$/.test(value.trim())
    ) {
      return numeric
    }
    return value.toLowerCase()
  }
  if (value.sortValue !== undefined) return value.sortValue
  if (value.progress !== undefined) return value.progress
  return value.label.toLowerCase()
}

function parseStructuredQuery(raw: string): {
  tokens: Array<{ key: string; value: string }>
  freeText: string[]
} {
  const tokens: Array<{ key: string; value: string }> = []
  const freeText: string[] = []
  for (const part of raw.trim().split(/\s+/).filter(Boolean)) {
    const colon = part.indexOf(":")
    if (colon > 0 && colon < part.length - 1) {
      tokens.push({
        key: part.slice(0, colon).toLowerCase(),
        value: part.slice(colon + 1).toLowerCase(),
      })
    } else {
      freeText.push(part.toLowerCase())
    }
  }
  return { tokens, freeText }
}

export type UseCollectionBindingsOptions = {
  items: readonly CollectionItem[]
  fields: readonly CollectionFieldSpec[]
  groups?: readonly CollectionGroup[]
  facets?: readonly CollectionFilterFacet[]
  views?: readonly {
    value: string
    label: string
    predicate: (item: CollectionItem) => boolean
  }[]
  viewsLabel?: string
  sortOptions?: readonly CollectionSortOption[]
  defaultSort?: CollectionSortValue
  initialPageSize?: number
  pageSizeOptions?: readonly number[]
  searchPlaceholder?: string
  searchLabel?: string
  shortcutHint?: string
  primaryAction?: CollectionAction
  secondaryActions?: readonly CollectionAction[]
  badge?: string
  rowCommands?: CollectionRowCommandsBinding
  batchCommands?: readonly CollectionBatchCommand[]
  detailActions?: (item: CollectionItem) => readonly CollectionCommand[]
  empty?: CollectionEmptyBinding
  initialSelectedIds?: readonly string[]
  initialActiveDetailId?: string | null
  pagingMode?: "page" | "load-more" | "all"
}

/**
 * Reusable in-memory state hook implementing the standard CollectionBindings contract.
 * Applications with server-backed data can supply the same CollectionBindings interface directly.
 */
export function useCollectionBindings(options: UseCollectionBindingsOptions): CollectionBindings {
  const [searchValue, setSearchValue] = useState("")
  const [activeFilters, setActiveFilters] = useState<Record<string, string | readonly string[]>>({})
  const [activeView, setActiveView] = useState<string>(options.views?.[0]?.value ?? "all")
  const [sortValue, setSortValue] = useState<CollectionSortValue>(options.defaultSort ?? null)
  const [selectedIds, setSelectedIds] = useState<string[]>([...(options.initialSelectedIds ?? [])])
  const [activeDetailId, setActiveDetailId] = useState<string | null>(
    options.initialActiveDetailId ?? null,
  )
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(options.initialPageSize ?? 10)
  const [loadedCount, setLoadedCount] = useState(options.initialPageSize ?? 10)

  const filteredItems = useMemo(() => {
    const viewEntry = options.views?.find((v) => v.value === activeView)
    const { tokens, freeText } = parseStructuredQuery(searchValue)

    return options.items.filter((item) => {
      if (viewEntry && !viewEntry.predicate(item)) return false

      for (const [key, selected] of Object.entries(activeFilters)) {
        const raw = fieldText(item.fields[key]).toLowerCase()
        if (Array.isArray(selected)) {
          if (selected.length > 0 && !selected.some((v) => v.toLowerCase() === raw)) return false
        } else if (
          typeof selected === "string" &&
          selected &&
          selected !== "all" &&
          raw !== selected.toLowerCase()
        ) {
          return false
        }
      }

      for (const token of tokens) {
        const candidate =
          token.key === "id"
            ? (item.code ?? item.id).toLowerCase()
            : token.key === "title"
              ? item.title.toLowerCase()
              : fieldText(item.fields[token.key]).toLowerCase()
        if (!candidate.includes(token.value)) return false
      }

      if (freeText.length > 0) {
        const haystack = [
          item.id,
          item.code ?? "",
          item.title,
          item.subtitle ?? "",
          ...Object.values(item.fields).map((v) => fieldText(v)),
        ]
          .join(" ")
          .toLowerCase()
        if (!freeText.every((term) => haystack.includes(term))) return false
      }

      return true
    })
  }, [options.items, options.views, activeView, activeFilters, searchValue])

  const sortedItems = useMemo(() => {
    if (!sortValue) return filteredItems
    const { key, direction } = sortValue
    return [...filteredItems].sort((a, b) => {
      const left = key === "title" ? a.title.toLowerCase() : fieldComparable(a.fields[key])
      const right = key === "title" ? b.title.toLowerCase() : fieldComparable(b.fields[key])
      const order =
        typeof left === "number" && typeof right === "number"
          ? left - right
          : String(left).localeCompare(String(right))
      return direction === "desc" ? -order : order
    })
  }, [filteredItems, sortValue])

  const totalItems = sortedItems.length
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize))
  const safePage = Math.min(page, totalPages)
  const pagingMode = options.pagingMode ?? "page"

  const visibleItems = useMemo(() => {
    if (pagingMode === "all") return sortedItems
    if (pagingMode === "load-more") return sortedItems.slice(0, loadedCount)
    const start = (safePage - 1) * pageSize
    return sortedItems.slice(start, start + pageSize)
  }, [sortedItems, pagingMode, loadedCount, safePage, pageSize])

  const visibleIdSet = useMemo(() => new Set(visibleItems.map((i) => i.id)), [visibleItems])
  const validSelectedIds = useMemo(
    () => selectedIds.filter((id) => options.items.some((item) => item.id === id)),
    [selectedIds, options.items],
  )

  const activeItem = useMemo(
    () => options.items.find((item) => item.id === activeDetailId) ?? null,
    [options.items, activeDetailId],
  )

  const clearAllFilters = () => {
    setSearchValue("")
    setActiveFilters({})
    setPage(1)
  }

  return {
    items: visibleItems,
    fields: options.fields,
    groups: options.groups,
    primaryAction: options.primaryAction,
    secondaryActions: options.secondaryActions,
    badge: options.badge,
    search: {
      value: searchValue,
      onChange: (next) => {
        setSearchValue(next)
        setPage(1)
      },
      placeholder: options.searchPlaceholder ?? "Search…",
      label: options.searchLabel ?? "Search items",
      shortcutHint: options.shortcutHint,
    },
    filters: options.facets
      ? {
          facets: options.facets,
          active: activeFilters,
          onChange: (key, value) => {
            setActiveFilters((prev) => ({ ...prev, [key]: value }))
            setPage(1)
          },
          onClear: clearAllFilters,
        }
      : undefined,
    views: options.views
      ? {
          label: options.viewsLabel ?? "Collection views",
          options: options.views.map((v) => ({
            value: v.value,
            label: v.label,
            count: options.items.filter(v.predicate).length,
          })),
          active: activeView,
          onChange: (next) => {
            setActiveView(next)
            setPage(1)
          },
        }
      : undefined,
    sort: options.sortOptions
      ? {
          options: options.sortOptions,
          value: sortValue,
          onChange: setSortValue,
        }
      : undefined,
    selection: {
      selectedIds: validSelectedIds,
      totalCount: totalItems,
      onToggle: (id) => {
        setSelectedIds((prev) =>
          prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
        )
      },
      onToggleAll: (checked) => {
        if (checked) {
          setSelectedIds((prev) => [...new Set([...prev, ...visibleItems.map((i) => i.id)])])
        } else {
          setSelectedIds((prev) => prev.filter((id) => !visibleIdSet.has(id)))
        }
      },
      onClear: () => setSelectedIds([]),
    },
    rowCommands: options.rowCommands,
    batchCommands: options.batchCommands,
    detail: {
      activeId: activeDetailId,
      activeItem,
      onOpen: (id) => setActiveDetailId(id),
      onClose: () => setActiveDetailId(null),
      actions: options.detailActions,
    },
    pagination: {
      page: safePage,
      pageSize,
      pageSizeOptions: options.pageSizeOptions,
      totalItems,
      loadedCount: Math.min(loadedCount, totalItems),
      hasMore: loadedCount < totalItems,
      onPageChange: (next) => setPage(Math.max(1, Math.min(totalPages, next))),
      onPageSizeChange: (nextSize) => {
        setPageSize(nextSize)
        setPage(1)
      },
      onLoadMore: () => setLoadedCount((prev) => Math.min(totalItems, prev + pageSize)),
    },
    empty: options.empty,
  }
}

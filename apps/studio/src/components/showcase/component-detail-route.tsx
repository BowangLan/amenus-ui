import { useEffect, useState, type MouseEventHandler } from "react"
import { getCatalogItemById } from "./catalog-meta"
import { getLoadedCategoryItem, loadCategoryBundle } from "./category-loaders"
import { ComponentDetailPage } from "./component-detail-page"
import type { ComponentGuide } from "./guides/types"
import type { ShowcaseItem } from "./showcase-card"

export default function ComponentDetailRoute({
  componentId,
  onSelectComponent,
  onLink,
}: {
  componentId: string
  onSelectComponent: (id: string) => void
  onLink?: MouseEventHandler<HTMLAnchorElement>
}) {
  const meta = getCatalogItemById(componentId)
  const category = meta?.category
  const syncData = category ? getLoadedCategoryItem(category, componentId) : undefined
  const [loaded, setLoaded] = useState<{
    id: string
    item: ShowcaseItem
    guide?: ComponentGuide
  } | null>(() => (syncData ? { id: componentId, ...syncData } : null))

  useEffect(() => {
    if (!category || syncData) return
    let ignore = false
    void loadCategoryBundle(category).then((bundle) => {
      if (ignore) return
      const item = bundle.items.find((entry) => entry.id === componentId)
      if (item) setLoaded({ id: componentId, item, guide: bundle.guides[componentId] })
    })
    return () => {
      ignore = true
    }
  }, [category, componentId, syncData])

  const current = syncData ?? (loaded?.id === componentId ? loaded : undefined)
  if (!current) return <p className="p-4 text-sm text-muted-foreground">Loading component…</p>

  return (
    <ComponentDetailPage
      item={current.item}
      guide={current.guide}
      onSelectComponent={onSelectComponent}
      onLink={onLink}
    />
  )
}

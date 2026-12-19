import { use } from "react"
import { getCatalogItemById, type CategoryId } from "../../components/showcase/catalog-meta"
import {
  getLoadedCategoryItem,
  loadCategoryBundle,
} from "../../components/showcase/category-loaders"
import { ComponentDetailPage } from "./page"

export default function ComponentDetailRoute({
  componentId,
  onSelectComponent,
}: {
  componentId: string
  onSelectComponent: (id: string) => void
}) {
  const meta = getCatalogItemById(componentId)
  if (!meta) return null
  // The server has a registered bundle; client navigation may suspend while
  // loading it. Both paths must keep the same React tree once mounted so a
  // theme change cannot reset an in-progress preview.
  const syncData = getLoadedCategoryItem(meta.category, componentId)
  let item = syncData?.item
  let guide = syncData?.guide
  if (!syncData) {
    const bundle = use(loadCategoryBundle(meta.category))
    item = bundle.items.find((entry) => entry.id === componentId)
    guide = bundle.guides[componentId]
  }
  if (!item) return null
  return <ComponentDetailPage item={item} guide={guide} onSelectComponent={onSelectComponent} />
}

import { use } from "react"
import { getCatalogItemById, type CategoryId } from "../../components/showcase/catalog-meta"
import {
  getLoadedCategoryItem,
  loadCategoryBundle,
} from "../../components/showcase/category-loaders"
import { ComponentDetailPage } from "./page"

function SuspendedComponentDetail({
  category,
  componentId,
  onSelectComponent,
}: {
  category: CategoryId
  componentId: string
  onSelectComponent: (id: string) => void
}) {
  const bundle = use(loadCategoryBundle(category))
  const item = bundle.items.find((entry) => entry.id === componentId)
  if (!item) return null
  return (
    <ComponentDetailPage
      item={item}
      guide={bundle.guides[componentId]}
      onSelectComponent={onSelectComponent}
    />
  )
}

export default function ComponentDetailRoute({
  componentId,
  onSelectComponent,
}: {
  componentId: string
  onSelectComponent: (id: string) => void
}) {
  const meta = getCatalogItemById(componentId)
  if (!meta) return null
  const syncData = getLoadedCategoryItem(meta.category, componentId)
  if (syncData) {
    return (
      <ComponentDetailPage
        item={syncData.item}
        guide={syncData.guide}
        onSelectComponent={onSelectComponent}
      />
    )
  }
  return (
    <SuspendedComponentDetail
      category={meta.category}
      componentId={componentId}
      onSelectComponent={onSelectComponent}
    />
  )
}

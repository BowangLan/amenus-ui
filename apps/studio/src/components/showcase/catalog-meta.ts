import items from "virtual:catalog-meta"
import type { CatalogItemMeta } from "../../../index-catalog-meta"
import { CATEGORIES, type CategoryId } from "./showcase-card"

export { CATEGORIES, type CategoryId, type CatalogItemMeta }

export const CATALOG_ITEMS: CatalogItemMeta[] = items

const itemsById = new Map(CATALOG_ITEMS.map((item) => [item.id, item]))

export function getCatalogItemById(id: string): CatalogItemMeta | undefined {
  return itemsById.get(id)
}

export function getCategoryLabel(category: CategoryId): string {
  return CATEGORIES.find((c) => c.id === category)?.label ?? category
}

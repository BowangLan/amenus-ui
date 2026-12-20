import blockMetaList from "virtual:block-meta"
import type { BlockVariantMeta } from "../../../index-catalog-meta"
import { getCatalogItemById, type CatalogItemMeta } from "./catalog-meta"

export interface BlockMetaItem {
  id: string
  title: string
  variants: BlockVariantMeta[]
  components: CatalogItemMeta[]
}

export const BLOCKS_META: BlockMetaItem[] = blockMetaList.map(
  ({ id, title, componentIds, variants }) => ({
    id,
    title,
    variants,
    components: componentIds.map((name) => {
      const item = getCatalogItemById(name)
      if (!item) throw new Error("Missing component preview for " + name + " in " + id)
      return item
    }),
  }),
)

const blockMetaById = new Map(BLOCKS_META.map((block) => [block.id, block]))

export function getBlockMetaById(id: string): BlockMetaItem | undefined {
  return blockMetaById.get(id)
}

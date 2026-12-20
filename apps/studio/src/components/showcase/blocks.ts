import type { ComponentType } from "react"
import blockMetaList from "virtual:block-meta"
import { getCatalogItemById, type CatalogItemMeta } from "./catalog-meta"
import { blockVariantKey, registerBlockPreviewSync } from "./block-loaders"

const previews = import.meta.glob<ComponentType>("../../../../../packages/ui/src/blocks/*/*.tsx", {
  eager: true,
  import: "default",
})

const previewsByKey = new Map(Object.entries(previews).map(([p, mod]) => [blockVariantKey(p), mod]))
for (const [key, Preview] of previewsByKey) registerBlockPreviewSync(key, Preview)

export interface BlockVariant {
  id: string
  title: string
  Preview: ComponentType
}

export interface Block {
  id: string
  title: string
  /** The first variant's preview, shown in the gallery. */
  Preview: ComponentType
  variants: BlockVariant[]
  components: CatalogItemMeta[]
}

export const blocks: Block[] = blockMetaList.map(({ id, title, componentIds, variants }) => {
  const components = componentIds.map((name) => {
    const item = getCatalogItemById(name)
    if (!item) throw new Error("Missing component preview for " + name + " in " + id)
    return item
  })
  const loaded = variants.map((variant) => {
    const Preview = previewsByKey.get(id + "/" + variant.id)
    if (!Preview) throw new Error("Missing block preview for " + id + "/" + variant.id)
    return { id: variant.id, title: variant.title, Preview }
  })
  return { id, title, Preview: loaded[0]!.Preview, variants: loaded, components }
})

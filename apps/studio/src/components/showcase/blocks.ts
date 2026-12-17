import type { ComponentType } from "react"
import blockMetaList from "virtual:block-meta"
import { getCatalogItemById, type CatalogItemMeta } from "./catalog-meta"
import { loadBlockSource, registerBlockPreviewSync } from "./block-loaders"

const previews = import.meta.glob<ComponentType>("../../../../../packages/ui/src/blocks/*.tsx", {
  eager: true,
  import: "default",
})

function keyToId(path: string) {
  return path
    .split("/")
    .pop()!
    .replace(/\.tsx$/, "")
}

const previewsById = new Map(Object.entries(previews).map(([p, mod]) => [keyToId(p), mod]))
for (const [id, Preview] of previewsById) registerBlockPreviewSync(id, Preview)

export interface Block {
  id: string
  title: string
  Preview: ComponentType
  components: CatalogItemMeta[]
  loadSource: () => Promise<string>
}

export const blocks: Block[] = blockMetaList.map(({ id, title, componentIds }) => {
  const Preview = previewsById.get(id)
  if (!Preview) throw new Error("Missing block preview for " + id)
  const components = componentIds.map((name) => {
    const item = getCatalogItemById(name)
    if (!item) throw new Error("Missing component preview for " + name + " in " + id)
    return item
  })
  return {
    id,
    title,
    Preview,
    components,
    loadSource: () => loadBlockSource(id),
  }
})

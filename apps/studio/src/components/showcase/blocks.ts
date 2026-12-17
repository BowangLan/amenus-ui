import type { ComponentType } from "react"
import blockMetaList from "virtual:block-meta"
import { getCatalogItemById, type CatalogItemMeta } from "./catalog-meta"

const previews = import.meta.glob<ComponentType>("../../../../../packages/ui/src/blocks/*.tsx", {
  eager: true,
  import: "default",
})

const sourceLoaders = import.meta.glob<string>("../../../../../packages/ui/src/blocks/*.tsx", {
  query: "?raw",
  import: "default",
})

function keyToId(path: string) {
  return path
    .split("/")
    .pop()!
    .replace(/\.tsx$/, "")
}

const previewsById = new Map(Object.entries(previews).map(([p, mod]) => [keyToId(p), mod]))
const sourceLoadersById = new Map(
  Object.entries(sourceLoaders).map(([p, load]) => [keyToId(p), load]),
)
const sourceCache = new Map<string, Promise<string>>()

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
  const sourceLoader = sourceLoadersById.get(id)
  if (!sourceLoader) throw new Error("Missing block source loader for " + id)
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
    loadSource() {
      let cached = sourceCache.get(id)
      if (!cached) {
        cached = sourceLoader()
        sourceCache.set(id, cached)
      }
      return cached
    },
  }
})

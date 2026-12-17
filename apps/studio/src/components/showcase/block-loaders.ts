import type { ComponentType } from "react"

const previewLoaders = import.meta.glob<ComponentType>(
  "../../../../../packages/ui/src/blocks/*.tsx",
  { import: "default" },
)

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

const previewLoaderById = new Map(
  Object.entries(previewLoaders).map(([path, load]) => [keyToId(path), load]),
)
const sourceLoaderById = new Map(
  Object.entries(sourceLoaders).map(([path, load]) => [keyToId(path), load]),
)

const resolvedPreviews = new Map<string, ComponentType>()
const pendingPreviews = new Map<string, Promise<ComponentType>>()
const resolvedSources = new Map<string, string>()
const pendingSources = new Map<string, Promise<string>>()

export function registerBlockPreviewSync(id: string, Preview: ComponentType) {
  resolvedPreviews.set(id, Preview)
}

export function registerBlockSync(id: string, Preview: ComponentType, source: string) {
  resolvedPreviews.set(id, Preview)
  resolvedSources.set(id, source)
}

export function getLoadedBlockPreview(id: string): ComponentType | undefined {
  return resolvedPreviews.get(id)
}

export function getLoadedBlockSource(id: string): string | undefined {
  return resolvedSources.get(id)
}

export function loadBlockPreview(id: string): Promise<ComponentType> {
  const cached = resolvedPreviews.get(id)
  if (cached) return Promise.resolve(cached)
  let pending = pendingPreviews.get(id)
  if (!pending) {
    const loader = previewLoaderById.get(id)
    if (!loader) return Promise.reject(new Error("Missing block preview loader for " + id))
    pending = loader().then((Preview) => {
      resolvedPreviews.set(id, Preview)
      return Preview
    })
    pendingPreviews.set(id, pending)
  }
  return pending
}

export function loadBlockSource(id: string): Promise<string> {
  const cached = resolvedSources.get(id)
  if (cached !== undefined) return Promise.resolve(cached)
  let pending = pendingSources.get(id)
  if (!pending) {
    const loader = sourceLoaderById.get(id)
    if (!loader) return Promise.reject(new Error("Missing block source loader for " + id))
    pending = loader().then((source) => {
      resolvedSources.set(id, source)
      return source
    })
    pendingSources.set(id, pending)
  }
  return pending
}

export async function preloadBlockDetailAssets(id: string): Promise<void> {
  await Promise.all([loadBlockPreview(id), loadBlockSource(id)])
}

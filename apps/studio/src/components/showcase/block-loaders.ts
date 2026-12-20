import type { ComponentType } from "react"

// Each variant is keyed "<block>/<variant>", from packages/ui/src/blocks/<block>/<variant>.tsx.
const previewLoaders = import.meta.glob<ComponentType>(
  "../../../../../packages/ui/src/blocks/*/*.tsx",
  { import: "default" },
)

const sourceLoaders = import.meta.glob<string>("../../../../../packages/ui/src/blocks/*/*.tsx", {
  query: "?raw",
  import: "default",
})

export function blockVariantKey(path: string) {
  return path
    .split("/")
    .slice(-2)
    .join("/")
    .replace(/\.tsx$/, "")
}

const previewLoaderByKey = new Map(
  Object.entries(previewLoaders).map(([path, load]) => [blockVariantKey(path), load]),
)
const sourceLoaderByKey = new Map(
  Object.entries(sourceLoaders).map(([path, load]) => [blockVariantKey(path), load]),
)

const resolvedPreviews = new Map<string, ComponentType>()
const pendingPreviews = new Map<string, Promise<ComponentType>>()
const resolvedSources = new Map<string, string>()
const pendingSources = new Map<string, Promise<string>>()
const pendingBlocks = new Map<string, Promise<void>>()

export function registerBlockPreviewSync(key: string, Preview: ComponentType) {
  resolvedPreviews.set(key, Preview)
}

export function registerBlockSync(key: string, Preview: ComponentType, source: string) {
  resolvedPreviews.set(key, Preview)
  resolvedSources.set(key, source)
}

export function getLoadedBlockVariant(
  key: string,
): { Preview: ComponentType; source: string } | undefined {
  const Preview = resolvedPreviews.get(key)
  const source = resolvedSources.get(key)
  return Preview && source !== undefined ? { Preview, source } : undefined
}

function loadBlockPreview(key: string): Promise<ComponentType> {
  const cached = resolvedPreviews.get(key)
  if (cached) return Promise.resolve(cached)
  let pending = pendingPreviews.get(key)
  if (!pending) {
    const loader = previewLoaderByKey.get(key)
    if (!loader) return Promise.reject(new Error("Missing block preview loader for " + key))
    pending = loader().then((Preview) => {
      resolvedPreviews.set(key, Preview)
      return Preview
    })
    pendingPreviews.set(key, pending)
  }
  return pending
}

function loadBlockSource(key: string): Promise<string> {
  const cached = resolvedSources.get(key)
  if (cached !== undefined) return Promise.resolve(cached)
  let pending = pendingSources.get(key)
  if (!pending) {
    const loader = sourceLoaderByKey.get(key)
    if (!loader) return Promise.reject(new Error("Missing block source loader for " + key))
    pending = loader().then((source) => {
      resolvedSources.set(key, source)
      return source
    })
    pendingSources.set(key, pending)
  }
  return pending
}

/** Loads the preview and source of every variant of a block. The promise is cached per block. */
export function preloadBlockDetailAssets(id: string): Promise<void> {
  let pending = pendingBlocks.get(id)
  if (!pending) {
    const keys = [...previewLoaderByKey.keys()].filter((key) => key.startsWith(id + "/"))
    pending = Promise.all(
      keys.flatMap((key) => [loadBlockPreview(key), loadBlockSource(key)]),
    ).then(() => undefined)
    pendingBlocks.set(id, pending)
  }
  return pending
}

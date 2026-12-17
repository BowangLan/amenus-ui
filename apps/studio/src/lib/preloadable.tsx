import { lazy, Suspense, type ComponentType, type ReactNode } from "react"

export function preloadable<P extends object>(
  load: () => Promise<{ default: ComponentType<P> }>,
  fallback: ReactNode,
) {
  let Preloaded: ComponentType<P> | null = null
  const Lazy = lazy(load)

  async function preload() {
    if (!Preloaded) Preloaded = (await load()).default
  }

  function Component(props: P) {
    if (Preloaded) return <Preloaded {...props} />
    return (
      <Suspense fallback={fallback}>
        <Lazy {...props} />
      </Suspense>
    )
  }

  return { Component, preload }
}

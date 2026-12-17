import { lazy, Suspense, type ComponentType, type ReactNode } from "react"

export function preloadable<P extends object>(
  load: () => Promise<{ default: ComponentType<P> }>,
  fallback: ReactNode,
) {
  let Preloaded: ComponentType<P> | null = null
  let mountedLazy = false
  const Lazy = lazy(load)

  function register(Comp: ComponentType<P>) {
    Preloaded = Comp
  }

  async function preload() {
    if (!Preloaded) Preloaded = (await load()).default
  }

  function Component(props: P) {
    // Always wrap in <Suspense> so SSR emits <!--$-->...<!--/$--> boundaries
    // matching client React 19 selective hydration.
    if (Preloaded && !mountedLazy) {
      return (
        <Suspense fallback={fallback}>
          <Preloaded {...props} />
        </Suspense>
      )
    }
    mountedLazy = true
    return (
      <Suspense fallback={fallback}>
        <Lazy {...props} />
      </Suspense>
    )
  }

  return { Component, preload, register }
}

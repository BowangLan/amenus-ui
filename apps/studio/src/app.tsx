import { useCallback, useEffect, useLayoutEffect, useState } from "react"
import { foundationPageMeta } from "@amenus/foundation-docs/meta"
import { Toaster } from "@amenus/ui/components/toast"
import { TooltipProvider } from "@amenus/ui/components/tooltip"

import { preloadable } from "./lib/preloadable"
import { CatalogPage, preloadCatalogRoute } from "./components/showcase/home-page"
import { BLOCKS_META } from "./components/showcase/block-meta"
import { getCatalogItemById } from "./components/showcase/catalog-meta"

const useIsomorphicLayoutEffect = typeof window !== "undefined" ? useLayoutEffect : useEffect

export const impactRouteView = preloadable(
  () => import("./components/showcase/impact-page"),
  <p className="p-4">Loading impact…</p>,
)
export const jsonParityRouteView = preloadable(
  () => import("./components/showcase/json-parity-page"),
  <p className="p-4">Loading JSON comparison…</p>,
)
export const systemMapRouteView = preloadable(
  () => import("./components/showcase/system-map-page"),
  <p className="p-4">Loading system map…</p>,
)

export function preloadRoute(pathname: string): Promise<void> {
  if (/^\/json-parity\/?$/.test(pathname)) return jsonParityRouteView.preload()
  if (/^\/impact(?:\/[^/]+)?\/?$/.test(pathname)) return impactRouteView.preload()
  if (/^\/system-map(?:\/[^/]+)?\/?$/.test(pathname)) return systemMapRouteView.preload()
  return preloadCatalogRoute(pathname)
}

function getComponentIdFromPath(pathname: string): string | null {
  const match = /^\/components\/([^/]+)\/?$/.exec(pathname)
  return match?.[1] ? decodeURIComponent(match[1]) : null
}

export interface AppProps {
  initialPath?: string
  initialDark?: boolean
  initialSystem?: string
}

export function App({ initialPath, initialDark, initialSystem = "neutral" }: AppProps = {}) {
  const [route, setRoute] = useState(
    () =>
      initialPath ?? (typeof location !== "undefined" ? location.pathname + location.search : "/"),
  )
  const [pathname = "/", search] = route.split("?")
  const [dark, setDark] = useState(() =>
    initialDark !== undefined
      ? initialDark
      : typeof document !== "undefined"
        ? document.documentElement.classList.contains("dark")
        : true,
  )

  useIsomorphicLayoutEffect(() => {
    const domDark = document.documentElement.classList.contains("dark")
    setDark((prev) => (prev === domDark ? prev : domDark))
  }, [])

  useEffect(() => {
    const onPopState = () => setRoute(location.pathname + location.search)
    window.addEventListener("popstate", onPopState)
    return () => window.removeEventListener("popstate", onPopState)
  }, [])

  const navigate = useCallback((nextPath: string, replace = false) => {
    if (location.pathname + location.search === nextPath) return
    if (replace) history.replaceState(null, "", nextPath)
    else history.pushState(null, "", nextPath)
    setRoute(nextPath)
    if (!replace && !nextPath.startsWith("/impact")) window.scrollTo({ top: 0 })
  }, [])

  const toggleTheme = useCallback(() => {
    setDark((prev) => {
      const next = !prev
      document.documentElement.classList.toggle("dark", next)
      return next
    })
  }, [])

  const selectedId = getComponentIdFromPath(pathname)
  const selectedItem = selectedId ? getCatalogItemById(selectedId) : undefined

  const foundationRoute = /^\/foundation(?:\/([^/]+))?\/?$/.exec(pathname)
  const impactRoute = /^\/impact(?:\/([^/]+))?\/?$/.exec(pathname)
  const mapRoute = /^\/system-map(?:\/([^/]+))?\/?$/.exec(pathname)
  return (
    <TooltipProvider>
      <Toaster>
        {/^\/json-parity\/?$/.test(pathname) ? (
          <jsonParityRouteView.Component
            dark={dark}
            onToggleTheme={toggleTheme}
            navigate={navigate}
          />
        ) : impactRoute ? (
          <impactRouteView.Component
            navigate={navigate}
            search={search}
            item={decodeURIComponent(impactRoute[1] ?? "--ui-space-section")}
          />
        ) : mapRoute ? (
          <systemMapRouteView.Component
            componentId={mapRoute[1] ?? "button"}
            dark={dark}
            initialSystem={initialSystem}
            onToggleTheme={toggleTheme}
            navigate={navigate}
          />
        ) : (
          <CatalogPage
            item={selectedItem}
            guide={
              foundationRoute
                ? foundationPageMeta.find(
                    ({ id }) => id === (foundationRoute[1] ?? foundationPageMeta[0].id),
                  )
                : undefined
            }
            block={BLOCKS_META.find(({ id }) => pathname.replace(/\/$/, "") === "/blocks/" + id)}
            onMap={() => navigate(selectedItem ? `/system-map/${selectedItem.id}` : "/system-map")}
            onPrefetchMap={() => void systemMapRouteView.preload()}
            dark={dark}
            initialSystem={initialSystem}
            onToggleTheme={toggleTheme}
            navigate={navigate}
          />
        )}
      </Toaster>
    </TooltipProvider>
  )
}

import { lazy, Suspense, useCallback, useEffect, useState } from "react"
import { foundationPages } from "@amenus/foundation-docs"
import { Toaster } from "@amenus/ui/components/toast"
import { TooltipProvider } from "@amenus/ui/components/tooltip"

import { CatalogPage } from "./components/showcase/home-page"
import { blocks } from "./components/showcase/blocks"
import { getItemById } from "./components/showcase/index"

const ImpactPage = lazy(() => import("./components/showcase/impact-page"))
const JsonParityPage = lazy(() => import("./components/showcase/json-parity-page"))
const SystemMapPage = lazy(() => import("./components/showcase/system-map-page"))

function getComponentIdFromPath(pathname: string): string | null {
  const match = /^\/components\/([^/]+)\/?$/.exec(pathname)
  return match?.[1] ? decodeURIComponent(match[1]) : null
}

export function App() {
  const [route, setRoute] = useState(() => location.pathname + location.search)
  const [pathname = "/", search] = route.split("?")
  const [dark, setDark] = useState(() => document.documentElement.classList.contains("dark"))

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
  const selectedItem = selectedId ? getItemById(selectedId) : undefined

  const foundationRoute = /^\/foundation(?:\/([^/]+))?\/?$/.exec(pathname)
  const impactRoute = /^\/impact(?:\/([^/]+))?\/?$/.exec(pathname)
  const mapRoute = /^\/system-map(?:\/([^/]+))?\/?$/.exec(pathname)
  return (
    <TooltipProvider>
      <Toaster>
        {/^\/json-parity\/?$/.test(pathname) ? (
          <Suspense fallback={<p className="p-4">Loading JSON comparison…</p>}>
            <JsonParityPage dark={dark} onToggleTheme={toggleTheme} navigate={navigate} />
          </Suspense>
        ) : impactRoute ? (
          <Suspense fallback={<p className="p-4">Loading impact…</p>}>
            <ImpactPage
              navigate={navigate}
              search={search}
              item={decodeURIComponent(impactRoute[1] ?? "--ui-space-section")}
            />
          </Suspense>
        ) : mapRoute ? (
          <Suspense fallback={<p className="p-4">Loading system map…</p>}>
            <SystemMapPage
              item={getItemById(mapRoute[1] ?? "") ?? getItemById("button")!}
              dark={dark}
              onToggleTheme={toggleTheme}
              navigate={navigate}
            />
          </Suspense>
        ) : (
          <CatalogPage
            item={selectedItem}
            guide={
              foundationRoute
                ? foundationPages.find(
                    ({ id }) => id === (foundationRoute[1] ?? foundationPages[0].id),
                  )
                : undefined
            }
            block={blocks.find(({ id }) => pathname.replace(/\/$/, "") === "/blocks/" + id)}
            onMap={() => navigate(selectedItem ? `/system-map/${selectedItem.id}` : "/system-map")}
            dark={dark}
            onToggleTheme={toggleTheme}
            navigate={navigate}
          />
        )}
      </Toaster>
    </TooltipProvider>
  )
}

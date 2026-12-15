import { lazy, Suspense, useCallback, useEffect, useState } from "react"
import { Toaster } from "@amenus/ui/components/toast"
import { TooltipProvider } from "@amenus/ui/components/tooltip"

import { ComponentDetailPage } from "./components/showcase/component-detail-page"
import { HomePage } from "./components/showcase/home-page"
import { blocks } from "./components/showcase/blocks"
import { getItemById } from "./components/showcase/index"

const SystemMapPage = lazy(() => import("./components/showcase/system-map-page"))

function getComponentIdFromPath(pathname: string): string | null {
  const match = /^\/components\/([^/]+)\/?$/.exec(pathname)
  return match?.[1] ? decodeURIComponent(match[1]) : null
}

export function App() {
  const [pathname, setPathname] = useState(() => window.location.pathname)
  const [dark, setDark] = useState(() => document.documentElement.classList.contains("dark"))

  useEffect(() => {
    const onPopState = () => setPathname(window.location.pathname)
    window.addEventListener("popstate", onPopState)
    return () => window.removeEventListener("popstate", onPopState)
  }, [])

  const navigate = useCallback((nextPath: string) => {
    if (window.location.pathname !== nextPath) {
      window.history.pushState(null, "", nextPath)
    }
    setPathname(nextPath)
    window.scrollTo({ top: 0 })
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

  const mapRoute = /^\/system-map(?:\/([^/]+))?\/?$/.exec(pathname)
  return (
    <TooltipProvider>
      <Toaster>
        {mapRoute ? (
          <Suspense fallback={<p className="p-4">Loading system map…</p>}>
            <SystemMapPage
              item={getItemById(mapRoute[1] ?? "") ?? getItemById("button")!}
              dark={dark}
              onToggleTheme={toggleTheme}
              navigate={navigate}
            />
          </Suspense>
        ) : selectedItem ? (
          <ComponentDetailPage
            key={selectedItem.id}
            item={selectedItem}
            dark={dark}
            onToggleTheme={toggleTheme}
            onBack={() => navigate("/")}
            onSelectComponent={(id) => navigate(`/components/${id}`)}
          />
        ) : (
          <HomePage
            block={blocks.find(({ id }) => pathname.replace(/\/$/, "") === "/blocks/" + id)}
            onMap={() => navigate("/system-map")}
            dark={dark}
            onToggleTheme={toggleTheme}
            navigate={navigate}
          />
        )}
      </Toaster>
    </TooltipProvider>
  )
}

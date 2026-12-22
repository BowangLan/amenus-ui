import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react"
import { Route, Routes, useLocation, useNavigate, useNavigationType, useParams } from "react-router"
import { foundationPageMeta } from "@amenus/foundation-docs/meta"
import { Toaster } from "@amenus/ui/components/toast"
import { TooltipProvider } from "@amenus/ui/components/tooltip"

import { preloadable } from "./lib/preloadable"
import { CatalogPage, preloadCatalogRoute } from "./components/showcase/home-page"
import { BLOCKS_META } from "./components/showcase/block-meta"
import { getCatalogItemById } from "./components/showcase/catalog-meta"
import { ensureProfileAssets, systems } from "./components/showcase/design-systems"

import {
  isRecreationsPath,
  recreationPath,
  recreations,
  recreationsIndexPath,
} from "./recreations/catalog"

const useIsomorphicLayoutEffect = typeof window !== "undefined" ? useLayoutEffect : useEffect

const playgroundRouteView = preloadable(
  () => import("./pages/playground/page"),
  <p className="p-4">Loading playground…</p>,
)
const compositionsRouteView = preloadable(
  () => import("./pages/compositions/page"),
  <p className="p-4">Loading compositions…</p>,
)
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

export const recreationsIndexRouteView = preloadable(
  async () => ({ default: (await import("./recreations/route")).RecreationsIndex }),
  <output className="block p-4">Loading recreations…</output>,
)
export const recreationRouteView = preloadable(
  async () => ({ default: (await import("./recreations/route")).RecreationRoute }),
  <output className="block p-4">Loading recreation…</output>,
)

export function preloadRoute(pathname: string): Promise<void> {
  if (isRecreationsPath(pathname)) {
    const normalized = pathname.replace(/\/+$/, "")
    if (normalized === recreationsIndexPath) return recreationsIndexRouteView.preload()
    const recreation = recreations.find(({ id }) => recreationPath(id) === normalized)
    return recreationRouteView.preload().then(async () => {
      if (recreation)
        await (await import("./recreations/route")).recreationViews[recreation.id].preload()
    })
  }
  if (/^\/playground\/?$/.test(pathname)) return playgroundRouteView.preload()
  if (/^\/json-parity\/?$/.test(pathname)) return jsonParityRouteView.preload()
  if (/^\/impact(?:\/[^/]+)?\/?$/.test(pathname)) return impactRouteView.preload()
  if (/^\/system-map(?:\/[^/]+)?\/?$/.test(pathname)) return systemMapRouteView.preload()
  return preloadCatalogRoute(pathname)
}

function getComponentIdFromPath(pathname: string): string | null {
  const match = /^\/components\/([^/]+)\/?$/.exec(pathname)
  return match?.[1] ? decodeURIComponent(match[1]) : null
}

function ImpactRoute() {
  const { item } = useParams()
  const location = useLocation()
  const routerNavigate = useNavigate()
  const navigate = useCallback(
    (nextPath: string, replace = false) => {
      if (location.pathname + location.search === nextPath) return
      void routerNavigate(nextPath, { replace })
    },
    [location.pathname, location.search, routerNavigate],
  )
  return (
    <impactRouteView.Component
      navigate={navigate}
      search={location.search.replace(/^\?/, "")}
      item={item ? decodeURIComponent(item) : "--ui-space-section"}
    />
  )
}

function SystemMapRoute({
  dark,
  initialSystem,
  onToggleTheme,
}: {
  dark: boolean
  initialSystem: string
  onToggleTheme: () => void
}) {
  const { id } = useParams()
  const location = useLocation()
  const routerNavigate = useNavigate()
  const navigate = useCallback(
    (nextPath: string, replace = false) => {
      if (location.pathname + location.search === nextPath) return
      void routerNavigate(nextPath, { replace })
    },
    [location.pathname, location.search, routerNavigate],
  )
  return (
    <systemMapRouteView.Component
      componentId={id ? decodeURIComponent(id) : "button"}
      dark={dark}
      initialSystem={initialSystem}
      onToggleTheme={onToggleTheme}
      navigate={navigate}
    />
  )
}

function CatalogRoute({
  dark,
  initialSystem,
  onToggleTheme,
}: {
  dark: boolean
  initialSystem: string
  onToggleTheme: () => void
}) {
  const location = useLocation()
  const routerNavigate = useNavigate()
  const pathname = location.pathname
  const selectedId = getComponentIdFromPath(pathname)
  const selectedItem = selectedId ? getCatalogItemById(selectedId) : undefined
  const foundationRoute = /^\/foundation(?:\/([^/]+))?\/?$/.exec(pathname)
  const guide = foundationRoute
    ? foundationPageMeta.find(({ id }) => id === (foundationRoute[1] ?? foundationPageMeta[0].id))
    : undefined
  const block = BLOCKS_META.find(({ id }) => pathname.replace(/\/$/, "") === "/blocks/" + id)
  const navigate = useCallback(
    (nextPath: string, replace = false) => {
      if (location.pathname + location.search === nextPath) return
      void routerNavigate(nextPath, { replace })
    },
    [location.pathname, location.search, routerNavigate],
  )

  return (
    <CatalogPage
      item={selectedItem}
      guide={guide}
      block={block}
      onMap={() => navigate(selectedItem ? `/system-map/${selectedItem.id}` : "/system-map")}
      onPrefetchMap={() => void systemMapRouteView.preload()}
      dark={dark}
      initialSystem={initialSystem}
      onToggleTheme={onToggleTheme}
      navigate={navigate}
    />
  )
}

export interface AppProps {
  initialDark?: boolean
  initialSystem?: string
}

export function App({ initialDark, initialSystem = "neutral" }: AppProps = {}) {
  const location = useLocation()
  const navigationType = useNavigationType()
  const prevPathRef = useRef(location.pathname)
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

  // Sync URL ?profile= and ?scheme= params on SPA navigations (e.g. from Impact links).
  useEffect(() => {
    if (isRecreationsPath(location.pathname)) return
    const params = new URLSearchParams(location.search)
    const profile = params.get("profile")
    if (profile && Object.hasOwn(systems, profile)) {
      ensureProfileAssets(profile)
      document.documentElement.dataset.designSystem = profile
    }
    const scheme = params.get("scheme")
    if (scheme === "light" || scheme === "dark") {
      const nextDark = scheme === "dark"
      document.documentElement.classList.toggle("dark", nextDark)
      queueMicrotask(() => setDark((prev) => (prev === nextDark ? prev : nextDark)))
    }
  }, [location.pathname, location.search])

  // Scroll to top on forward SPA navigations (skip Impact and POP history restores).
  useEffect(() => {
    if (prevPathRef.current === location.pathname) return
    prevPathRef.current = location.pathname
    if (navigationType === "PUSH" && !location.pathname.startsWith("/impact")) {
      window.scrollTo({ top: 0 })
    }
  }, [location.pathname, navigationType])

  const toggleTheme = useCallback(() => {
    setDark((prev) => {
      const next = !prev
      document.documentElement.classList.toggle("dark", next)
      return next
    })
  }, [])

  return (
    <TooltipProvider>
      <Toaster>
        <Routes>
          <Route path="/recreations" element={<recreationsIndexRouteView.Component />} />
          <Route path="/recreations/:id" element={<recreationRouteView.Component />} />
          <Route
            path="/json-parity"
            element={<jsonParityRouteView.Component dark={dark} onToggleTheme={toggleTheme} />}
          />
          <Route path="/compositions" element={<compositionsRouteView.Component />} />
          <Route path="/compositions/:id" element={<compositionsRouteView.Component />} />
          <Route
            path="/playground"
            element={<playgroundRouteView.Component dark={dark} onToggleTheme={toggleTheme} />}
          />
          <Route path="/impact" element={<ImpactRoute />} />
          <Route path="/impact/:item" element={<ImpactRoute />} />
          <Route
            path="/system-map"
            element={
              <SystemMapRoute
                dark={dark}
                initialSystem={initialSystem}
                onToggleTheme={toggleTheme}
              />
            }
          />
          <Route
            path="/system-map/:id"
            element={
              <SystemMapRoute
                dark={dark}
                initialSystem={initialSystem}
                onToggleTheme={toggleTheme}
              />
            }
          />
          <Route
            path="*"
            element={
              <CatalogRoute dark={dark} initialSystem={initialSystem} onToggleTheme={toggleTheme} />
            }
          />
        </Routes>
      </Toaster>
    </TooltipProvider>
  )
}

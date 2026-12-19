import { startTransition, StrictMode } from "react"
import { createRoot, hydrateRoot } from "react-dom/client"
import { BrowserRouter } from "react-router"

import { App, preloadRoute } from "./app"
import { markPreHydrationScroll } from "./lib/pre-hydration-scroll"
import {
  ensureProfileAssets,
  restoreDesignSystem,
  systems,
} from "./components/showcase/design-systems"
import { restorePlayground } from "./pages/playground/drafts"
import { isRecreationsPath } from "./recreations/catalog"
import "./index.css"

restoreDesignSystem()
restorePlayground()
// Deep links from an impact review should not overwrite the saved catalog preference.
if (!isRecreationsPath(location.pathname)) {
  const params = new URLSearchParams(location.search)
  const profile = params.get("profile")
  if (profile && Object.hasOwn(systems, profile)) {
    document.documentElement.dataset.designSystem = profile
  }
  const scheme = params.get("scheme")
  if (scheme === "light" || scheme === "dark")
    document.documentElement.classList.toggle("dark", scheme === "dark")
}

ensureProfileAssets(document.documentElement.dataset.designSystem ?? "neutral")

// In Vite dev mode, ./index.css has now injected the full stylesheet; remove critical CSS
// so live CSS HMR updates apply cleanly without stale duplicates.
if (import.meta.env.DEV) {
  document.getElementById("studio-critical-css")?.remove()
}

const root = document.getElementById("root")
if (!root) throw new Error("Missing app root")

const normalizedPath =
  location.pathname === "/index.html" ? "/" : location.pathname.replace(/\/+$/, "") || "/"
const ssrRoute = root.dataset.ssrRoute
const canHydrate =
  Boolean(ssrRoute && ssrRoute === normalizedPath) &&
  root.childElementCount > 0 &&
  !document.documentElement.dataset.ssrSkip

if (canHydrate) {
  const ssrDark = root.dataset.ssrDark !== "0"
  const ssrSystem = root.dataset.ssrSystem || "neutral"
  // Start fetching the active route chunk in parallel, but DO NOT block router/sidebar
  // hydration on it: React 19 selective hydration hydrates <BrowserRouter>, sidebar <Link>s,
  // and header controls immediately while keeping the SSR route content visible in <Suspense>.
  void preloadRoute(normalizedPath)
  const mount = () => {
    const scroller = root.querySelector<HTMLElement>(".overflow-y-auto")
    markPreHydrationScroll(Boolean(scroller && scroller.scrollTop > 0))
    startTransition(() => {
      hydrateRoot(
        root,
        <StrictMode>
          <BrowserRouter>
            <App initialDark={ssrDark} initialSystem={ssrSystem} />
          </BrowserRouter>
        </StrictMode>,
      )
    })
  }
  requestAnimationFrame(() => setTimeout(mount, 0))
} else {
  const mountClient = () => {
    delete document.documentElement.dataset.ssrSkip
    root.removeAttribute("data-ssr-route")
    root.innerHTML = ""
    createRoot(root).render(
      <StrictMode>
        <BrowserRouter>
          <App />
        </BrowserRouter>
      </StrictMode>,
    )
  }
  void preloadRoute(normalizedPath).finally(mountClient)
}

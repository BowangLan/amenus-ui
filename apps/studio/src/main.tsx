import { startTransition, StrictMode } from "react"
import { createRoot, hydrateRoot } from "react-dom/client"

import { App, preloadRoute } from "./app"
import { markPreHydrationScroll } from "./lib/pre-hydration-scroll"
import {
  ensureProfileAssets,
  restoreDesignSystem,
  systems,
} from "./components/showcase/design-systems"
import "./index.css"

restoreDesignSystem()
// Deep links from an impact review should not overwrite the saved catalog preference.
const params = new URLSearchParams(location.search)
const profile = params.get("profile")
if (profile && Object.hasOwn(systems, profile)) {
  document.documentElement.dataset.designSystem = profile
}
const scheme = params.get("scheme")
if (scheme === "light" || scheme === "dark")
  document.documentElement.classList.toggle("dark", scheme === "dark")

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
  const mount = () => {
    const scroller = root.querySelector<HTMLElement>(".overflow-y-auto")
    markPreHydrationScroll(Boolean(scroller && scroller.scrollTop > 0))
    startTransition(() => {
      hydrateRoot(
        root,
        <StrictMode>
          <App
            initialPath={location.pathname + location.search}
            initialDark={ssrDark}
            initialSystem={ssrSystem}
          />
        </StrictMode>,
      )
    })
  }
  // Load only the single route module needed for this SSR page before hydrating, then yield
  // one frame so the browser presents the already-rendered SSR frame smoothly.
  void preloadRoute(normalizedPath).then(() => {
    requestAnimationFrame(() => setTimeout(mount, 0))
  })
} else {
  const mountClient = () => {
    delete document.documentElement.dataset.ssrSkip
    root.removeAttribute("data-ssr-route")
    root.innerHTML = ""
    createRoot(root).render(
      <StrictMode>
        <App />
      </StrictMode>,
    )
  }
  void preloadRoute(normalizedPath).finally(mountClient)
}

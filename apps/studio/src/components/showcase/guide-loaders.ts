import type { ComponentType } from "react"
import type { FoundationPageId } from "@amenus/foundation-docs/meta"

const pageLoaders: Record<FoundationPageId, () => Promise<ComponentType>> = {
  "getting-started": () =>
    import("@amenus/foundation-docs/pages/getting-started").then((m) => m.GettingStartedPage),
  architecture: () =>
    import("@amenus/foundation-docs/pages/architecture").then((m) => m.ArchitecturePage),
  styling: () => import("@amenus/foundation-docs/pages/styling").then((m) => m.StylingPage),
  "color-and-intent": () =>
    import("@amenus/foundation-docs/pages/color-and-intent").then((m) => m.ColorAndIntentPage),
  "typography-and-spacing": () =>
    import("@amenus/foundation-docs/pages/typography-and-spacing").then(
      (m) => m.TypographyAndSpacingPage,
    ),
  "controls-and-geometry": () =>
    import("@amenus/foundation-docs/pages/controls-and-geometry").then(
      (m) => m.ControlsAndGeometryPage,
    ),
  "surfaces-and-overlays": () =>
    import("@amenus/foundation-docs/pages/surfaces-and-overlays").then(
      (m) => m.SurfacesAndOverlaysPage,
    ),
  authoring: () => import("@amenus/foundation-docs/pages/authoring").then((m) => m.AuthoringPage),
}

const resolvedPages = new Map<FoundationPageId, ComponentType>()
const pendingPages = new Map<FoundationPageId, Promise<ComponentType>>()

export function registerGuidePageSync(id: FoundationPageId, Page: ComponentType) {
  resolvedPages.set(id, Page)
}

export function getLoadedGuidePage(id: FoundationPageId): ComponentType | undefined {
  return resolvedPages.get(id)
}

export function loadGuidePage(id: FoundationPageId): Promise<ComponentType> {
  const cached = resolvedPages.get(id)
  if (cached) return Promise.resolve(cached)
  let pending = pendingPages.get(id)
  if (!pending) {
    pending = pageLoaders[id]().then((Page) => {
      resolvedPages.set(id, Page)
      return Page
    })
    pendingPages.set(id, pending)
  }
  return pending
}

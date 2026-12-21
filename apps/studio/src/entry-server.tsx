import { StrictMode, type ComponentType } from "react"
import { renderToString } from "react-dom/server"
import { StaticRouter } from "react-router"
import { foundationPageMeta, foundationPages } from "@amenus/foundation-docs"

import {
  App,
  jsonParityRouteView,
  recreationRouteView,
  recreationsIndexRouteView,
  systemMapRouteView,
} from "./app"
import { recreationPath, recreations, recreationsIndexPath } from "./recreations/catalog"
import { RecreationRoute, RecreationsIndex, recreationViews } from "./recreations/route"
import { ClassicRecreation, TabloRecreation } from "./recreations/transfers/workspaces"
import { LinearRecreation } from "./recreations/linear/linear-recreation"
import { YoutubeRecreation } from "./recreations/youtube/youtube-recreation"
import {
  blockDetailRoute,
  blockGalleryRoute,
  componentDetailRoute,
  guideDetailRoute,
} from "./components/showcase/home-page"
import BlockGallery from "./components/showcase/block-gallery"
import BlockDetail from "./components/showcase/block-detail"
import ComponentDetailRoute from "./pages/component-detail/route"
import GuideDetail from "./components/showcase/guide-detail"
import SystemMapPage from "./components/showcase/system-map-page"
import JsonParityPage from "./components/showcase/json-parity-page"
import { BLOCKS_META } from "./components/showcase/block-meta"
import { blocks } from "./components/showcase/blocks"
import { blockVariantKey, registerBlockSync } from "./components/showcase/block-loaders"
import { CATALOG_ITEMS, getCatalogItemById } from "./components/showcase/catalog-meta"
import { registerCategorySync } from "./components/showcase/category-loaders"
import { registerGuidePageSync } from "./components/showcase/guide-loaders"
import { conversationItems } from "./components/showcase/conversation"
import { feedbackItems } from "./components/showcase/feedback"
import { formsItems } from "./components/showcase/forms"
import { foundationsItems } from "./components/showcase/foundations"
import { layoutItems } from "./components/showcase/layout-display"
import { navigationItems } from "./components/showcase/navigation"
import { overlaysItems } from "./components/showcase/overlays"
import { conversationGuides } from "./pages/component-detail/guides/conversation"
import { feedbackGuides } from "./pages/component-detail/guides/feedback"
import { formsGuides } from "./pages/component-detail/guides/forms"
import { foundationsGuides } from "./pages/component-detail/guides/foundations"
import { layoutDisplayGuides } from "./pages/component-detail/guides/layout-display"
import { navigationGuides } from "./pages/component-detail/guides/navigation"
import { overlaysGuides } from "./pages/component-detail/guides/overlays"

// Register all route components and per-route datasets synchronously on the server
// so renderToString emits complete HTML for every route without Suspense fallbacks.
componentDetailRoute.register(ComponentDetailRoute)
blockGalleryRoute.register(BlockGallery)
blockDetailRoute.register(BlockDetail)
guideDetailRoute.register(GuideDetail)
systemMapRouteView.register(SystemMapPage)
jsonParityRouteView.register(JsonParityPage)
recreationsIndexRouteView.register(RecreationsIndex)
recreationRouteView.register(RecreationRoute)
recreationViews.classic.register(ClassicRecreation)
recreationViews.tablo.register(TabloRecreation)
recreationViews.linear.register(LinearRecreation)
recreationViews.youtube.register(YoutubeRecreation)

registerCategorySync("foundations", { items: foundationsItems, guides: foundationsGuides })
registerCategorySync("forms", { items: formsItems, guides: formsGuides })
registerCategorySync("feedback", { items: feedbackItems, guides: feedbackGuides })
registerCategorySync("layout", { items: layoutItems, guides: layoutDisplayGuides })
registerCategorySync("navigation", { items: navigationItems, guides: navigationGuides })
registerCategorySync("overlays", { items: overlaysItems, guides: overlaysGuides })
registerCategorySync("conversation", { items: conversationItems, guides: conversationGuides })

for (const page of foundationPages) {
  registerGuidePageSync(page.id, page.Content as ComponentType)
}

const rawBlockSources = import.meta.glob<string>("../../../packages/ui/src/blocks/*/*.tsx", {
  eager: true,
  query: "?raw",
  import: "default",
})
const rawSourceByKey = new Map(
  Object.entries(rawBlockSources).map(([path, source]) => [blockVariantKey(path), source]),
)
for (const block of blocks) {
  for (const variant of block.variants) {
    const key = block.id + "/" + variant.id
    const source = rawSourceByKey.get(key)
    if (source === undefined) throw new Error("Missing raw block source for SSR: " + key)
    registerBlockSync(key, variant.Preview, source)
  }
}

const validBlockIds = new Set(BLOCKS_META.map((b) => b.id))
const validGuideIds = new Set<string>(foundationPageMeta.map((p) => p.id))

export function normalizePathname(pathname: string): string {
  if (!pathname || pathname === "/index.html") return "/"
  const clean = pathname.replace(/\/+$/, "")
  return clean || "/"
}

export function isSsrRoute(pathname: string): boolean {
  const normalized = normalizePathname(pathname)
  if (normalized === "/") return true
  if (normalized === "/json-parity") return true
  if (
    normalized === recreationsIndexPath ||
    recreations.some(({ id }) => normalized === recreationPath(id))
  )
    return true
  if (normalized === "/foundation") return true
  if (normalized === "/system-map") return true

  const comp = /^\/components\/([^/]+)$/.exec(normalized)
  if (comp?.[1]) return Boolean(getCatalogItemById(decodeURIComponent(comp[1])))

  const blk = /^\/blocks\/([^/]+)$/.exec(normalized)
  if (blk?.[1]) return validBlockIds.has(decodeURIComponent(blk[1]))

  const guide = /^\/foundation\/([^/]+)$/.exec(normalized)
  if (guide?.[1]) return validGuideIds.has(decodeURIComponent(guide[1]))

  const map = /^\/system-map\/([^/]+)$/.exec(normalized)
  if (map?.[1]) return Boolean(getCatalogItemById(decodeURIComponent(map[1])))

  return false
}

export function getPrerenderRoutes(): string[] {
  return [
    "/",
    ...CATALOG_ITEMS.map((item) => "/components/" + item.id),
    ...BLOCKS_META.map((block) => "/blocks/" + block.id),
    "/foundation",
    ...foundationPageMeta.map((page) => "/foundation/" + page.id),
    "/system-map",
    ...CATALOG_ITEMS.map((item) => "/system-map/" + item.id),
    "/json-parity",
    recreationsIndexPath,
    ...recreations.map(({ id }) => recreationPath(id)),
  ]
}

function decodeHtmlAttr(value: string): string {
  return value
    .replaceAll("&amp;", "&")
    .replaceAll("&gt;", ">")
    .replaceAll("&lt;", "<")
    .replaceAll("&quot;", '"')
    .replaceAll("&#x27;", "'")
    .replaceAll("&#39;", "'")
}

export function renderRoute({
  pathname = "/",
  search = "",
  dark = true,
  system = "neutral",
}: {
  pathname?: string
  search?: string
  dark?: boolean
  system?: string
} = {}) {
  const normalized = normalizePathname(pathname)
  const html = renderToString(
    <StrictMode>
      <StaticRouter location={normalized + search}>
        <App initialDark={dark} initialSystem={system} />
      </StaticRouter>
    </StrictMode>,
  )
  const usedClasses = new Set<string>()
  for (const match of html.matchAll(/\bclass="([^"]+)"/g)) {
    const decoded = decodeHtmlAttr(match[1]!)
    for (const token of decoded.split(/\s+/)) {
      if (token) usedClasses.add(token)
    }
  }
  return {
    html,
    usedClasses: [...usedClasses],
    route: normalized,
    isHome: normalized === "/",
    isSystemMap: normalized === "/system-map" || normalized.startsWith("/system-map/"),
  }
}

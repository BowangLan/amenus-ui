import { useEffect, useState, type ComponentType, type MouseEventHandler } from "react"
import { FoundationArticle } from "@amenus/foundation-docs/article"
import { foundationPageMeta, type FoundationPageId } from "@amenus/foundation-docs/meta"
import { getLoadedGuidePage, loadGuidePage } from "./guide-loaders"

function guidePath(id: FoundationPageId) {
  return "/foundation/" + id
}

const guideResources: Record<
  FoundationPageId,
  { href: string; label: string; external?: boolean }
> = {
  "getting-started": { href: "/r/registry.json", label: "View registry", external: true },
  architecture: { href: "/system-map/button", label: "Inspect Button in System map" },
  styling: { href: "/impact/--ui-action-radius", label: "Trace action corners in Impact" },
  "color-and-intent": { href: "/components/badge", label: "Explore Badge" },
  "typography-and-spacing": {
    href: "/impact/--ui-space-section",
    label: "Trace section spacing in Impact",
  },
  "controls-and-geometry": { href: "/components/input", label: "Explore Input" },
  "surfaces-and-overlays": { href: "/components/dropdown-menu", label: "Explore Dropdown Menu" },
  authoring: { href: "/blocks/savings-goal", label: "Inspect Savings goal block" },
}

export default function GuideDetail({
  guideId,
  onLink,
}: {
  guideId: FoundationPageId
  onLink: MouseEventHandler<HTMLAnchorElement>
}) {
  const index = foundationPageMeta.findIndex(({ id }) => id === guideId)
  const guide = index >= 0 ? foundationPageMeta[index]! : foundationPageMeta[0]!
  const syncContent = getLoadedGuidePage(guide.id)
  const [loaded, setLoaded] = useState<{ id: FoundationPageId; Content: ComponentType } | null>(
    () => (syncContent ? { id: guide.id, Content: syncContent } : null),
  )

  useEffect(() => {
    if (syncContent) return
    let ignore = false
    void loadGuidePage(guide.id).then((Content) => {
      if (!ignore) setLoaded({ id: guide.id, Content })
    })
    return () => {
      ignore = true
    }
  }, [guide.id, syncContent])

  const Content = syncContent ?? (loaded?.id === guide.id ? loaded.Content : undefined)
  const resource = guideResources[guide.id]
  const prev = index > 0 ? foundationPageMeta[index - 1] : undefined
  const next = index >= 0 ? foundationPageMeta[index + 1] : undefined
  return (
    <>
      <FoundationArticle page={guide} Content={Content} />
      <nav aria-label="Continue reading" className="mx-auto max-w-3xl px-5 pb-12 sm:px-8">
        <div className="flex flex-wrap items-center justify-between gap-3 border-t pt-4 text-sm">
          <div className="flex flex-wrap items-center gap-4">
            {prev && (
              <a className="font-medium hover:underline" href={guidePath(prev.id)} onClick={onLink}>
                ← {prev.title}
              </a>
            )}
            <a
              className="text-muted-foreground underline underline-offset-4 hover:text-foreground"
              href={resource.href}
              onClick={resource.external ? undefined : onLink}
            >
              {resource.label}
            </a>
          </div>
          <a
            className="font-medium hover:underline"
            href={next ? guidePath(next.id) : "/"}
            onClick={onLink}
          >
            {next ? "Next · " + next.title : "Explore blocks"} →
          </a>
        </div>
      </nav>
    </>
  )
}

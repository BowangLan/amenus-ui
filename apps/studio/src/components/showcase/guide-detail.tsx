import { use, type ComponentType } from "react"
import { Link } from "react-router"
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

function GuideDetailView({
  guideId,
  Content,
}: {
  guideId: FoundationPageId
  Content: ComponentType
}) {
  const index = foundationPageMeta.findIndex(({ id }) => id === guideId)
  const guide = index >= 0 ? foundationPageMeta[index]! : foundationPageMeta[0]!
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
              <Link className="font-medium hover:underline" to={guidePath(prev.id)}>
                ← {prev.title}
              </Link>
            )}
            {resource.external ? (
              <a
                className="text-muted-foreground underline underline-offset-4 hover:text-foreground"
                href={resource.href}
              >
                {resource.label}
              </a>
            ) : (
              <Link
                className="text-muted-foreground underline underline-offset-4 hover:text-foreground"
                to={resource.href}
              >
                {resource.label}
              </Link>
            )}
          </div>
          <Link className="font-medium hover:underline" to={next ? guidePath(next.id) : "/"}>
            {next ? "Next · " + next.title : "Explore blocks"} →
          </Link>
        </div>
      </nav>
    </>
  )
}

function SuspendedGuideDetail({ guideId }: { guideId: FoundationPageId }) {
  const Content = use(loadGuidePage(guideId))
  return <GuideDetailView guideId={guideId} Content={Content} />
}

export default function GuideDetail({ guideId }: { guideId: FoundationPageId }) {
  const syncContent = getLoadedGuidePage(guideId)
  if (syncContent) return <GuideDetailView guideId={guideId} Content={syncContent} />
  return <SuspendedGuideDetail guideId={guideId} />
}

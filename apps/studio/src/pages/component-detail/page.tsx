import { useState } from "react"
import { Link } from "react-router"
import { ArrowLeft, ArrowRight, Network } from "@amenus/ui/lib/icons"
import { Badge } from "@amenus/ui/components/badge"
import { Button } from "@amenus/ui/components/button"
import { CodeBlockCopyButton } from "@amenus/ui/components/code-block"
import { DirectionProvider } from "@amenus/ui/components/direction"
import { Separator } from "@amenus/ui/components/separator"
import { StatusBadge } from "@amenus/ui/components/status-badge"
import { toolbarVariants } from "@amenus/ui/system/recipes/hooks"
import componentMetaMap from "virtual:component-meta"

import { BLOCKS_META } from "../../components/showcase/block-meta"
import { CATALOG_ITEMS, getCategoryLabel } from "../../components/showcase/catalog-meta"
import { PREVIEW_SURFACES, type ShowcaseItem } from "../../components/showcase/showcase-card"
import { ComponentAnatomyInspector } from "./anatomy"
import type { ComponentGuide } from "./guides/types"
import { ApiPropsSection, RelatedSection, TokensSpecSection, UseCasesSection } from "./sections"

type ViewportPreset = "full" | "desktop" | "tablet" | "mobile"
type SurfacePreset = keyof typeof PREVIEW_SURFACES
type PaddingPreset = "comfortable" | "compact" | "flush"

const VIEWPORT_WIDTHS: Record<ViewportPreset, { label: string; maxWidth: string }> = {
  full: { label: "Full", maxWidth: "100%" },
  desktop: { label: "1024px", maxWidth: "1024px" },
  tablet: { label: "768px", maxWidth: "768px" },
  mobile: { label: "375px", maxWidth: "375px" },
}

const PADDING_CLASSES: Record<PaddingPreset, { label: string; className: string }> = {
  comfortable: { label: "Comfortable", className: "p-4 sm:p-8" },
  compact: { label: "Compact", className: "p-4" },
  flush: { label: "Flush", className: "p-0" },
}

interface ComponentDetailPageProps {
  item: ShowcaseItem
  guide?: ComponentGuide
  onSelectComponent: (id: string) => void
}

export function ComponentDetailPage({ item, guide, onSelectComponent }: ComponentDetailPageProps) {
  const [viewport, setViewport] = useState<ViewportPreset>("full")
  const [surface, setSurface] = useState<SurfacePreset>("plain")
  const [padding, setPadding] = useState<PaddingPreset>("comfortable")
  const [dir, setDir] = useState<"ltr" | "rtl">("ltr")
  const [mountKey, setMountKey] = useState(0)

  const currentIndex = CATALOG_ITEMS.findIndex((entry) => entry.id === item.id)
  const prevItem = currentIndex > 0 ? CATALOG_ITEMS[currentIndex - 1] : undefined
  const nextItem =
    currentIndex >= 0 && currentIndex < CATALOG_ITEMS.length - 1
      ? CATALOG_ITEMS[currentIndex + 1]
      : undefined

  const isPublished = item.status === "published"
  const meta = componentMetaMap[item.id]
  const usedInBlockCount = BLOCKS_META.filter((b) =>
    b.components.some((c) => c.id === item.id),
  ).length
  const hasRelated = usedInBlockCount > 0 || (meta?.componentDeps.length ?? 0) > 0

  const anatomySpecimen =
    guide?.anatomyPreview?.() ??
    guide?.useCases[0]?.preview() ??
    item.render?.() ??
    item.variants?.[0]?.render(false) ??
    null

  const jumpLinks = [
    ...(anatomySpecimen ? [{ id: "anatomy", label: "Anatomy" }] : []),
    { id: "stage", label: "Stage" },
    ...(guide?.useCases.length ? [{ id: "use-cases", label: "Use cases" }] : []),
    ...(meta ? [{ id: "api", label: "API & Props" }] : []),
    ...(meta ? [{ id: "tokens", label: "Tokens & Styling" }] : []),
    ...(hasRelated ? [{ id: "related", label: "Blocks & Deps" }] : []),
  ]

  return (
    <div className="mx-auto grid w-full max-w-6xl min-w-0 grid-cols-1 gap-8 px-3 pt-4 pb-12 sm:px-6">
      <div className="grid min-w-0 gap-4 border-b pb-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="grid min-w-0 gap-2">
            <div className="flex min-w-0 flex-wrap items-center gap-2">
              <h1 className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
                {item.title}
              </h1>
              <Badge variant="outline">{getCategoryLabel(item.category)}</Badge>
              {isPublished ? (
                <StatusBadge tone="success">Published</StatusBadge>
              ) : (
                <StatusBadge>In progress</StatusBadge>
              )}
            </div>
            {guide?.summary && (
              <p className="max-w-3xl text-sm leading-relaxed text-muted-foreground">
                {guide.summary}
              </p>
            )}
          </div>

          <div className="flex shrink-0 flex-wrap items-center gap-1.5">
            <Button
              variant="outline"
              size="sm"
              disabled={!prevItem}
              onClick={() => prevItem && onSelectComponent(prevItem.id)}
              title={prevItem ? `Previous: ${prevItem.title}` : undefined}
            >
              <ArrowLeft /> Prev
            </Button>
            <Button
              variant="outline"
              size="sm"
              disabled={!nextItem}
              onClick={() => nextItem && onSelectComponent(nextItem.id)}
              title={nextItem ? `Next: ${nextItem.title}` : undefined}
            >
              Next <ArrowRight />
            </Button>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs">
          <code className="rounded-md border bg-muted/50 px-2 py-0.5 font-mono text-foreground">
            {item.id}
          </code>
          {meta?.upstream.map((pkg) => (
            <Badge key={pkg} variant="secondary" className="font-mono text-[11px]">
              {pkg}
            </Badge>
          ))}
          <Link
            to={`/system-map/${item.id}`}
            className="inline-flex items-center gap-1 rounded-md border px-2 py-0.5 font-medium text-muted-foreground hover:bg-control-hover hover:text-foreground"
          >
            <Network className="size-3.5" />
            System map
          </Link>
        </div>

        {meta && (
          <div className="flex min-w-0 items-center justify-between gap-2 rounded-lg border bg-muted/35 px-3 py-2">
            <code className="min-w-0 flex-1 overflow-x-auto font-mono text-xs whitespace-nowrap text-foreground">
              {meta.importSnippet.replace(/\s*\n\s*/g, " ")}
            </code>
            <CodeBlockCopyButton
              value={meta.importSnippet}
              title="Copy import statement"
              size="icon-xs"
            />
          </div>
        )}

        <nav aria-label="On this page" className="flex flex-wrap items-center gap-1.5 pt-1">
          {jumpLinks.map((section) => (
            <a
              key={section.id}
              href={`#${section.id}`}
              className="rounded-md px-2 py-1 text-xs font-medium text-muted-foreground hover:bg-control-hover hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring"
            >
              {section.label}
            </a>
          ))}
        </nav>
      </div>

      {anatomySpecimen && (
        <ComponentAnatomyInspector
          key={item.id}
          componentId={item.id}
          meta={meta}
          specimen={anatomySpecimen}
        />
      )}

      <div id="stage" className="grid min-w-0 scroll-mt-4 gap-2">
        <section
          aria-label="Iteration toolbar"
          className={toolbarVariants({
            size: "sm",
            className: "flex-wrap justify-between gap-2 rounded-lg bg-muted px-2 py-1.5",
          })}
        >
          <div className="flex flex-wrap items-center gap-2">
            <div className="flex flex-wrap items-center gap-1">
              <span className="text-muted-foreground mr-1 text-xs">Width</span>
              {(Object.keys(VIEWPORT_WIDTHS) as ViewportPreset[]).map((preset) => (
                <Button
                  key={preset}
                  size="sm"
                  aria-pressed={viewport === preset}
                  variant={viewport === preset ? "secondary" : "ghost"}
                  onClick={() => setViewport(preset)}
                >
                  {VIEWPORT_WIDTHS[preset].label}
                </Button>
              ))}
            </div>

            <Separator orientation="vertical" className="hidden h-4 sm:block" />

            <div className="flex flex-wrap items-center gap-1">
              <span className="text-muted-foreground mr-1 text-xs">Surface</span>
              {(Object.keys(PREVIEW_SURFACES) as SurfacePreset[]).map((preset) => (
                <Button
                  key={preset}
                  size="sm"
                  aria-pressed={surface === preset}
                  variant={surface === preset ? "secondary" : "ghost"}
                  onClick={() => setSurface(preset)}
                >
                  {PREVIEW_SURFACES[preset].label}
                </Button>
              ))}
            </div>

            <Separator orientation="vertical" className="hidden h-4 sm:block" />

            <div className="flex flex-wrap items-center gap-1">
              <span className="text-muted-foreground mr-1 text-xs">Padding</span>
              {(Object.keys(PADDING_CLASSES) as PaddingPreset[]).map((preset) => (
                <Button
                  key={preset}
                  size="sm"
                  aria-pressed={padding === preset}
                  variant={padding === preset ? "secondary" : "ghost"}
                  onClick={() => setPadding(preset)}
                >
                  {PADDING_CLASSES[preset].label}
                </Button>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <Button
              size="sm"
              variant="ghost"
              nativeButton={false}
              render={<a href="#combinations" aria-label="Combinations" />}
            >
              Combinations
            </Button>
            <Button
              size="sm"
              variant="outline"
              onClick={() => setDir((d) => (d === "ltr" ? "rtl" : "ltr"))}
            >
              {dir.toUpperCase()}
            </Button>
            <Button size="sm" variant="outline" onClick={() => setMountKey((k) => k + 1)}>
              Remount
            </Button>
          </div>
        </section>

        <section
          aria-label="Live component stage"
          className={`flex min-h-[460px] items-start justify-center overflow-x-auto rounded-xl p-1 transition-colors sm:p-3 ${PREVIEW_SURFACES[surface].className}`}
        >
          <div
            style={{ maxWidth: VIEWPORT_WIDTHS[viewport].maxWidth }}
            className="w-full transition-[max-width] duration-200"
          >
            <DirectionProvider direction={dir}>
              <div
                key={`${item.id}-${mountKey}`}
                dir={dir}
                className="ui-content-frame overflow-x-auto rounded-xl bg-background"
              >
                <ComponentExamples item={item} padding={padding} detail />
                <section
                  id="combinations"
                  aria-labelledby="combinations-title"
                  tabIndex={-1}
                  className={`scroll-mt-2 ${PADDING_CLASSES[padding].className}`}
                >
                  <h2 id="combinations-title" className="mb-5 text-sm font-medium">
                    Combinations
                  </h2>
                  <item.combinations />
                </section>
              </div>
            </DirectionProvider>
          </div>
        </section>
      </div>

      {guide && <UseCasesSection useCases={guide.useCases} />}

      {meta && <ApiPropsSection meta={meta} />}

      {meta && <TokensSpecSection componentId={item.id} meta={meta} />}

      {meta && <RelatedSection componentId={item.id} meta={meta} />}

      <nav
        aria-label="Component pagination"
        className="flex flex-wrap items-center justify-between gap-3 border-t pt-5 text-sm"
      >
        {prevItem ? (
          <Button variant="ghost" size="sm" onClick={() => onSelectComponent(prevItem.id)}>
            <ArrowLeft /> {prevItem.title}
          </Button>
        ) : (
          <span />
        )}
        {nextItem && (
          <Button variant="ghost" size="sm" onClick={() => onSelectComponent(nextItem.id)}>
            {nextItem.title} <ArrowRight />
          </Button>
        )}
      </nav>
    </div>
  )
}

export function ComponentExamples({
  item,
  padding = "compact",
  detail = false,
}: {
  item: ShowcaseItem
  padding?: PaddingPreset
  detail?: boolean
}) {
  return (
    <>
      {item.variants && item.variants.length > 0 ? (
        item.variants.map((variant) => (
          <div
            key={variant.label}
            className={`ui-content-divider last:border-b-0 ${PADDING_CLASSES[padding].className}`}
          >
            <div className="text-muted-foreground mb-4 text-xs font-medium">{variant.label}</div>
            {variant.render(detail)}
          </div>
        ))
      ) : (
        <div className={PADDING_CLASSES[padding].className}>{item.render?.()}</div>
      )}
    </>
  )
}

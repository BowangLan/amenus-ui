import { useMemo } from "react"
import { Link } from "react-router"
import { ArrowLeft, ArrowRight, Network } from "@amenus/ui/lib/icons"
import { Badge } from "@amenus/ui/components/badge"
import { Button } from "@amenus/ui/components/button"
import { CodeBlockCopyButton } from "@amenus/ui/components/code-block"
import { StatusBadge } from "@amenus/ui/components/status-badge"
import componentMetaMap from "virtual:component-meta"

import { CATALOG_ITEMS, getCategoryLabel } from "../../components/showcase/catalog-meta"
import type { ShowcaseItem } from "../../components/showcase/showcase-card"
import { ExamplesSection } from "./examples"
import type { ComponentGuide } from "./guides/types"
import { ComponentWorkbench, type Specimen } from "./workbench"

interface ComponentDetailPageProps {
  item: ShowcaseItem
  guide?: ComponentGuide
  onSelectComponent: (id: string) => void
}

export function ComponentDetailPage({ item, guide, onSelectComponent }: ComponentDetailPageProps) {
  const currentIndex = CATALOG_ITEMS.findIndex((entry) => entry.id === item.id)
  const prevItem = currentIndex > 0 ? CATALOG_ITEMS[currentIndex - 1] : undefined
  const nextItem =
    currentIndex >= 0 && currentIndex < CATALOG_ITEMS.length - 1
      ? CATALOG_ITEMS[currentIndex + 1]
      : undefined

  const meta = componentMetaMap[item.id]

  // Every preview the catalog has can be inspected: the anatomy study, the
  // documented examples, then the catalog's variants and combinations.
  const specimens = useMemo<Specimen[]>(
    () => [
      ...(guide?.anatomyPreview ? [{ label: "Anatomy", render: guide.anatomyPreview }] : []),
      ...(guide?.useCases ?? []).map((useCase) => ({
        label: useCase.title,
        render: useCase.preview,
      })),
      ...(item.variants?.map((variant) => ({
        label: variant.label,
        render: () => variant.render(true),
      })) ?? (item.render ? [{ label: item.title, render: item.render }] : [])),
      { label: "Combinations", render: () => <item.combinations /> },
    ],
    [item, guide],
  )

  return (
    <div className="mx-auto grid w-full max-w-screen-2xl min-w-0 grid-cols-1 gap-8 px-3 pt-4 pb-12 sm:px-6">
      <div className="grid min-w-0 gap-4 border-b pb-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="grid min-w-0 gap-2">
            <div className="flex min-w-0 flex-wrap items-center gap-2">
              <h1 className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
                {item.title}
              </h1>
              <Badge variant="outline">{getCategoryLabel(item.category)}</Badge>
              {item.status === "published" ? (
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
      </div>

      <ComponentWorkbench key={item.id} meta={meta} specimens={specimens} />

      {guide && <ExamplesSection examples={guide.useCases} />}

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

/** Every catalog example for an item, stacked. Impact renders this for affected components. */
export function ComponentExamples({ item }: { item: ShowcaseItem }) {
  return (
    <>
      {item.variants && item.variants.length > 0 ? (
        item.variants.map((variant) => (
          <div key={variant.label} className="ui-content-divider p-4 last:border-b-0">
            <div className="text-muted-foreground mb-4 text-xs font-medium">{variant.label}</div>
            {variant.render(false)}
          </div>
        ))
      ) : (
        <div className="p-4">{item.render?.()}</div>
      )}
    </>
  )
}

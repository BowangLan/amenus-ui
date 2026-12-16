import { useState } from "react"
import { Badge } from "@amenus/ui/components/badge"
import { Button } from "@amenus/ui/components/button"
import { DirectionProvider } from "@amenus/ui/components/direction"
import { Separator } from "@amenus/ui/components/separator"
import { StatusBadge } from "@amenus/ui/components/status-badge"
import { toolbarVariants } from "@amenus/ui/lib/foundation"

import { SystemPicker } from "./system-picker"
import { PREVIEW_SURFACES } from "./showcase-card"
import { ALL_ITEMS, getCategoryLabel, type ShowcaseItem } from "./index"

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
  dark: boolean
  onToggleTheme: () => void
  onBack: () => void
  onSelectComponent: (id: string) => void
}

export function ComponentDetailPage({
  item,
  dark,
  onToggleTheme,
  onBack,
  onSelectComponent,
}: ComponentDetailPageProps) {
  const [viewport, setViewport] = useState<ViewportPreset>("full")
  const [surface, setSurface] = useState<SurfacePreset>("plain")
  const [padding, setPadding] = useState<PaddingPreset>("comfortable")
  const [dir, setDir] = useState<"ltr" | "rtl">("ltr")
  const [mountKey, setMountKey] = useState(0)

  const currentIndex = ALL_ITEMS.findIndex((entry) => entry.id === item.id)
  const prevItem = currentIndex > 0 ? ALL_ITEMS[currentIndex - 1] : undefined
  const nextItem =
    currentIndex >= 0 && currentIndex < ALL_ITEMS.length - 1
      ? ALL_ITEMS[currentIndex + 1]
      : undefined

  const isPublished = item.status === "published"

  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="ui-content-divider sticky top-0 z-30 bg-background/85 backdrop-blur">
        <div
          className={toolbarVariants({
            size: "sm",
            className: "mx-auto w-full max-w-6xl flex-wrap justify-between gap-3 px-3 py-2 sm:px-4",
          })}
        >
          <div className="flex min-w-0 items-center gap-3">
            <Button
              variant="ghost"
              size="sm"
              nativeButton={false}
              render={
                <a
                  href="/"
                  aria-label="Back to blocks"
                  onClick={(e) => {
                    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return
                    e.preventDefault()
                    onBack()
                  }}
                />
              }
            >
              ← Blocks
            </Button>
            <Separator orientation="vertical" className="h-4" />
            <div className="flex min-w-0 items-baseline gap-2">
              <h1 className="truncate text-sm font-semibold tracking-[-0.1px]">{item.title}</h1>
              <code className="text-muted-foreground hidden text-xs sm:inline">{item.id}</code>
            </div>
            <Badge variant="outline" className="hidden md:inline-flex">
              {getCategoryLabel(item.category)}
            </Badge>
            {isPublished ? (
              <StatusBadge tone="success">Published</StatusBadge>
            ) : (
              <StatusBadge>In progress</StatusBadge>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <SystemPicker />
            <Button
              variant="outline"
              size="sm"
              disabled={!prevItem}
              onClick={() => prevItem && onSelectComponent(prevItem.id)}
              title={prevItem ? `Previous: ${prevItem.title}` : undefined}
            >
              ← Prev
            </Button>
            <Button
              variant="outline"
              size="sm"
              disabled={!nextItem}
              onClick={() => nextItem && onSelectComponent(nextItem.id)}
              title={nextItem ? `Next: ${nextItem.title}` : undefined}
            >
              Next →
            </Button>
            <Separator orientation="vertical" className="mx-1 h-4" />
            <Button variant="outline" size="sm" onClick={onToggleTheme}>
              {dark ? "Light" : "Dark"}
            </Button>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl space-y-2 px-2 py-2 sm:px-4">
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
              render={<a href="#combinations" />}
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
                  className={`scroll-mt-32 sm:scroll-mt-20 ${PADDING_CLASSES[padding].className}`}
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
      </main>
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

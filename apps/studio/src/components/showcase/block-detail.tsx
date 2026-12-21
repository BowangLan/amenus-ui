import { createElement, use, useEffect, useState, type ComponentType, type ReactNode } from "react"
import { Link } from "react-router"
import { Button } from "@amenus/ui/components/button"
import { DesignSystemScope } from "@amenus/ui/system"
import {
  CodeBlock,
  CodeBlockContent,
  CodeBlockCopyButton,
  CodeBlockLine,
} from "@amenus/ui/components/code-block"
import { cn } from "@amenus/ui/lib/utils"
import type { BlockVariantMeta } from "../../../index-catalog-meta"
import { blockGroups, blockPreviewStyle } from "./block-groups"
import type { BlockMetaItem } from "./block-meta"
import { getLoadedBlockVariant, preloadBlockDetailAssets } from "./block-loaders"
import { ensureProfileAssets, systems } from "./design-systems"

const profileIds = Object.keys(systems)

function useHighlightedLines(id: string, source: string) {
  const [highlighted, setHighlighted] = useState<{ id: string; lines: ReactNode[] } | null>(null)
  useEffect(() => {
    let ignore = false
    void import("@amenus/ui/lib/highlighter")
      .then(({ highlightCode }) => highlightCode(source, "tsx"))
      .then((lines) => {
        if (!ignore && lines) setHighlighted({ id, lines })
      })
      .catch(() => {
        /* Plain text stays available if the grammar cannot load. */
      })
    return () => {
      ignore = true
    }
  }, [id, source])
  return highlighted?.id === id ? highlighted.lines : null
}

type LoadedVariant = BlockVariantMeta & { Preview: ComponentType; source: string }

function VariantSource({ id, label, source }: { id: string; label: string; source: string }) {
  const [open, setOpen] = useState(false)
  const lines = useHighlightedLines(id, source)
  return (
    <CodeBlock aria-label={label + " source"} size="sm" className="relative rounded-none border-0">
      {open && (
        <CodeBlockCopyButton
          value={source}
          title="Copy source"
          size="icon-sm"
          className="absolute end-3 top-3 z-10"
        />
      )}
      <CodeBlockContent
        lineNumbers
        className={cn(open ? "max-h-[75svh] overscroll-contain" : "max-h-36 overflow-hidden")}
        tabIndex={open ? 0 : -1}
      >
        {(lines ?? source.split("\n")).map((line, i) => (
          <CodeBlockLine key={i}>{line}</CodeBlockLine>
        ))}
      </CodeBlockContent>
      {open ? (
        <div className="flex justify-center border-t p-2">
          <Button variant="ghost" size="sm" aria-expanded onClick={() => setOpen(false)}>
            Hide Code
          </Button>
        </div>
      ) : (
        <div className="absolute inset-x-0 bottom-0 flex h-24 items-end justify-center bg-linear-to-b from-transparent to-background pb-4">
          <Button variant="outline" aria-expanded={false} onClick={() => setOpen(true)}>
            View Code
          </Button>
        </div>
      )}
    </CodeBlock>
  )
}

/** One card per variant: its preview in every profile above its source. */
function VariantCard({
  block,
  variant,
  showTitle,
}: {
  block: BlockMetaItem
  variant: LoadedVariant
  showTitle: boolean
}) {
  const group = blockGroups.find((group) => group.blocks.includes(block.id))
  if (!group) throw new Error("Missing block group for " + block.id)
  const horizontal = group.layout === "horizontal"
  const label = showTitle ? block.title + ", " + variant.title : block.title
  const headingId = "block-variant-" + variant.id
  return (
    <section
      data-variant={variant.id}
      aria-labelledby={showTitle ? headingId : undefined}
      aria-label={showTitle ? undefined : label}
      className="ui-content-frame grid min-w-0 overflow-hidden rounded-2xl bg-background"
    >
      {showTitle && (
        <h2 id={headingId} className="border-b px-4 py-3 text-sm font-semibold">
          {variant.title}
        </h2>
      )}
      <div
        role="region"
        aria-label={label + " profile previews"}
        data-layout={group.layout}
        tabIndex={horizontal ? 0 : undefined}
        className={cn(
          "min-w-0 border-b",
          horizontal
            ? "flex snap-x snap-mandatory overflow-x-auto overscroll-x-contain focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring"
            : "grid",
        )}
      >
        {profileIds.map((id) => (
          <article
            key={id}
            aria-label={label + " in " + systems[id]}
            className={cn(
              "flex min-w-0 flex-col",
              horizontal ? "shrink-0 snap-start not-last:border-e" : "not-last:border-b",
            )}
            style={blockPreviewStyle(group, block.id)}
          >
            <h3 className="border-b px-4 py-2.5 text-sm font-medium text-muted-foreground">
              {systems[id]}
            </h3>
            {/* The scope also carries this profile into the popups the block opens. */}
            <DesignSystemScope
              system={id}
              className={cn(
                "flex flex-1 items-center justify-center bg-background p-6 text-foreground",
                horizontal ? "min-h-96 max-sm:px-2" : "min-h-48",
              )}
            >
              {createElement(variant.Preview)}
            </DesignSystemScope>
          </article>
        ))}
      </div>
      <VariantSource id={block.id + "/" + variant.id} label={label} source={variant.source} />
    </section>
  )
}

function BlockDetailContent({
  block,
  variants,
}: {
  block: BlockMetaItem
  variants: LoadedVariant[]
}) {
  // Each preview scopes its own profile, so every profile's CSS and fonts must be loaded.
  useEffect(() => {
    for (const id of profileIds) ensureProfileAssets(id)
  }, [])
  return (
    <div className="grid gap-6 p-4 lg:p-6">
      <header className="grid gap-3">
        <h1 className="text-2xl font-semibold tracking-tight">{block.title}</h1>
        <nav aria-label="Components used" className="flex flex-wrap items-center gap-1.5">
          <span className="me-1 text-sm text-muted-foreground">Components used</span>
          {block.components.map((item) => (
            <Link
              key={item.id}
              className="rounded-lg border px-2.5 py-1.5 text-xs font-medium hover:bg-control-hover focus-visible:outline-2 focus-visible:outline-ring"
              to={"/components/" + item.id}
            >
              {item.title}
            </Link>
          ))}
        </nav>
      </header>
      {variants.map((variant) => (
        <VariantCard
          key={variant.id}
          block={block}
          variant={variant}
          showTitle={variants.length > 1}
        />
      ))}
    </div>
  )
}

function loadedVariants(block: BlockMetaItem): LoadedVariant[] | undefined {
  const loaded: LoadedVariant[] = []
  for (const variant of block.variants) {
    const assets = getLoadedBlockVariant(block.id + "/" + variant.id)
    if (!assets) return undefined
    loaded.push({ ...variant, ...assets })
  }
  return loaded
}

function SuspendedBlockDetail({ block }: { block: BlockMetaItem }) {
  use(preloadBlockDetailAssets(block.id))
  const variants = loadedVariants(block)
  if (!variants) throw new Error("Missing block variants for " + block.id)
  return <BlockDetailContent block={block} variants={variants} />
}

export default function BlockDetail({ block }: { block: BlockMetaItem }) {
  const variants = loadedVariants(block)
  if (variants) return <BlockDetailContent block={block} variants={variants} />
  return <SuspendedBlockDetail block={block} />
}

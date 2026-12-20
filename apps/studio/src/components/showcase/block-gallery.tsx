import { useEffect, type RefObject } from "react"
import { Link } from "react-router"
import { CodeXml } from "@amenus/ui/lib/icons"
import { Button } from "@amenus/ui/components/button"
import { preloadBlockDetailAssets } from "./block-loaders"
import { blockGroups, type BlockGroup, type BlockGroupLayout } from "./block-groups"
import { blocks, type Block } from "./blocks"

// Every block belongs to a group in block-groups.ts; the architecture check enforces it.
function groupBlocks(list: Block[]) {
  const sections: (BlockGroup & { items: Block[] })[] = blockGroups.map((group) => ({
    ...group,
    items: group.blocks.flatMap((id) => list.filter((block) => block.id === id)),
  }))
  return sections.filter((section) => section.items.length)
}

const listClassName: Record<BlockGroupLayout, string> = {
  vertical: "grid gap-4",
  // Bleed to the page edge so the row scrolls under the gutter, and snap each block to it.
  horizontal:
    "-mx-4 flex snap-x snap-mandatory scroll-px-4 gap-4 overflow-x-auto overscroll-x-contain px-4 pb-2 lg:-mx-6 lg:scroll-px-6 lg:px-6",
}

const itemClassName: Record<BlockGroupLayout, string> = {
  vertical: "grid min-w-0 gap-1",
  horizontal:
    "grid w-96 max-w-[min(100%,85vw)] shrink-0 snap-start grid-rows-[1fr_auto] gap-1 max-sm:[&>div]:px-2",
}

export function BlockGallery({
  query,
  onClear,
  returnLink: returnLinkRef,
  onSelectBlock,
}: {
  query: string
  onClear: () => void
  returnLink: RefObject<string | null>
  onSelectBlock?: (href: string) => void
}) {
  // Return keyboard focus to the block that was opened.
  useEffect(() => {
    const href = returnLinkRef.current
    if (!href) return
    returnLinkRef.current = null
    const link = document.querySelector<HTMLAnchorElement>(
      `[data-slot="block-gallery"] a[href="${href}"]`,
    )
    link?.focus({ preventScroll: true })
    link?.scrollIntoView({ block: "nearest" })
  }, [returnLinkRef])

  const term = query.trim().toLowerCase()
  const sections = groupBlocks(
    blocks.filter((block) =>
      [
        block.title,
        block.id,
        ...block.variants.map((variant) => variant.title),
        ...block.components.flatMap((item) => [item.title, item.id]),
      ].some((text) => text.toLowerCase().includes(term)),
    ),
  )
  if (!sections.length) {
    return (
      <div className="grid justify-items-center gap-3 py-10 text-muted-foreground">
        {blocks.length ? "No matching blocks" : "No blocks yet"}
        {term && (
          <Button variant="outline" onClick={onClear}>
            Clear search
          </Button>
        )}
      </div>
    )
  }
  return (
    <div data-slot="block-gallery" className="grid gap-10 p-4 lg:p-6">
      {sections.map((section) => (
        <section
          key={section.id}
          aria-labelledby={"block-group-" + section.id}
          className="grid gap-4"
        >
          <h2 id={"block-group-" + section.id} className="text-lg font-semibold">
            {section.title}
          </h2>
          <div data-layout={section.layout} className={listClassName[section.layout]}>
            {section.items.map((block) => (
              <article
                key={block.id}
                aria-label={block.title}
                className={itemClassName[section.layout]}
                style={
                  section.layout === "horizontal"
                    ? { width: section.blockWidths?.[block.id] ?? section.width }
                    : undefined
                }
              >
                <div className="ui-content-frame flex min-h-48 items-center justify-center rounded-2xl bg-background p-6">
                  <block.Preview />
                </div>
                <Link
                  to={"/blocks/" + block.id}
                  onClick={() => onSelectBlock?.("/blocks/" + block.id)}
                  onPointerEnter={() => void preloadBlockDetailAssets(block.id)}
                  onFocus={() => void preloadBlockDetailAssets(block.id)}
                  aria-label={"View source for " + block.title}
                  className="group/source flex min-h-8 items-center justify-between gap-2 rounded-lg px-2 py-1.5 text-xs font-medium text-foreground/75 hover:bg-control-hover hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring pointer-coarse:min-h-11"
                >
                  {block.title}
                  <span className="flex items-center gap-1.5 text-muted-foreground group-hover/source:text-foreground">
                    <CodeXml className="size-3.5" />
                    Source
                  </span>
                </Link>
              </article>
            ))}
          </div>
        </section>
      ))}
    </div>
  )
}

export default BlockGallery

import { useEffect, useLayoutEffect, useRef, type RefObject } from "react"
import { Link } from "react-router"
import { CodeXml } from "@amenus/ui/lib/icons"
import { Button } from "@amenus/ui/components/button"
import { consumePreHydrationScroll } from "../../lib/pre-hydration-scroll"
import { preloadBlockDetailAssets } from "./block-loaders"
import { blocks } from "./blocks"

const useIsomorphicLayoutEffect = typeof window !== "undefined" ? useLayoutEffect : useEffect

export function BlockGallery({
  query,
  onClear,
  returnLink,
  onSelectBlock,
}: {
  query: string
  onClear: () => void
  returnLink: RefObject<string | null>
  onSelectBlock?: (href: string) => void
}) {
  const grid = useRef<HTMLDivElement>(null)
  // Size the row spans from live content, including expanded controls and profile changes.
  useIsomorphicLayoutEffect(() => {
    const gallery = grid.current!
    const scroller = gallery.parentElement
    // Prevent mount-time scrollIntoView() inside below-the-fold blocks (e.g. inline Command)
    // from jumping the gallery away from the top when SSR already placed cards at full height.
    let userInteracted = false
    const markInteracted = () => {
      userInteracted = true
    }
    const wasPreScrolled = consumePreHydrationScroll()
    // The outgoing gallery may still be laying out while route work is queued.
    // Only the gallery that mounted with a return target may consume it.
    const returningHref = returnLink.current
    const guardTop = !returningHref && scroller && !wasPreScrolled && query === ""
    const resetTop = () => {
      if (guardTop && !userInteracted && scroller.scrollTop !== 0) {
        scroller.scrollTop = 0
      }
    }
    let raf1 = 0
    let raf2 = 0
    if (guardTop) {
      scroller.addEventListener("wheel", markInteracted, { passive: true, once: true })
      scroller.addEventListener("touchstart", markInteracted, { passive: true, once: true })
      scroller.addEventListener("pointerdown", markInteracted, { passive: true, once: true })
      window.addEventListener("keydown", markInteracted, { passive: true, once: true })
      resetTop()
      raf1 = requestAnimationFrame(() => {
        resetTop()
        raf2 = requestAnimationFrame(resetTop)
      })
    }
    const observer = new ResizeObserver((entries) => {
      const heights = entries.map(
        (entry) =>
          [entry.target as HTMLElement, Math.ceil(entry.borderBoxSize[0]!.blockSize)] as const,
      )
      gallery.style.gridAutoRows = "1px"
      for (const [card, height] of heights) {
        card.style.gridRowEnd = "span " + height
      }
      document.getElementById("studio-masonry-runtime")?.remove()
      document.getElementById("studio-masonry-css")?.remove()
      // Restore keyboard focus and reading position after masonry has laid out.
      if (returningHref && returnLink.current === returningHref) {
        const link = gallery.querySelector<HTMLAnchorElement>(`a[href="${returningHref}"]`)
        link?.focus({ preventScroll: true })
        if (link && document.activeElement === link) {
          returnLink.current = null
          link.scrollIntoView({ block: "nearest" })
        }
      } else {
        resetTop()
      }
    })
    for (const card of gallery.children) observer.observe(card)
    return () => {
      observer.disconnect()
      cancelAnimationFrame(raf1)
      cancelAnimationFrame(raf2)
      scroller?.removeEventListener("wheel", markInteracted)
      scroller?.removeEventListener("touchstart", markInteracted)
      scroller?.removeEventListener("pointerdown", markInteracted)
      window.removeEventListener("keydown", markInteracted)
    }
  }, [query, returnLink])
  const term = query.trim().toLowerCase()
  const matches = blocks.filter((block) =>
    [block.title, block.id, ...block.components.flatMap((item) => [item.title, item.id])].some(
      (text) => text.toLowerCase().includes(term),
    ),
  )
  return (
    <>
      <div
        ref={grid}
        data-slot="block-gallery"
        className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,18rem),1fr))] items-start gap-x-5 p-4 lg:p-6"
      >
        {matches.map((block) => (
          <article key={block.id} className="min-w-0 pb-4" aria-label={block.title}>
            <block.Preview />
            <Link
              to={"/blocks/" + block.id}
              onClick={() => onSelectBlock?.("/blocks/" + block.id)}
              onPointerEnter={() => {
                void import("./block-detail")
                void preloadBlockDetailAssets(block.id)
              }}
              onFocus={() => {
                void import("./block-detail")
                void preloadBlockDetailAssets(block.id)
              }}
              className="group/source mt-1 flex min-h-8 items-center justify-between gap-2 rounded-lg px-2 py-1.5 text-xs font-medium text-foreground/75 hover:bg-control-hover hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring pointer-coarse:min-h-11"
              aria-label={"View source for " + block.title}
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
      {!matches.length && (
        <div className="grid justify-items-center gap-3 py-10">
          No matching blocks
          <Button variant="outline" onClick={onClear}>
            Clear search
          </Button>
        </div>
      )}
    </>
  )
}

export default BlockGallery

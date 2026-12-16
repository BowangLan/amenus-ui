import {
  useEffect,
  useLayoutEffect,
  useRef,
  type MouseEventHandler,
  useState,
  type ReactNode,
  type RefObject,
} from "react"
import { CodeXml, FileCode2, WrapText } from "@amenus/ui/lib/icons"
import {
  CodeBlock,
  CodeBlockHeader,
  CodeBlockTitle,
  CodeBlockActions,
  CodeBlockCopyButton,
  CodeBlockContent,
  CodeBlockLine,
} from "@amenus/ui/components/code-block"
import { Toggle } from "@amenus/ui/components/toggle"
import { Button } from "@amenus/ui/components/button"
import { blocks, type Block } from "./blocks"

type LinkProps = { onLink: MouseEventHandler<HTMLAnchorElement> }

export function BlockGallery({
  query,
  onClear,
  returnLink,
  onLink,
}: LinkProps & { query: string; onClear: () => void; returnLink: RefObject<string | null> }) {
  const grid = useRef<HTMLDivElement>(null)
  // Size the row spans from live content, including expanded controls and profile changes.
  useLayoutEffect(() => {
    const gallery = grid.current!
    const observer = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const card = entry.target as HTMLElement
        card.style.gridRowEnd = "span " + Math.ceil(entry.borderBoxSize[0]!.blockSize)
      }
      // Restore keyboard focus and reading position after masonry has laid out.
      if (returnLink.current) {
        const link = gallery.querySelector<HTMLAnchorElement>(`a[href="${returnLink.current}"]`)
        returnLink.current = null
        link?.focus({ preventScroll: true })
        link?.scrollIntoView({ block: "nearest" })
      }
    })
    for (const card of gallery.children) observer.observe(card)
    return () => observer.disconnect()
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
        className="grid auto-rows-[1px] grid-cols-[repeat(auto-fill,minmax(min(100%,18rem),1fr))] items-start gap-x-5 p-4 lg:p-6"
      >
        {matches.map((block) => (
          <article key={block.id} className="min-w-0 pb-4" aria-label={block.title}>
            <block.Preview />
            <a
              onClick={onLink}
              href={"/blocks/" + block.id}
              className="group/source mt-1 flex min-h-8 items-center justify-between gap-2 rounded-lg px-2 py-1.5 text-xs font-medium text-foreground/75 hover:bg-control-hover hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring pointer-coarse:min-h-11"
              aria-label={"View source for " + block.title}
            >
              {block.title}
              <span className="flex items-center gap-1.5 text-muted-foreground group-hover/source:text-foreground">
                <CodeXml className="size-3.5" />
                Source
              </span>
            </a>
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

export function BlockDetail({ block, onLink }: LinkProps & { block: Block }) {
  const [wrap, setWrap] = useState(false)
  const [lines, setLines] = useState<ReactNode[] | null>(null)
  useEffect(() => {
    let ignore = false
    import("@amenus/ui/lib/highlighter")
      .then(({ highlightCode }) => highlightCode(block.source, "tsx"))
      .then((result) => {
        if (!ignore) setLines(result)
      })
      .catch(() => {
        /* Plain text stays available if the grammar cannot load. */
      })
    return () => {
      ignore = true
    }
  }, [block])
  return (
    <div className="mx-auto grid max-w-7xl grid-cols-1 items-start gap-6 p-4 lg:p-6 @min-[52rem]:grid-cols-[minmax(18rem,22rem)_minmax(0,1fr)]">
      <div className="grid min-w-0 grid-cols-1 gap-6">
        <block.Preview />
        <nav aria-label="Components used">
          <h2 className="mb-3 text-sm font-semibold">
            Components used{" "}
            <span className="ms-1 font-normal text-muted-foreground tabular-nums">
              {block.components.length}
            </span>
          </h2>
          <div className="flex flex-wrap gap-1.5">
            {block.components.map((item) => (
              <a
                key={item.id}
                className="rounded-lg border px-2.5 py-1.5 text-xs font-medium hover:bg-control-hover focus-visible:outline-2 focus-visible:outline-ring"
                onClick={onLink}
                href={"/components/" + item.id}
              >
                {item.title}
              </a>
            ))}
          </div>
        </nav>
      </div>
      <CodeBlock aria-label="Block source" size="sm" className="rounded-xl">
        <CodeBlockHeader className="border-b bg-muted/50 pb-2.5">
          <CodeBlockTitle>
            <FileCode2 className="text-muted-foreground" />
            {block.id}.tsx
          </CodeBlockTitle>
          <CodeBlockActions>
            <Toggle
              pressed={wrap}
              onPressedChange={setWrap}
              iconOnly
              size="sm"
              aria-label="Wrap lines"
              title="Wrap lines"
            >
              <WrapText />
            </Toggle>
            <CodeBlockCopyButton value={block.source} title="Copy source" size="icon-sm" />
          </CodeBlockActions>
        </CodeBlockHeader>
        <CodeBlockContent lineNumbers wrap={wrap} className="max-h-[75svh] overscroll-contain">
          {(lines ?? block.source.split("\n")).map((line, i) => (
            <CodeBlockLine key={i}>{line}</CodeBlockLine>
          ))}
        </CodeBlockContent>
      </CodeBlock>
    </div>
  )
}

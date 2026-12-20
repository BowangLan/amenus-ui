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
import type { BlockMetaItem } from "./block-meta"
import {
  getLoadedBlockPreview,
  getLoadedBlockSource,
  loadBlockPreview,
  loadBlockSource,
} from "./block-loaders"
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

function BlockDetailContent({
  block,
  Preview,
  source,
}: {
  block: BlockMetaItem
  Preview: ComponentType
  source: string
}) {
  const [open, setOpen] = useState(false)
  const lines = useHighlightedLines(block.id, source)
  // Each preview scopes its own profile, so every profile's CSS and fonts must be loaded.
  useEffect(() => {
    for (const id of profileIds) ensureProfileAssets(id)
  }, [])
  return (
    <div className="grid gap-4 p-4 lg:p-6">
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
      <div
        role="region"
        aria-label="Profile previews"
        tabIndex={0}
        className="flex min-w-0 snap-x snap-mandatory gap-4 overflow-x-auto overscroll-x-contain pb-2 focus-visible:outline-2 focus-visible:outline-ring"
      >
        {profileIds.map((id) => (
          <article
            key={id}
            aria-label={block.title + " in " + systems[id]}
            className="ui-content-frame flex w-[min(100%,28rem)] shrink-0 snap-start flex-col overflow-hidden rounded-2xl bg-background"
          >
            <h2 className="border-b px-4 py-2.5 text-sm font-medium text-muted-foreground">
              {systems[id]}
            </h2>
            {/* The scope also carries this profile into the popups the block opens. */}
            <DesignSystemScope
              system={id}
              className="flex min-h-96 flex-1 items-center justify-center bg-background p-6 text-foreground"
            >
              {createElement(Preview)}
            </DesignSystemScope>
          </article>
        ))}
      </div>
      <div className="ui-content-frame min-w-0 overflow-hidden rounded-2xl bg-background">
        <CodeBlock aria-label="Block source" size="sm" className="relative rounded-none border-0">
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
      </div>
    </div>
  )
}

function SuspendedBlockDetail({ block }: { block: BlockMetaItem }) {
  const Preview = use(loadBlockPreview(block.id))
  const source = use(loadBlockSource(block.id))
  return <BlockDetailContent block={block} Preview={Preview} source={source} />
}

export default function BlockDetail({ block }: { block: BlockMetaItem }) {
  const syncPreview = getLoadedBlockPreview(block.id)
  const syncSource = getLoadedBlockSource(block.id)
  if (syncPreview && syncSource !== undefined) {
    return <BlockDetailContent block={block} Preview={syncPreview} source={syncSource} />
  }
  return <SuspendedBlockDetail block={block} />
}

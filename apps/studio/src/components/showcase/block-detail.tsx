import {
  createElement,
  useEffect,
  useState,
  type ComponentType,
  type MouseEventHandler,
  type ReactNode,
} from "react"
import { FileCode2, WrapText } from "@amenus/ui/lib/icons"
import {
  CodeBlock,
  CodeBlockActions,
  CodeBlockContent,
  CodeBlockCopyButton,
  CodeBlockHeader,
  CodeBlockLine,
  CodeBlockTitle,
} from "@amenus/ui/components/code-block"
import { Toggle } from "@amenus/ui/components/toggle"
import type { BlockMetaItem } from "./block-meta"
import {
  getLoadedBlockPreview,
  getLoadedBlockSource,
  loadBlockPreview,
  loadBlockSource,
} from "./block-loaders"

export default function BlockDetail({
  block,
  onLink,
}: {
  block: BlockMetaItem
  onLink: MouseEventHandler<HTMLAnchorElement>
}) {
  const [wrap, setWrap] = useState(false)
  const syncPreview = getLoadedBlockPreview(block.id)
  const syncSource = getLoadedBlockSource(block.id)

  const [loadedPreview, setLoadedPreview] = useState<{
    id: string
    Preview: ComponentType
  } | null>(() => (syncPreview ? { id: block.id, Preview: syncPreview } : null))

  const [loadedSource, setLoadedSource] = useState<{
    id: string
    code: string
    lines: ReactNode[] | null
  } | null>(() =>
    syncSource !== undefined ? { id: block.id, code: syncSource, lines: null } : null,
  )

  useEffect(() => {
    if (syncPreview) return
    let ignore = false
    void loadBlockPreview(block.id)
      .then((Preview) => {
        if (!ignore) setLoadedPreview({ id: block.id, Preview })
      })
      .catch(() => {
        /* Preview load failed; keep source and component links usable. */
      })
    return () => {
      ignore = true
    }
  }, [block.id, syncPreview])

  useEffect(() => {
    let ignore = false
    loadBlockSource(block.id)
      .then((code) => {
        if (ignore) return
        setLoadedSource((prev) =>
          prev?.id === block.id && prev.code === code ? prev : { id: block.id, code, lines: null },
        )
        return import("@amenus/ui/lib/highlighter")
          .then(({ highlightCode }) => highlightCode(code, "tsx"))
          .then((result) => {
            if (!ignore) setLoadedSource({ id: block.id, code, lines: result })
          })
          .catch(() => {
            /* Plain text stays available if the grammar cannot load. */
          })
      })
      .catch(() => {
        /* Source load failed; keep preview and component links usable. */
      })
    return () => {
      ignore = true
    }
  }, [block.id])

  const Preview = syncPreview ?? (loadedPreview?.id === block.id ? loadedPreview.Preview : null)
  const source = loadedSource?.id === block.id ? loadedSource.code : (syncSource ?? null)
  const lines = loadedSource?.id === block.id ? loadedSource.lines : null

  return (
    <div className="mx-auto grid max-w-7xl grid-cols-1 items-start gap-6 p-4 lg:p-6 @min-[52rem]:grid-cols-[minmax(18rem,22rem)_minmax(0,1fr)]">
      <div className="grid min-w-0 grid-cols-1 gap-6">
        {Preview ? (
          createElement(Preview)
        ) : (
          <div className="min-h-64 rounded-xl border bg-card/50 p-4 text-sm text-muted-foreground">
            Loading preview…
          </div>
        )}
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
            <CodeBlockCopyButton value={source ?? ""} title="Copy source" size="icon-sm" />
          </CodeBlockActions>
        </CodeBlockHeader>
        <CodeBlockContent lineNumbers wrap={wrap} className="max-h-[75svh] overscroll-contain">
          {source !== null ? (
            (lines ?? source.split("\n")).map((line, i) => (
              <CodeBlockLine key={i}>{line}</CodeBlockLine>
            ))
          ) : (
            <span className="block px-3 py-2 text-muted-foreground">Loading source…</span>
          )}
        </CodeBlockContent>
      </CodeBlock>
    </div>
  )
}

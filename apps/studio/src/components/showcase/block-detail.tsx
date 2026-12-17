import { createElement, use, useEffect, useState, type ComponentType, type ReactNode } from "react"
import { Link } from "react-router"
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

function BlockDetailContent({
  block,
  Preview,
  source,
}: {
  block: BlockMetaItem
  Preview: ComponentType
  source: string
}) {
  const [wrap, setWrap] = useState(false)
  const [highlighted, setHighlighted] = useState<{ id: string; lines: ReactNode[] } | null>(null)

  useEffect(() => {
    let ignore = false
    void import("@amenus/ui/lib/highlighter")
      .then(({ highlightCode }) => highlightCode(source, "tsx"))
      .then((lines) => {
        if (!ignore && lines) setHighlighted({ id: block.id, lines })
      })
      .catch(() => {
        /* Plain text stays available if the grammar cannot load. */
      })
    return () => {
      ignore = true
    }
  }, [block.id, source])

  const lines = highlighted?.id === block.id ? highlighted.lines : null

  return (
    <div className="mx-auto grid max-w-7xl grid-cols-1 items-start gap-6 p-4 lg:p-6 @min-[52rem]:grid-cols-[minmax(18rem,22rem)_minmax(0,1fr)]">
      <div className="grid min-w-0 grid-cols-1 gap-6">
        {createElement(Preview)}
        <nav aria-label="Components used">
          <h2 className="mb-3 text-sm font-semibold">
            Components used{" "}
            <span className="ms-1 font-normal text-muted-foreground tabular-nums">
              {block.components.length}
            </span>
          </h2>
          <div className="flex flex-wrap gap-1.5">
            {block.components.map((item) => (
              <Link
                key={item.id}
                className="rounded-lg border px-2.5 py-1.5 text-xs font-medium hover:bg-control-hover focus-visible:outline-2 focus-visible:outline-ring"
                to={"/components/" + item.id}
              >
                {item.title}
              </Link>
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
            <CodeBlockCopyButton value={source} title="Copy source" size="icon-sm" />
          </CodeBlockActions>
        </CodeBlockHeader>
        <CodeBlockContent lineNumbers wrap={wrap} className="max-h-[75svh] overscroll-contain">
          {(lines ?? source.split("\n")).map((line, i) => (
            <CodeBlockLine key={i}>{line}</CodeBlockLine>
          ))}
        </CodeBlockContent>
      </CodeBlock>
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

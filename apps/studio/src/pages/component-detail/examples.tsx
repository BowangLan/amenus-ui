import { useEffect, useState, type ReactNode } from "react"
import { FileCode2 } from "@amenus/ui/lib/icons"
import {
  CodeBlock,
  CodeBlockActions,
  CodeBlockContent,
  CodeBlockCopyButton,
  CodeBlockHeader,
  CodeBlockLine,
  CodeBlockTitle,
} from "@amenus/ui/components/code-block"
import type { ComponentUseCase } from "./guides/types"

function HighlightedCodeBlock({
  title,
  code,
  language = "tsx",
  lineNumbers = false,
  className,
}: {
  title: string
  code: string
  language?: "tsx" | "ts" | "css"
  lineNumbers?: boolean
  className?: string
}) {
  const [highlighted, setHighlighted] = useState<{
    code: string
    lines: ReactNode[] | null
  } | null>(null)

  useEffect(() => {
    let ignore = false
    import("@amenus/ui/lib/highlighter")
      .then(({ highlightCode }) => highlightCode(code, language))
      .then((result) => {
        if (!ignore) setHighlighted({ code, lines: result })
      })
      .catch(() => {
        /* Plain text fallback stays visible if syntax highlighting cannot load. */
      })
    return () => {
      ignore = true
    }
  }, [code, language])

  const lines = highlighted?.code === code ? highlighted.lines : null

  return (
    <CodeBlock size="sm" className={className}>
      <CodeBlockHeader className="border-b bg-muted/40 pb-2">
        <CodeBlockTitle>
          <FileCode2 className="text-muted-foreground" />
          {title}
        </CodeBlockTitle>
        <CodeBlockActions>
          <CodeBlockCopyButton value={code} title={`Copy ${title}`} size="icon-sm" />
        </CodeBlockActions>
      </CodeBlockHeader>
      <CodeBlockContent lineNumbers={lineNumbers} className="max-h-[28rem] overscroll-contain">
        {(lines ?? code.split("\n")).map((line, index) => (
          <CodeBlockLine key={index}>{line}</CodeBlockLine>
        ))}
      </CodeBlockContent>
    </CodeBlock>
  )
}

/** Every documented example, with its live preview beside the code that produces it. */
export function ExamplesSection({ examples }: { examples: ComponentUseCase[] }) {
  if (!examples.length) return null
  return (
    <section
      id="examples"
      aria-labelledby="examples-heading"
      className="grid min-w-0 scroll-mt-4 gap-4"
    >
      <h2 id="examples-heading" className="text-lg font-semibold tracking-tight">
        Examples
      </h2>
      <div className="grid min-w-0 gap-8">
        {examples.map((example) => (
          <article key={example.title} className="grid min-w-0 gap-3">
            <div className="grid gap-1">
              <h3 className="text-sm font-medium text-foreground">{example.title}</h3>
              <p className="text-sm text-muted-foreground">{example.description}</p>
            </div>
            <div className="grid min-w-0 overflow-hidden rounded-xl border bg-card lg:grid-cols-2">
              <div className="flex min-h-40 min-w-0 items-center justify-center overflow-x-auto border-b bg-background p-5 sm:p-8 lg:border-e lg:border-b-0">
                {example.preview()}
              </div>
              <HighlightedCodeBlock
                title={example.title}
                code={example.code}
                className="min-w-0 rounded-none border-0"
              />
            </div>
          </article>
        ))}
      </div>
    </section>
  )
}

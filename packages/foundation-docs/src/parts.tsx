import type { ReactNode } from "react"
import {
  CodeBlock,
  CodeBlockActions,
  CodeBlockContent,
  CodeBlockCopyButton,
  CodeBlockHeader,
  CodeBlockTitle,
} from "@amenus/ui/components/code-block"
import { Info, TriangleAlert } from "@amenus/ui/lib/icons"
import { cn } from "@amenus/ui/lib/utils"

export function Section({
  id,
  title,
  description,
  children,
}: {
  id: string
  title: string
  description?: ReactNode
  children: ReactNode
}) {
  return (
    <section
      id={id}
      aria-labelledby={`${id}-heading`}
      className="grid min-w-0 scroll-mt-6 grid-cols-1 gap-(--ui-space-section)"
    >
      <div className="grid gap-(--ui-space-detail)">
        <h2 id={`${id}-heading`} className="text-xl font-semibold tracking-tight text-foreground">
          {title}
        </h2>
        {description && (
          <p className="text-sm leading-relaxed text-muted-foreground">{description}</p>
        )}
      </div>
      <div className="grid min-w-0 grid-cols-1 gap-(--ui-space-group)">{children}</div>
    </section>
  )
}

export function Subsection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="grid min-w-0 grid-cols-1 gap-(--ui-space-inline) pt-(--ui-space-detail)">
      <h3 className="text-sm font-semibold tracking-tight text-foreground">{title}</h3>
      {children}
    </div>
  )
}

export function InlineCode({ children }: { children: ReactNode }) {
  return (
    <code className="rounded-sm border border-border/70 bg-muted/70 px-1.5 py-0.5 font-mono text-[0.8125rem] text-foreground">
      {children}
    </code>
  )
}

export function CodeSnippet({
  title,
  code,
  lineNumbers = false,
}: {
  title: string
  code: string
  lineNumbers?: boolean
}) {
  return (
    <CodeBlock size="sm">
      <CodeBlockHeader>
        <CodeBlockTitle>{title}</CodeBlockTitle>
        <CodeBlockActions>
          <CodeBlockCopyButton value={code} />
        </CodeBlockActions>
      </CodeBlockHeader>
      <CodeBlockContent lineNumbers={lineNumbers}>{code}</CodeBlockContent>
    </CodeBlock>
  )
}

export function Example({
  title,
  caption,
  code,
  defaultOpen = false,
  align = "center",
  toolbar,
  children,
}: {
  title: string
  caption?: ReactNode
  code?: string
  defaultOpen?: boolean
  align?: "center" | "stretch"
  toolbar?: ReactNode
  children: ReactNode
}) {
  return (
    <figure className="min-w-0 overflow-hidden rounded-xl border bg-card text-card-foreground">
      {(toolbar || caption) && (
        <div className="flex flex-wrap items-center justify-between gap-(--ui-space-inline) border-b bg-muted/35 px-(--ui-space-section) py-(--ui-space-inline)">
          <div className="grid gap-0.5">
            <figcaption className="text-xs font-medium text-foreground">{title}</figcaption>
            {caption && <p className="text-xs text-muted-foreground">{caption}</p>}
          </div>
          {toolbar && (
            <div className="flex flex-wrap items-center gap-(--ui-space-tight)">{toolbar}</div>
          )}
        </div>
      )}
      <div
        className={cn(
          "grid min-w-0 grid-cols-1 gap-(--ui-space-group) p-(--ui-space-section) @md:p-(--ui-space-display)",
          align === "center" ? "place-items-center" : "items-stretch",
        )}
      >
        {children}
      </div>
      {code && (
        <details open={defaultOpen} className="border-t">
          <summary className="cursor-(--ui-cursor) bg-muted/35 px-(--ui-space-section) py-(--ui-space-inline) text-xs font-medium text-muted-foreground select-none hover:bg-muted/70 hover:text-foreground focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring">
            Source · {title}
          </summary>
          <CodeBlock size="sm" className="rounded-none border-0">
            <CodeBlockHeader>
              <CodeBlockTitle>{title}</CodeBlockTitle>
              <CodeBlockActions>
                <CodeBlockCopyButton value={code} />
              </CodeBlockActions>
            </CodeBlockHeader>
            <CodeBlockContent>{code}</CodeBlockContent>
          </CodeBlock>
        </details>
      )}
    </figure>
  )
}

export function Callout({
  tone = "note",
  title,
  children,
}: {
  tone?: "note" | "tip" | "caution"
  title: string
  children: ReactNode
}) {
  const Icon = tone === "caution" ? TriangleAlert : Info
  return (
    <aside
      className={cn(
        "grid grid-cols-[auto_1fr] items-start gap-x-(--ui-space-row) gap-y-(--ui-space-detail) rounded-lg border px-(--ui-space-section) py-(--ui-space-group) text-sm",
        tone === "caution"
          ? "border-destructive/30 bg-destructive/5 text-foreground"
          : "border-border bg-muted/40 text-foreground",
      )}
    >
      <Icon
        className={cn(
          "mt-0.5 size-4 shrink-0",
          tone === "caution" ? "text-destructive" : "text-muted-foreground",
        )}
      />
      <div className="grid min-w-0 gap-(--ui-space-detail)">
        <p className="font-medium text-foreground">{title}</p>
        <div className="grid gap-(--ui-space-inline) text-muted-foreground">{children}</div>
      </div>
    </aside>
  )
}

export function StepList({ children }: { children: ReactNode }) {
  return <ol className="grid min-w-0 grid-cols-1 gap-(--ui-space-display)">{children}</ol>
}

export function Step({
  number,
  title,
  children,
}: {
  number: number
  title: string
  children: ReactNode
}) {
  return (
    <li className="grid min-w-0 grid-cols-[1.75rem_minmax(0,1fr)] items-start gap-x-(--ui-space-group)">
      <span
        aria-hidden="true"
        className="grid size-7 shrink-0 place-items-center rounded-full border border-border bg-muted font-mono text-xs font-semibold text-foreground"
      >
        {number}
      </span>
      <div className="grid min-w-0 grid-cols-1 gap-(--ui-space-inline) pt-0.5">
        <h3 className="text-base font-semibold tracking-tight text-foreground">{title}</h3>
        {children}
      </div>
    </li>
  )
}

export function ReferenceTable({
  headers,
  rows,
}: {
  headers: readonly [string, string] | readonly [string, string, string]
  rows: readonly (readonly ReactNode[])[]
}) {
  return (
    <div className="min-w-0 overflow-x-auto rounded-lg border">
      <table className="w-full border-collapse text-left text-sm">
        <thead>
          <tr className="border-b bg-muted/50 text-xs font-medium text-muted-foreground">
            {headers.map((header) => (
              <th key={header} className="px-(--ui-space-group) py-(--ui-space-inline) font-medium">
                {header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y">
          {rows.map((cells, rowIndex) => (
            <tr key={rowIndex} className="align-top">
              {cells.map((cell, cellIndex) => (
                <td
                  key={cellIndex}
                  className={cn(
                    "px-(--ui-space-group) py-(--ui-space-row)",
                    cellIndex === 0
                      ? "font-medium whitespace-nowrap text-foreground"
                      : "text-muted-foreground",
                  )}
                >
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export function SectionJumpBar({
  sections,
}: {
  sections: readonly { readonly id: string; readonly title: string }[]
}) {
  if (!sections.length) return null
  return (
    <nav
      aria-label="On this page"
      className="flex flex-wrap items-center gap-(--ui-space-tight) border-y py-(--ui-space-row)"
    >
      <span className="me-1 text-xs font-medium text-muted-foreground">On this page</span>
      {sections.map((section) => (
        <a
          key={section.id}
          href={`#${section.id}`}
          className="rounded-md bg-muted/60 px-2 py-0.5 text-xs text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
        >
          {section.title}
        </a>
      ))}
    </nav>
  )
}

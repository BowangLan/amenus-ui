import type { ComponentType } from "react"
import { foundationGroups, type FoundationPageMeta } from "./meta"
import { SectionJumpBar } from "./parts"

export function FoundationArticle({
  page,
  Content,
}: {
  page: FoundationPageMeta & { Content?: ComponentType }
  Content?: ComponentType
}) {
  const group = foundationGroups.find((entry) => entry.id === page.group)
  const Body = Content ?? page.Content
  return (
    <article className="@container mx-auto grid max-w-3xl grid-cols-1 gap-10 px-5 py-8 text-sm leading-6 [overflow-wrap:anywhere] sm:px-8 sm:py-12">
      <header className="grid gap-(--ui-space-group)">
        {group && (
          <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
            {group.label}
          </p>
        )}
        <h1 className="text-3xl font-semibold tracking-tight text-foreground">{page.title}</h1>
        <p className="text-base leading-relaxed text-muted-foreground">{page.summary}</p>
        <SectionJumpBar sections={page.sections} />
      </header>
      {Body ? <Body /> : null}
    </article>
  )
}

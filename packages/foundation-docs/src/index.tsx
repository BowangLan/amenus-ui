import {
  foundationGroups,
  foundationPageMeta,
  type FoundationGroup,
  type FoundationGroupId,
  type FoundationPageId,
  type FoundationPageMeta,
} from "./meta"
import { ArchitecturePage } from "./pages/architecture"
import { AuthoringPage } from "./pages/authoring"
import { ColorAndIntentPage } from "./pages/color-and-intent"
import { ControlsAndGeometryPage } from "./pages/controls-and-geometry"
import { GettingStartedPage } from "./pages/getting-started"
import { StylingPage } from "./pages/styling"
import { SurfacesAndOverlaysPage } from "./pages/surfaces-and-overlays"
import { TypographyAndSpacingPage } from "./pages/typography-and-spacing"
import { SectionJumpBar } from "./parts"

export {
  foundationGroups,
  foundationPageMeta,
  type FoundationGroup,
  type FoundationGroupId,
  type FoundationPageId,
  type FoundationPageMeta,
}

const pageContent: Record<FoundationPageId, () => React.JSX.Element> = {
  "getting-started": GettingStartedPage,
  architecture: ArchitecturePage,
  styling: StylingPage,
  "color-and-intent": ColorAndIntentPage,
  "typography-and-spacing": TypographyAndSpacingPage,
  "controls-and-geometry": ControlsAndGeometryPage,
  "surfaces-and-overlays": SurfacesAndOverlaysPage,
  authoring: AuthoringPage,
}

export const foundationPages = foundationPageMeta.map((page) => ({
  ...page,
  Content: pageContent[page.id],
}))

export type FoundationPage = (typeof foundationPages)[number]

export function FoundationArticle({ page }: { page: FoundationPage }) {
  const group = foundationGroups.find((entry) => entry.id === page.group)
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
      <page.Content />
    </article>
  )
}

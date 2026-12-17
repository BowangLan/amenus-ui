import { FoundationArticle } from "./article"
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

export {
  FoundationArticle,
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

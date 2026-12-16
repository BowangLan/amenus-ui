import { ArchitecturePage } from "./pages/architecture"
import { AuthoringPage } from "./pages/authoring"
import { ColorAndIntentPage } from "./pages/color-and-intent"
import { ControlsAndGeometryPage } from "./pages/controls-and-geometry"
import { GettingStartedPage } from "./pages/getting-started"
import { StylingPage } from "./pages/styling"
import { SurfacesAndOverlaysPage } from "./pages/surfaces-and-overlays"
import { TypographyAndSpacingPage } from "./pages/typography-and-spacing"
import { SectionJumpBar } from "./parts"

export const foundationGroups = [
  { id: "overview", label: "Overview" },
  { id: "system-foundations", label: "System foundations" },
] as const

export type FoundationGroup = (typeof foundationGroups)[number]
export type FoundationGroupId = FoundationGroup["id"]

export const foundationPages = [
  {
    id: "getting-started",
    group: "overview" as const,
    title: "Getting started",
    Content: GettingStartedPage,
    keywords:
      "setup install quickstart workspace shadcn registry core.css globals.css providers tooltip toaster direction light-dark browser support",
    summary:
      "Install Amenus UI, wire the core stylesheet and providers, render a live form, and customize your first brand tokens.",
    sections: [
      { id: "what-is-amenus", title: "What Amenus UI is" },
      { id: "quick-start", title: "Quick start" },
      { id: "requirements-and-exports", title: "Package exports & baseline" },
    ],
  },
  {
    id: "architecture",
    group: "overview" as const,
    title: "Architecture & layers",
    Content: ArchitecturePage,
    keywords:
      "layers neutral.json profile.json foundation.ts recipes.css base ui cascade propagation trace architecture invariants",
    summary:
      "Understand how Layer 1 base tokens, Layer 2 configuration, Layer 3 shared recipes, and Layer 4 Base UI components cooperate.",
    sections: [
      { id: "four-layer-model", title: "The four-layer model" },
      { id: "trace-a-button", title: "Trace a control" },
      { id: "why-this-scales", title: "Why this scales" },
      { id: "layer-boundaries", title: "Where decisions live" },
    ],
  },
  {
    id: "styling",
    group: "overview" as const,
    title: "Styling & customization",
    Content: StylingPage,
    keywords:
      "css cascade @layer base components utilities :root brand override dark mode light-dark color-scheme retina profile.json cn tailwind-merge reduced motion cursor rtl",
    summary:
      "Learn CSS cascade precedence, unlayered brand overrides, dark mode scoping, Layer 2 profile configuration, cn() merging, reduced motion, and RTL.",
    sections: [
      { id: "cascade-order", title: "CSS cascade" },
      { id: "brand-overrides", title: "Brand overrides" },
      { id: "dark-mode-and-scoping", title: "Dark mode & scoping" },
      { id: "layer-2-profiles", title: "Layer 2 profile.json" },
      { id: "cn-motion-cursor-rtl", title: "cn, motion, cursors & RTL" },
    ],
  },
  {
    id: "color-and-intent",
    group: "system-foundations" as const,
    title: "Color & intent",
    Content: ColorAndIntentPage,
    keywords:
      "color palette surfaces foreground pairs intent emphasis surfaceVariants solid soft outline ghost link destructive alert badge toggle oklab color-mix chart",
    summary:
      "Pair semantic surfaces with matching foregrounds and separate meaning (intent) from visual weight (emphasis) with local isolation.",
    sections: [
      { id: "semantic-surfaces", title: "Semantic surfaces" },
      { id: "intent-and-emphasis", title: "Intent × Emphasis" },
      { id: "derived-ramps-and-isolation", title: "Derived ramps & isolation" },
      { id: "borders-interaction-charts", title: "Chrome, states & charts" },
    ],
  },
  {
    id: "typography-and-spacing",
    group: "system-foundations" as const,
    title: "Typography & spacing",
    Content: TypographyAndSpacingPage,
    keywords:
      "typography fonts sans mono text-sm text-xs text-control text-chat leading-normal tabular-nums spacing scale --ui-space-detail section card-spacing sidebar chrome",
    summary:
      "Use semantic type roles, the unitless leading-normal control invariant, and the 7-step --ui-space-* layout scale.",
    sections: [
      { id: "type-roles", title: "Typography tokens" },
      { id: "control-line-height", title: "Control line height" },
      { id: "layout-spacing-scale", title: "7-step spacing scale" },
      { id: "structural-metrics", title: "Chrome & media sizes" },
    ],
  },
  {
    id: "controls-and-geometry",
    group: "system-foundations" as const,
    title: "Controls & geometry",
    Content: ControlsAndGeometryPage,
    keywords:
      "controlSizes xs sm default lg toolbarVariants joinedControlEdges fieldVariants pickerTriggerVariants radiusRole action picker field popup toggle tab navigation button-group checkbox radio switch aria-invalid focus",
    summary:
      "Align inputs, pickers, actions, and toggles on one height scale, assign purpose-based corners, and coordinate toolbars and joined seams.",
    sections: [
      { id: "control-height-scale", title: "Control height scale" },
      { id: "purpose-radius-families", title: "Purpose radius families" },
      { id: "toolbars-and-joined", title: "Toolbars & joined groups" },
      { id: "fields-pickers-choices", title: "Fields, pickers & choices" },
    ],
  },
  {
    id: "surfaces-and-overlays",
    group: "system-foundations" as const,
    title: "Surfaces, overlays & rows",
    Content: SurfacesAndOverlaysPage,
    keywords:
      "shadows elevation popup-shadow control-shadow overlayVariants menu list popover dialog actionMenuItemVariants compact-row interactive-row item table sidebar bubble composer message-group",
    summary:
      "Coordinate floating overlays, action menus, compact touch-safe rows, interactive lists, and conversation bubbles and composers.",
    sections: [
      { id: "elevation-and-chrome", title: "Elevation & chrome" },
      { id: "overlay-surfaces", title: "Overlay surfaces" },
      { id: "rows-and-sidebars", title: "Rows, lists & sidebars" },
      { id: "conversation-surfaces", title: "Conversation surfaces" },
    ],
  },
  {
    id: "authoring",
    group: "system-foundations" as const,
    title: "Components, icons & authoring",
    Content: AuthoringPage,
    keywords:
      "authoring base ui useRender render prop data-slot icons hugeicons aria-hidden custom component checklist blocks portable docs",
    summary:
      "Build new Layer 4 components using Base UI primitives, data-slot contracts, Hugeicons wrappers, and Layer 3 recipes.",
    sections: [
      { id: "layer-4-anatomy", title: "Layer 4 anatomy" },
      { id: "icons-system", title: "Shared icons" },
      { id: "practical-recipe", title: "Author a component" },
      { id: "authoring-checklist", title: "Review checklist" },
    ],
  },
] as const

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

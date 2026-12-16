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
      "setup install quickstart workspace shadcn registry DesignSystem profile json withTokens neutral linear providers tooltip toaster direction light-dark browser support",
    summary:
      "Install Amenus UI, mount a complete Profile JSON with <DesignSystem>, render a live form, and customize your brand with withTokens().",
    sections: [
      { id: "what-is-amenus", title: "What Amenus UI is" },
      { id: "quick-start", title: "Quick start" },
      { id: "requirements-and-exports", title: "Package exports & baseline" },
    ],
  },
  {
    id: "architecture",
    group: "overview" as const,
    title: "Architecture",
    Content: ArchitecturePage,
    keywords:
      "three-part model profile json translator validateProfile resolveProfile translateProfile DesignSystem base ui zero extends zero defaults discriminated unions @scope",
    summary:
      "Understand how complete Profile JSON, the zero-dependency Validator & Translator, and Base UI components work together with zero extends and zero hidden defaults.",
    sections: [
      { id: "three-part-model", title: "The three-part model" },
      { id: "trace-a-control", title: "Trace a control" },
      { id: "why-json-zero-defaults", title: "Why zero extends & defaults" },
      { id: "where-decisions-live", title: "Where decisions live" },
    ],
  },
  {
    id: "styling",
    group: "overview" as const,
    title: "Styling & customization",
    Content: StylingPage,
    keywords:
      "withTokens json customization defs intra-profile links mix alpha calc light dark 1x 2x retina DesignSystem root scoped @scope portals react 19 style @layer base components tailwind @theme inline cn motion rtl",
    summary:
      "Customize profiles in JSON with withTokens(), author adaptive modes, links, and expressions, scope subtrees and portals, and pair emitted CSS with Tailwind utilities.",
    sections: [
      { id: "json-customization", title: "JSON customization" },
      { id: "json-value-model", title: "Modes, links & expressions" },
      { id: "scoping-and-portals", title: "Scoping, portals & SSR" },
      { id: "cascade-and-tailwind", title: "Cascade, Tailwind & utilities" },
    ],
  },
  {
    id: "color-and-intent",
    group: "system-foundations" as const,
    title: "Color & intent",
    Content: ColorAndIntentPage,
    keywords:
      "color palette surfaces foreground pairs intent emphasis surfaceVariants solid soft outline ghost link destructive alert badge toggle oklab mix alpha isolation",
    summary:
      "Configure semantic color pairs and explicit OKLab intent ramps in Profile JSON, and separate meaning (intent) from visual weight (emphasis) with local isolation.",
    sections: [
      { id: "semantic-surfaces", title: "Semantic surfaces" },
      { id: "intent-and-emphasis", title: "Intent × Emphasis" },
      { id: "expressions-and-isolation", title: "OKLab expressions & isolation" },
      { id: "chrome-and-states", title: "Chrome & interactive states" },
    ],
  },
  {
    id: "typography-and-spacing",
    group: "system-foundations" as const,
    title: "Typography & spacing",
    Content: TypographyAndSpacingPage,
    keywords:
      "typography fontStack fontSpec sans mono text-sm text-xs text-control leading-normal tabular-nums spacing scale detail tight inline row group section display card-spacing withTokens",
    summary:
      "Define structured FontStacks, semantic type roles, the unitless leading-normal control invariant, and the 7-step spacing scale in Profile JSON.",
    sections: [
      { id: "type-roles", title: "Typography schema & roles" },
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
      "control heights xs sm default lg radius families button field picker border inset painted reserved caret iconInset outlineFrame toolbarVariants joinedControlEdges radiusRole",
    summary:
      "Align inputs, pickers, and actions on one height scale, split radii by control purpose, and configure total discriminated-union modes for buttons, fields, and pickers.",
    sections: [
      { id: "control-height-scale", title: "Control height scale" },
      { id: "purpose-radius-families", title: "Purpose radius families" },
      { id: "button-field-picker-modes", title: "Button, field & picker modes" },
      { id: "toolbars-and-joined", title: "Toolbars & joined groups" },
    ],
  },
  {
    id: "surfaces-and-overlays",
    group: "system-foundations" as const,
    title: "Surfaces, overlays & rows",
    Content: SurfacesAndOverlaysPage,
    keywords:
      "shadowLayer elevation card ring raised actionMenu scaleFade animate firstRow flushFirst centered divider portals DesignSystem rows sidebars bubble composer",
    summary:
      "Configure structured ShadowLayer stacks, Card ring vs. raised frames, ActionMenu discriminated modes with scoped portals, interactive rows, and conversation surfaces.",
    sections: [
      { id: "elevation-and-cards", title: "Shadows & Card frames" },
      { id: "action-menus-and-portals", title: "ActionMenu & scoped portals" },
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
      "authoring base ui render prop data-slot useDesignSystemPortalContainer schema translator types.ts icons hugeicons aria-hidden custom component checklist blocks",
    summary:
      "Author Part 3 Base UI components, wire scoped portal containers, extend the Profile JSON schema and translator without hidden defaults, and use shared Hugeicons.",
    sections: [
      { id: "component-anatomy", title: "Component anatomy" },
      { id: "extending-schema-and-translator", title: "Extending schema & translator" },
      { id: "icons-system", title: "Shared icons" },
      { id: "authoring-recipe-and-checklist", title: "Authoring recipe & checklist" },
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

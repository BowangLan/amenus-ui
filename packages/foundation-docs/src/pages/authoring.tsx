import { useState } from "react"
import { Badge } from "@amenus/ui/components/badge"
import { Button } from "@amenus/ui/components/button"
import { Input } from "@amenus/ui/components/input"
import { intents, surfaceVariants, toolbarVariants } from "@amenus/ui/system/recipes/hooks"
import { systemParts } from "@amenus/ui/lib/foundation-meta"
import {
  Check,
  CircleCheck,
  Info,
  Layers,
  Plus,
  Search,
  Settings,
  TriangleAlert,
} from "@amenus/ui/lib/icons"
import { cn } from "@amenus/ui/lib/utils"
import { assertValidProfile, DesignSystem, type Profile } from "@amenus/ui/system"
import linearJson from "@amenus/ui/system/profiles/linear.json"
import neutralJson from "@amenus/ui/system/profiles/neutral.json"
import {
  Callout,
  CodeSnippet,
  Example,
  InlineCode,
  ReferenceTable,
  Section,
  Step,
  StepList,
  Subsection,
} from "../parts"

assertValidProfile(neutralJson)
assertValidProfile(linearJson)

const profiles: Record<"neutral" | "linear", Profile> = {
  neutral: neutralJson,
  linear: linearJson,
}

type ProfileId = keyof typeof profiles
type BannerIntent = keyof typeof surfaceVariants.intent
type BannerVariant = "soft" | "outline" | "solid"

function StatusBanner({
  className,
  intent = "neutral",
  variant = "soft",
  ...props
}: React.ComponentProps<"output"> & {
  intent?: BannerIntent
  variant?: BannerVariant
}) {
  return (
    <output
      data-slot="status-banner"
      data-intent={intent}
      data-variant={variant}
      className={cn(
        "ui-alert flex min-w-0 items-center justify-between gap-(--ui-space-group) border text-sm",
        surfaceVariants.intent[intent],
        surfaceVariants.variant[variant],
        className,
      )}
      {...props}
    />
  )
}

function CustomComponentDemo() {
  const [profileId, setProfileId] = useState<ProfileId>("neutral")
  const [intent, setIntent] = useState<keyof typeof intents>("accent")
  const [bannerVariant, setBannerVariant] = useState<BannerVariant>("soft")
  const [filter, setFilter] = useState("")
  const [acknowledged, setAcknowledged] = useState(false)

  const activeProfile = profiles[profileId]

  return (
    <Example
      title="Custom StatusBanner + FilterToolbar"
      caption="Built with surfaceVariants, toolbarVariants, .ui-toolbar-item, and @amenus/ui/lib/icons inside a scoped <DesignSystem> — zero profile-name branching."
      align="stretch"
      toolbar={
        <div className="flex flex-wrap items-center gap-(--ui-space-inline)">
          <div className="flex items-center gap-1">
            {(["neutral", "linear"] as const).map((id) => (
              <Button
                key={id}
                size="xs"
                variant={profileId === id ? "solid" : "outline"}
                aria-pressed={profileId === id}
                onClick={() => setProfileId(id)}
              >
                {profiles[id].name}
              </Button>
            ))}
          </div>
          <div className="flex flex-wrap items-center gap-1">
            {(Object.keys(intents) as (keyof typeof intents)[]).map((key) => (
              <Button
                key={key}
                size="xs"
                variant={intent === key ? "soft" : "ghost"}
                aria-pressed={intent === key}
                onClick={() => {
                  setIntent(key)
                  setAcknowledged(false)
                }}
              >
                {key}
              </Button>
            ))}
          </div>
          <div className="flex items-center gap-1">
            {(["soft", "outline", "solid"] as const).map((variant) => (
              <Button
                key={variant}
                size="xs"
                variant={bannerVariant === variant ? "soft" : "ghost"}
                aria-pressed={bannerVariant === variant}
                onClick={() => setBannerVariant(variant)}
              >
                {variant}
              </Button>
            ))}
          </div>
        </div>
      }
      code={`import { mergeProps } from "@base-ui/react/merge-props"
import { useRender } from "@base-ui/react/use-render"
import { cva, type VariantProps } from "class-variance-authority"
import { surfaceVariants, toolbarVariants } from "@amenus/ui/system/recipes/hooks"
import { Plus, Search } from "@amenus/ui/lib/icons"
import { cn } from "@amenus/ui/lib/utils"

const statusBannerVariants = cva(
  "ui-alert flex min-w-0 items-center justify-between gap-(--ui-space-group) border text-sm",
  {
    variants: surfaceVariants,
    defaultVariants: { intent: "neutral", variant: "soft" },
  },
)

export function StatusBanner({
  className,
  intent,
  variant,
  render,
  ...props
}: useRender.ComponentProps<"output"> & VariantProps<typeof statusBannerVariants>) {
  return useRender({
    defaultTagName: "output",
    render,
    state: { slot: "status-banner", intent, variant },
    props: mergeProps<"output">(
      { className: cn(statusBannerVariants({ intent, variant }), className) },
      props,
    ),
  })
}

export function FilterToolbar() {
  return (
    <div className={toolbarVariants({ size: "sm", className: "flex-wrap gap-(--ui-space-inline)" })}>
      <a className="ui-toolbar-item inline-flex items-center font-medium" href="#filters">
        All tokens
      </a>
      <Input className="min-w-44 flex-1" placeholder="Filter…" aria-label="Filter tokens" />
      <Button variant="outline"><Search />Inspect</Button>
      <Button variant="solid"><Plus />Add rule</Button>
    </div>
  )
}`}
    >
      <DesignSystem
        scopeId="docs-authoring-recipe"
        profile={activeProfile}
        className="grid gap-(--ui-space-group) rounded-xl border bg-background p-(--ui-space-section) text-foreground"
      >
        <StatusBanner intent={intent} variant={bannerVariant}>
          <div className="flex min-w-0 items-center gap-(--ui-space-inline)">
            {intent === "success" ? (
              <CircleCheck className="size-4 shrink-0" />
            ) : intent === "warning" || intent === "danger" ? (
              <TriangleAlert className="size-4 shrink-0" />
            ) : (
              <Info className="size-4 shrink-0" />
            )}
            <span className="truncate font-medium">
              {acknowledged
                ? `Acknowledged under ${activeProfile.name} (${intent} · ${bannerVariant}).`
                : `Inheriting ${activeProfile.name} Profile JSON via surfaceVariants.`}
            </span>
          </div>
          <Button size="xs" variant="solid" onClick={() => setAcknowledged((prev) => !prev)}>
            <Check />
            {acknowledged ? "Undo" : "Acknowledge"}
          </Button>
        </StatusBanner>

        <div
          className={toolbarVariants({
            size: "sm",
            className:
              "flex-wrap gap-(--ui-space-inline) rounded-lg border bg-card px-(--ui-space-inline) py-(--ui-space-tight)",
          })}
        >
          <a
            href="#authoring-recipe-and-checklist"
            className="ui-toolbar-item inline-flex items-center font-medium text-foreground hover:bg-accent"
          >
            All tokens
          </a>
          <Input
            className="min-w-44 flex-1"
            value={filter}
            onChange={(event) => setFilter(event.target.value)}
            placeholder="Filter schema paths…"
            aria-label="Filter schema paths"
          />
          <Button variant="outline">
            <Search />
            Inspect
          </Button>
          <Button variant="solid">
            <Plus />
            Add rule
          </Button>
        </div>
      </DesignSystem>
    </Example>
  )
}

export function AuthoringPage() {
  const componentsPart = systemParts[2]

  return (
    <>
      <Section
        id="component-anatomy"
        title="Component anatomy (Part 3)"
        description={
          componentsPart
            ? componentsPart.summary
            : "Base UI components expose behavior and hooks. Typed recipes bind profile values to those hooks."
        }
      >
        <p className="text-muted-foreground">
          In the 3-part pure-JSON architecture, visual aesthetics live in{" "}
          <strong className="font-medium text-foreground">Part 1 (Profile JSON)</strong> and CSS
          emission lives in{" "}
          <strong className="font-medium text-foreground">
            Part 2 (Validator &amp; Translator)
          </strong>
          . Every file in <InlineCode>packages/ui/src/components/</InlineCode> stays focused on{" "}
          <strong className="font-medium text-foreground">Part 3 (Components)</strong>: accessible
          behavior, semantic DOM structure, layout composition, and scoped portal wiring.
        </p>

        <Callout title="Handwritten, typed, and generated are different things">
          <p>
            Handwrite the family recipe with <InlineCode>defineRecipe()</InlineCode>: slots,
            declarations, and state selectors, plus data-attribute variants where the recipe uses
            them. TypeScript checks variant slot names and defaults against the declaration;
            existing semantic CVA hooks also have inferred prop types. The build generates{" "}
            <InlineCode>component-recipes.generated.css</InlineCode>. It does not generate a recipe
            or an independent JSON manifest for each component. The Profile JSON schema comes from
            the profile schema source, while Studio extracts component API and anatomy metadata from
            TSX.
          </p>
        </Callout>

        <ReferenceTable
          headers={["Part 3 convention", "Contract & implementation"]}
          rows={[
            [
              "Base UI primitives",
              <>
                Interactive components wrap <InlineCode>@base-ui/react</InlineCode> (Button, Dialog,
                Menu, Popover, Select, Combobox, Tabs, Switch, Checkbox, Radio, Slider, Tooltip,
                DirectionProvider) for focus management, keyboard navigation, and ARIA state. Use
                the <InlineCode>render</InlineCode> prop (powered by{" "}
                <InlineCode>useRender</InlineCode> and <InlineCode>mergeProps</InlineCode>) for
                polymorphism instead of <InlineCode>asChild</InlineCode>.
              </>,
            ],
            [
              ".ui-* + data-slot + recipe hooks",
              <>
                Every element declares <InlineCode>data-slot=&quot;...&quot;</InlineCode> and
                composes CVA helpers from <InlineCode>@amenus/ui/system/recipes/hooks</InlineCode> (
                <InlineCode>surfaceVariants</InlineCode>, <InlineCode>controlLayout</InlineCode>,{" "}
                <InlineCode>fieldVariants</InlineCode>,{" "}
                <InlineCode>pickerTriggerVariants</InlineCode>,{" "}
                <InlineCode>overlayVariants</InlineCode>, <InlineCode>menuItemClass</InlineCode>,{" "}
                <InlineCode>toolbarVariants</InlineCode>,{" "}
                <InlineCode>joinedControlEdges</InlineCode>). These <InlineCode>.ui-*</InlineCode>{" "}
                classes connect markup to generated recipe CSS; always merge caller{" "}
                <InlineCode>className</InlineCode> last through <InlineCode>cn()</InlineCode>.
              </>,
            ],
            [
              "Tailwind layout & @theme inline",
              <>
                Application layouts can use Tailwind and its profile-backed aliases. In shared
                primitives, bind shared tokens in the typed recipe; direct references are reserved
                for tokens owned by that component. Local CSS variables can carry runtime values
                such as user-selected geometry or chart data.
              </>,
            ],
            [
              "Scoped portal containers",
              <>
                Call <InlineCode>useDesignSystemPortalContainer()</InlineCode> and wait while the
                result is <InlineCode>null</InlineCode>. Pass the host to the Base UI portal.
                Outside a scoped provider, the hook returns <InlineCode>undefined</InlineCode> to
                use the document body.
              </>,
            ],
            [
              "Zero profile-name branching",
              "Component TypeScript never imports profile JSONs or checks profile.id. If a visual treatment must differ between Neutral and Linear, promote it to a required Profile JSON field or discriminated union.",
            ],
          ]}
        />

        <CodeSnippet
          title="Wiring Base UI render polymorphism & scoped portals"
          code={`import { Menu as MenuPrimitive } from "@base-ui/react/menu"
import { overlayVariants } from "@amenus/ui/system/recipes/hooks"
import { cn } from "@amenus/ui/lib/utils"
import { useDesignSystemPortalContainer } from "@amenus/ui/system"

export function DropdownMenuContent({ className, ...props }: MenuPrimitive.Popup.Props) {
  const portalContainer = useDesignSystemPortalContainer()
  if (portalContainer === null) return null
  return (
    <MenuPrimitive.Portal container={portalContainer}>
      <MenuPrimitive.Positioner className="isolate z-50 outline-none">
        <MenuPrimitive.Popup
          data-slot="dropdown-menu-content"
          className={cn(overlayVariants({ surface: "menu" }), className)}
          {...props}
        />
      </MenuPrimitive.Positioner>
    </MenuPrimitive.Portal>
  )
}

// Polymorphic trigger using Base UI's render prop:
// <DropdownMenuTrigger render={<Button variant="outline" />}>Actions</DropdownMenuTrigger>`}
        />
      </Section>

      <Section
        id="extending-schema-and-translator"
        title="Extending schema & translator"
        description="Follow this four-step workflow whenever a design system needs a new visual token or structural component mode — with zero hidden CSS defaults."
      >
        <StepList>
          <Step number={1} title="Declare the required type or union in types.ts">
            <p className="text-muted-foreground">
              Add the field to <InlineCode>packages/ui/src/system/types.ts</InlineCode> using
              pure-JSON types (<InlineCode>ColorValue</InlineCode>,{" "}
              <InlineCode>DimensionValue</InlineCode>, <InlineCode>DurationValue</InlineCode>,{" "}
              <InlineCode>ShadowValue</InlineCode>, <InlineCode>FontSpec</InlineCode>). Model every
              structural choice as a total discriminated union (for example{" "}
              <InlineCode>mode: &quot;ring&quot; | &quot;raised&quot;</InlineCode>) rather than an
              optional override flag.
            </p>
            <CodeSnippet
              title="packages/ui/src/system/types.ts"
              code={`export interface CardConfig {
  readonly frame:
    | {
        readonly mode: "ring"
        readonly background: ColorValue
        readonly foreground: ColorValue
        readonly radius: DimensionValue
        readonly ringWidth: DimensionValue
        readonly ringColor: ColorValue
        readonly shadow: ShadowValue
      }
    | {
        readonly mode: "raised"
        readonly background: ColorValue
        readonly foreground: ColorValue
        readonly radius: DimensionValue
        readonly strokeWidth: DimensionValue
        readonly strokeColor: ColorValue
        readonly shadow: ShadowValue
      }
}`}
            />
          </Step>

          <Step number={2} title="Enforce in schema.ts & regenerate profile.schema.json">
            <p className="text-muted-foreground">
              Register the exact required keys and union branches in{" "}
              <InlineCode>packages/ui/src/system/schema.ts</InlineCode> so{" "}
              <InlineCode>validateProfile()</InlineCode> rejects missing fields, unknown keys,
              invalid adaptive shapes, dangling links, unused <InlineCode>defs</InlineCode>, and raw
              CSS strings. Then regenerate the Draft 2020-12 JSON Schema for editor autocomplete:
            </p>
            <CodeSnippet
              title="Regenerate packages/ui/src/system/profile.schema.json"
              code={`node --experimental-strip-types scripts/generate-json-profile-schema.mjs`}
            />
          </Step>

          <Step number={3} title="Bind the mode in the family recipe">
            <p className="text-muted-foreground">
              Put the visual branches in the family recipe. The Card example below keeps both
              branches in <InlineCode>recipes/card.ts</InlineCode>. The translator calls that
              renderer and puts the result in <InlineCode>@layer amenus</InlineCode> and the active
              scope. Explicit resets keep a nested profile from inheriting the other mode’s outline.
            </p>
            <CodeSnippet
              title="packages/ui/src/system/recipes/card.ts"
              code={`export function renderCardProfile({ frame }: ResolvedTokens["components"]["card"]) {
  const declarations: Rule["declarations"] =
    frame.mode === "ring"
      ? [
          ["background-color", token("--card")],
          ["color", token("--card-foreground")],
          ["outline", "none"],
          ["outline-offset", "0"],
          ["box-shadow", token("--_card-ring")],
        ]
      : [
          ["background-color", frame.background],
          ["color", frame.foreground],
          ["outline", \`\${frame.strokeWidth} solid \${frame.strokeColor}\`],
          ["outline-offset", \`calc(-1 * \${frame.strokeWidth})\`],
          ["box-shadow", frame.shadow],
        ]
  // Keep .ui-card as a stable class for existing selectors and the Studio inspector.
  return renderRule({ selector: ".ui-card", declarations })
}`}
            />
          </Step>

          <Step number={4} title="Populate every Profile JSON & add unit tests">
            <p className="text-muted-foreground">
              Populate the new field explicitly in{" "}
              <InlineCode>packages/ui/src/system/profiles/neutral.json</InlineCode>,{" "}
              <InlineCode>linear.json</InlineCode>, and any other profile — zero fallbacks. Then add
              assertions in{" "}
              <InlineCode>packages/ui/src/system/__tests__/system.test.mjs</InlineCode> covering
              schema validation (valid + invalid cases), 4-quadrant resolution, and
              PostCSS-parseable translated CSS output.
            </p>
            <CodeSnippet
              title="Run the pure-JSON system test suite"
              code={`node --test packages/ui/src/system/__tests__/system.test.mjs`}
            />
          </Step>
        </StepList>
      </Section>

      <Section
        id="icons-system"
        title="Shared icons (@amenus/ui/lib/icons)"
        description="Hugeicons Free Stroke Rounded wrapped as direct SVG children so controls automatically size, color, and silence decorative glyphs."
      >
        <p className="text-muted-foreground">
          Every icon exported from <InlineCode>@amenus/ui/lib/icons</InlineCode> wraps a{" "}
          <InlineCode>@hugeicons/core-free-icons</InlineCode> glyph with{" "}
          <InlineCode>HugeiconsIcon</InlineCode> so the rendered{" "}
          <InlineCode>&lt;svg&gt;</InlineCode> stays a direct child of controls. That keeps
          Translator selectors like{" "}
          <InlineCode>.ui-button &amp; svg:where(:not([class*=&quot;size-&quot;]))</InlineCode>{" "}
          working automatically: icons scale to <InlineCode>--control-icon</InlineCode> across{" "}
          <InlineCode>xs</InlineCode>–<InlineCode>lg</InlineCode> unless you pass an explicit{" "}
          <InlineCode>size-*</InlineCode> class. The wrapper also normalizes the{" "}
          <InlineCode>strokeWidth</InlineCode> prop to a number and passes through standard SVG
          attributes plus <InlineCode>size</InlineCode>.
        </p>

        <div className="flex flex-wrap items-center gap-(--ui-space-inline) rounded-lg border bg-card p-(--ui-space-section)">
          {[
            { label: "xs (12px)", size: "xs" as const, Icon: Layers },
            { label: "sm (14px)", size: "sm" as const, Icon: Search },
            { label: "default (14px)", size: "default" as const, Icon: Settings },
            { label: "lg (16px)", size: "lg" as const, Icon: Plus },
          ].map(({ label, size, Icon }) => (
            <Button key={label} size={size} variant="outline">
              <Icon />
              {label}
            </Button>
          ))}
        </div>

        <ReferenceTable
          headers={["JSON path & CSS token", "Neutral value", "Applied automatically in"]}
          rows={[
            [
              <InlineCode key="is">control.icons.sm · --ui-icon-sm</InlineCode>,
              "12px",
              "xs buttons, toggles, and compact adornments.",
            ],
            [
              <InlineCode key="i">control.icons.default · --ui-icon</InlineCode>,
              "14px",
              "sm/default buttons, toggles, tabs, fields (components.field.iconSize), and default menus.",
            ],
            [
              <InlineCode key="il">control.icons.lg · --ui-icon-lg</InlineCode>,
              "16px",
              "lg buttons, row headings, and Linear action menu icons (components.actionMenu.iconSize).",
            ],
            [
              <InlineCode key="mi">
                components.actionMenu.indicatorSize · --ui-menu-indicator
              </InlineCode>,
              "14px (16px Linear)",
              "Reserved checkbox/radio indicator column in DropdownMenu and ContextMenu items.",
            ],
          ]}
        />

        <Callout title="Automatic aria-hidden for decorative icons">
          <p>
            The <InlineCode>icon()</InlineCode> wrapper in{" "}
            <InlineCode>packages/ui/src/lib/icons.ts</InlineCode> automatically sets{" "}
            <InlineCode>aria-hidden=&quot;true&quot;</InlineCode> whenever none of{" "}
            <InlineCode>aria-label</InlineCode>, <InlineCode>aria-labelledby</InlineCode>, or{" "}
            <InlineCode>role</InlineCode> is provided. For icon-only controls, place the accessible
            name on <InlineCode>&lt;Button iconOnly aria-label=&quot;...&quot;&gt;</InlineCode> so
            the nested SVG stays decorative; pass <InlineCode>strokeWidth=&#123;2&#125;</InlineCode>{" "}
            only when a glyph needs custom stroke weight.
          </p>
        </Callout>
      </Section>

      <Section
        id="authoring-recipe-and-checklist"
        title="Authoring recipe & review checklist"
        description="Combine Part 3 CVA helpers, Base UI useRender, shared Hugeicons, and <DesignSystem> scoping — then verify every change against the 6-point checklist."
      >
        <CustomComponentDemo />

        <Subsection title="6-point component & schema review checklist">
          <div className="grid grid-cols-1 gap-(--ui-space-inline) @md:grid-cols-2">
            {[
              {
                title: "1. One home for visual bindings",
                detail:
                  "Profile JSON provides values; the family recipe owns visual bindings; TSX owns semantics and behavior. Run pnpm check:architecture to catch direct reads of shared tokens in component source.",
              },
              {
                title: "2. Zero hidden defaults",
                detail:
                  "Express new visual modes as required discriminated unions in types.ts + schema.ts, regenerate profile.schema.json, bind every branch in the owning recipe, and populate every Profile JSON explicitly.",
              },
              {
                title: "3. Scoped portal context",
                detail:
                  "Every portaled overlay reads useDesignSystemPortalContainer() and waits for the scoped host before passing container={portalContainer} to Base UI Portal so scoped <DesignSystem> subtrees style popups reliably.",
              },
              {
                title: "4. Accessibility & touch ergonomics",
                detail:
                  "Verify focus-visible rings, aria-invalid propagation, <output> for live status, explicit htmlFor/id label associations, decorative icon aria-hidden, unitless leading-normal, and 36px touch floors.",
              },
              {
                title: "5. Logical edges & RTL",
                detail:
                  "Use ps-/pe-/ms-/me-/start-/end-/rounded-s-/rounded-e- and test joined groups, icons, and submenus under DirectionProvider dir='rtl'.",
              },
              {
                title: "6. Automated & visual verification",
                detail:
                  "Run pnpm typecheck, pnpm lint, node --test packages/ui/src/system/__tests__/system.test.mjs, pnpm check:architecture, and visual verification, and keep docs/roadmap.md + foundation-meta.ts synced.",
              },
            ].map((item) => (
              <div
                key={item.title}
                className="grid gap-(--ui-space-detail) rounded-lg border bg-card p-(--ui-space-group)"
              >
                <div className="flex items-center gap-(--ui-space-inline)">
                  <Badge variant="soft" intent="success">
                    Check
                  </Badge>
                  <h4 className="text-sm font-semibold text-foreground">{item.title}</h4>
                </div>
                <p className="text-xs leading-relaxed text-muted-foreground">{item.detail}</p>
              </div>
            ))}
          </div>
        </Subsection>

        <Subsection title="Mounting @amenus/foundation-docs in another web app">
          <p className="text-muted-foreground">
            This documentation package stays decoupled from Studio routing. Any React 19 + Tailwind
            CSS 4 web application can import <InlineCode>foundationGroups</InlineCode>,{" "}
            <InlineCode>foundationPages</InlineCode>, and <InlineCode>FoundationArticle</InlineCode>{" "}
            from <InlineCode>@amenus/foundation-docs</InlineCode> alongside{" "}
            <InlineCode>@amenus/foundation-docs/source.css</InlineCode> to render the full
            foundation documentation inside its own shell.
          </p>
        </Subsection>
      </Section>
    </>
  )
}

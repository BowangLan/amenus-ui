import { useState } from "react"
import { Badge } from "@amenus/ui/components/badge"
import { Button } from "@amenus/ui/components/button"
import { Input } from "@amenus/ui/components/input"
import { intents, toolbarVariants } from "@amenus/ui/lib/foundation"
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
import {
  Callout,
  CodeSnippet,
  Example,
  InlineCode,
  ReferenceTable,
  Section,
  Subsection,
} from "../parts"

function StatusBanner({
  className,
  intent = "neutral",
  ...props
}: React.ComponentProps<"div"> & { intent?: keyof typeof intents }) {
  return (
    <div
      data-slot="status-banner"
      data-intent={intent}
      role="status"
      className={cn(
        "ui-alert flex min-w-0 items-center justify-between gap-(--ui-space-group) border text-sm",
        intents[intent],
        className,
      )}
      {...props}
    />
  )
}

function CustomComponentDemo() {
  const [intent, setIntent] = useState<keyof typeof intents>("accent")
  const [filter, setFilter] = useState("")
  const [acknowledged, setAcknowledged] = useState(false)

  return (
    <Example
      title="Custom StatusBanner + FilterToolbar"
      caption="Built from scratch using Layer 1 tokens, Layer 3 intents & toolbarVariants, Layer 4 Base UI useRender, data-slot, and cn()."
      align="stretch"
      code={`import { mergeProps } from "@base-ui/react/merge-props"
import { useRender } from "@base-ui/react/use-render"
import { cva, type VariantProps } from "class-variance-authority"
import { intents } from "@amenus/ui/lib/foundation"
import { cn } from "@amenus/ui/lib/utils"

const statusBannerVariants = cva(
  "ui-alert flex min-w-0 items-center justify-between gap-(--ui-space-group) border text-sm",
  {
    variants: { intent: intents },
    defaultVariants: { intent: "neutral" },
  },
)

export function StatusBanner({
  className,
  intent,
  render,
  ...props
}: useRender.ComponentProps<"div"> & VariantProps<typeof statusBannerVariants>) {
  return useRender({
    defaultTagName: "div",
    render,
    state: { slot: "status-banner", intent },
    props: mergeProps<"div">(
      { role: "status", className: cn(statusBannerVariants({ intent }), className) },
      props,
    ),
  })
}`}
      toolbar={
        <div role="group" aria-label="Banner intent" className="flex flex-wrap gap-1">
          {(Object.keys(intents) as (keyof typeof intents)[]).map((key) => (
            <Button
              key={key}
              size="xs"
              variant={intent === key ? "solid" : "outline"}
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
      }
    >
      <div className="grid gap-(--ui-space-group)">
        <StatusBanner intent={intent}>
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
                ? "Status acknowledged — ready for release."
                : "Token contract synced across all four layers."}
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
            className: "flex-wrap gap-(--ui-space-inline)",
          })}
        >
          <Input
            className="min-w-44 flex-1"
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            placeholder="Filter tokens…"
            aria-label="Filter tokens"
          />
          <Button variant="outline">
            <Search />
            Inspect
          </Button>
          <Button variant="solid">
            <Plus />
            New role
          </Button>
        </div>
      </div>
    </Example>
  )
}

export function AuthoringPage() {
  return (
    <>
      <Section
        id="layer-4-anatomy"
        title="Anatomy of a Layer 4 component"
        description="Every component in packages/ui/src/components/ follows five conventions so styling, polymorphism, and tooling stay uniform."
      >
        <ReferenceTable
          headers={["Convention", "How it works"]}
          rows={[
            [
              "Base UI primitives",
              <>
                Interactive components build on <InlineCode>@base-ui/react</InlineCode> (Button,
                Dialog, Menu, Popover, Select, Combobox, Tabs, Switch, Checkbox, Radio, Slider,
                Tooltip, DirectionProvider) for accessible focus, portals, and ARIA state.
              </>,
            ],
            [
              "render polymorphism",
              <>
                Instead of <InlineCode>asChild</InlineCode>, Base UI primitives and custom slots
                accept a <InlineCode>render</InlineCode> prop (e.g.{" "}
                <InlineCode>render=&#123;&lt;a href=&quot;/&quot; /&gt;&#125;</InlineCode>) powered
                by <InlineCode>useRender</InlineCode> and <InlineCode>mergeProps</InlineCode>.
              </>,
            ],
            [
              "data-slot hooks",
              <>
                Every rendered element declares <InlineCode>data-slot=&quot;...&quot;</InlineCode>{" "}
                (or <InlineCode>state: &#123; slot: &quot;...&quot; &#125;</InlineCode>). Parent
                selectors, Layer 2 profile recipes, and the System Map all target{" "}
                <InlineCode>data-slot</InlineCode> instead of brittle DOM structure.
              </>,
            ],
            [
              "Layer 3 CVA composition",
              <>
                Reuse <InlineCode>surfaceVariants</InlineCode>,{" "}
                <InlineCode>controlLayout</InlineCode>, <InlineCode>fieldVariants</InlineCode>,{" "}
                <InlineCode>overlayVariants</InlineCode>, and{" "}
                <InlineCode>actionMenuItemVariants</InlineCode> from{" "}
                <InlineCode>@amenus/ui/lib/foundation</InlineCode> and merge caller{" "}
                <InlineCode>className</InlineCode> last through <InlineCode>cn()</InlineCode>.
              </>,
            ],
            [
              "Zero profile branching",
              "Component TypeScript never imports or inspects profile names. If a visual detail needs to vary by design system, promote it to a Layer 1 token or Layer 2 recipe.",
            ],
          ]}
        />

        <CodeSnippet
          title="Polymorphic composition with Base UI render"
          code={`import { Button } from "@amenus/ui/components/button"
import { DialogTrigger } from "@amenus/ui/components/dialog"
import { Item } from "@amenus/ui/components/item"

{/* Render a trigger using the styled Amenus Button */}
<DialogTrigger render={<Button variant="outline" />}>Edit profile</DialogTrigger>

{/* Render an Item row as a native anchor */}
<Item render={<a href="/settings" />}>Account settings</Item>`}
        />
      </Section>

      <Section
        id="icons-system"
        title="Shared icons (@amenus/ui/lib/icons)"
        description="Icons use Hugeicons Free Stroke Rounded wrapped so every glyph behaves cleanly inside Amenus controls."
      >
        <p className="text-muted-foreground">
          Each export in <InlineCode>@amenus/ui/lib/icons</InlineCode> renders a direct{" "}
          <InlineCode>&lt;svg&gt;</InlineCode> element through{" "}
          <InlineCode>@hugeicons/react</InlineCode>. Keeping the SVG as a direct child of controls
          is deliberate: Layer 3 selectors like{" "}
          <InlineCode>.ui-button &amp; svg:where(:not([class*=&quot;size-&quot;]))</InlineCode>{" "}
          automatically size icons to <InlineCode>--control-icon</InlineCode> (12px at{" "}
          <InlineCode>xs</InlineCode>, 14px at <InlineCode>sm/default</InlineCode>, 16px at{" "}
          <InlineCode>lg</InlineCode>) unless you pass an explicit <InlineCode>size-*</InlineCode>{" "}
          class.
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
          headers={["Icon token", "Neutral default", "Applied automatically in"]}
          rows={[
            [
              <InlineCode key="is">--ui-icon-sm</InlineCode>,
              "12px",
              "xs buttons, toggles, and compact adornments.",
            ],
            [
              <InlineCode key="i">--ui-icon</InlineCode>,
              "14px",
              "Default/sm buttons, toggles, tabs, menus (--ui-menu-icon), fields (--ui-field-icon), badges (--ui-badge-icon), sidebar (--ui-sidebar-icon-size).",
            ],
            [
              <InlineCode key="il">--ui-icon-lg</InlineCode>,
              "16px",
              "lg buttons and row headings (--ui-item-icon).",
            ],
            [
              <InlineCode key="mi">--ui-menu-indicator</InlineCode>,
              "var(--ui-icon)",
              "Reserved checkbox/radio indicator column in action menus.",
            ],
          ]}
        />

        <Callout title="Automatic accessibility for decorative vs. meaningful icons">
          <p>
            Icons from <InlineCode>@amenus/ui/lib/icons</InlineCode> automatically receive{" "}
            <InlineCode>aria-hidden=&quot;true&quot;</InlineCode> unless you pass{" "}
            <InlineCode>aria-label</InlineCode>, <InlineCode>aria-labelledby</InlineCode>, or{" "}
            <InlineCode>role</InlineCode>. When rendering an icon-only button, put the accessible
            name on the <InlineCode>&lt;Button iconOnly aria-label=&quot;...&quot;&gt;</InlineCode>,
            leaving the inner glyph decorative.
          </p>
        </Callout>
      </Section>

      <Section
        id="practical-recipe"
        title="Practical recipe: author a new component"
        description="Putting all four layers together: reuse Layer 1 tokens, Layer 3 recipes, and Layer 4 Base UI useRender so a new primitive automatically inherits every theme and state."
      >
        <CustomComponentDemo />
      </Section>

      <Section
        id="authoring-checklist"
        title="Component & block review checklist"
        description="Run through these six checks whenever you add a component, recipe, or composed block."
      >
        <div className="grid grid-cols-1 gap-(--ui-space-inline) @md:grid-cols-2">
          {[
            {
              title: "Semantic tokens only",
              detail:
                "Replace raw Tailwind palette colors (bg-slate-100, text-blue-600) with semantic tokens (bg-muted, text-foreground, intent props).",
            },
            {
              title: "Control line height",
              detail:
                "Ensure new interactive control surfaces inherit leading-normal (1.5) and allow wrapped labels without clipping.",
            },
            {
              title: "Layout spacing in blocks",
              detail:
                "Use gap-(--ui-space-*) roles in composed screens instead of fixed numeric gap-2/gap-4 so spacing scales cleanly.",
            },
            {
              title: "Logical directional edges",
              detail:
                "Prefer ps-/pe-/ms-/me-/start-/end-/rounded-s-/rounded-e- over left/right utilities for RTL readiness.",
            },
            {
              title: "Keyboard, pointer & invalid states",
              detail:
                "Verify Tab order, focus-visible ring clearance, coarse-pointer targets, disabled reasoning, and aria-invalid + aria-describedby.",
            },
            {
              title: "Keep foundation-docs & roadmap synced",
              detail:
                "Update docs/roadmap.md when importing, adapting, or publishing components, and keep Layer 1–4 metadata in foundation-meta.ts accurate.",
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
                <h3 className="text-sm font-semibold text-foreground">{item.title}</h3>
              </div>
              <p className="text-xs leading-relaxed text-muted-foreground">{item.detail}</p>
            </div>
          ))}
        </div>

        <Subsection title="Mounting @amenus/foundation-docs in another web app">
          <p className="text-muted-foreground">
            This documentation package stays completely decoupled from Studio routing and profiles.
            Any React 19 + Tailwind CSS 4 web application can import{" "}
            <InlineCode>foundationGroups</InlineCode>, <InlineCode>foundationPages</InlineCode>, and{" "}
            <InlineCode>FoundationArticle</InlineCode> from{" "}
            <InlineCode>@amenus/foundation-docs</InlineCode> plus{" "}
            <InlineCode>@amenus/foundation-docs/source.css</InlineCode> to render the full
            foundation docs under its own URL scheme and navigation shell.
          </p>
        </Subsection>
      </Section>
    </>
  )
}

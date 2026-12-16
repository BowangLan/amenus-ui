import { useState } from "react"
import { Badge } from "@amenus/ui/components/badge"
import { Button } from "@amenus/ui/components/button"
import { Input } from "@amenus/ui/components/input"
import { systemLayers, type LayerNumber } from "@amenus/ui/lib/foundation-meta"
import { ArrowRight, Layers, Plus } from "@amenus/ui/lib/icons"
import {
  Callout,
  CodeSnippet,
  Example,
  InlineCode,
  ReferenceTable,
  Section,
  Subsection,
} from "../parts"

const buttonTraceSteps: readonly {
  layer: LayerNumber
  label: string
  file: string
  snippet: string
  explanation: string
}[] = [
  {
    layer: 1,
    label: "Base contract & theme aliases",
    file: "packages/ui/src/styles/neutral.json → base.generated.css + core.css",
    snippet: `/* neutral.json compiled into @layer base :root */
--primary: light-dark(#18181b, #fafafa);
--primary-foreground: light-dark(#fafafa, #18181b);
--ui-action: var(--primary);
--ui-action-fg: var(--primary-foreground);
--ui-control: 28px;
--ui-control-gutter: 10px;
--ui-control-gap: 6px;
--ui-action-radius: var(--ui-control-radius);`,
    explanation:
      "Every semantic token has a guaranteed fallback in @layer base. core.css bridges palette, type, radius, and shadow tokens to Tailwind via @theme inline.",
  },
  {
    layer: 2,
    label: "Configuration & compiled profile",
    file: "packages/ui/src/styles/profiles/<id>/profile.json → profile.generated.css",
    snippet: `/* Compiled into @layer base & @layer components under [data-design-system="<id>"] */
{
  "tokens": {
    "standard": {
      "--ui-control": "30px",
      "--ui-action-radius": "15px"
    },
    "retina": { "--ui-field-ring": "0.5px" }
  },
  "components": {
    "button": {
      "labeled": { "sizes": { "sm": { "iconSize": "14px", "gap": "6px" } } }
    }
  }
}`,
    explanation:
      "Profiles override only the contract tokens they differ on, plus curated component presets. Unset roles inherit Layer 1 automatically.",
  },
  {
    layer: 3,
    label: "Shared recipes & CVA helpers",
    file: "packages/ui/src/lib/foundation.ts + packages/ui/src/styles/recipes.css",
    snippet: `/* foundation.ts maps variant="solid", size="default" → "ui-solid ui-control-default" */
@layer components {
  .ui-button {
    --control-radius: var(--ui-action-radius);
    height: var(--toolbar-control-height, var(--control-size));
    padding-inline: var(--ui-control-gutter);
    gap: var(--ui-control-gap);
  }
  .ui-solid {
    color: var(--on-intent, var(--ui-action-fg));
    background-color: var(--intent, var(--ui-action));
  }
}`,
    explanation:
      "Recipes live in @layer components so caller Tailwind utilities always win. Height, padding, focus ring, reduced-motion, and intent math are defined once.",
  },
  {
    layer: 4,
    label: "Component primitive",
    file: "packages/ui/src/components/button.tsx",
    snippet: `<ButtonPrimitive
  data-slot="button"
  className={cn(buttonVariants({ variant, intent, iconOnly, radiusRole, size, className }))}
  {...props}
/>`,
    explanation:
      "Base UI owns keyboard activation, focusable disabled semantics, and ARIA. Button never checks profile names or hardcodes colors.",
  },
]

function LayerTracer() {
  const [activeLayer, setActiveLayer] = useState<LayerNumber>(1)
  const [radiusMode, setRadiusMode] = useState<"default" | "sharp" | "pill">("default")
  const step = buttonTraceSteps.find((item) => item.layer === activeLayer) ?? buttonTraceSteps[0]!

  const radiusStyle =
    radiusMode === "sharp"
      ? ({ "--ui-action-radius": "2px", "--ui-field-radius": "2px" } as React.CSSProperties)
      : radiusMode === "pill"
        ? ({ "--ui-action-radius": "9999px", "--ui-field-radius": "9999px" } as React.CSSProperties)
        : undefined

  return (
    <div className="grid w-full gap-(--ui-space-section)">
      <div className="flex flex-wrap items-center justify-between gap-(--ui-space-inline)">
        <div
          role="tablist"
          aria-label="Trace button through layers"
          className="flex flex-wrap gap-1"
        >
          {buttonTraceSteps.map((item) => (
            <Button
              key={item.layer}
              role="tab"
              size="sm"
              aria-selected={activeLayer === item.layer}
              variant={activeLayer === item.layer ? "solid" : "outline"}
              onClick={() => setActiveLayer(item.layer)}
            >
              Layer {item.layer}
            </Button>
          ))}
        </div>
        <div
          role="group"
          aria-label="Simulate Layer 2 radius override"
          className="flex items-center gap-1"
        >
          {(["default", "sharp", "pill"] as const).map((mode) => (
            <Button
              key={mode}
              size="xs"
              variant={radiusMode === mode ? "soft" : "ghost"}
              aria-pressed={radiusMode === mode}
              onClick={() => setRadiusMode(mode)}
            >
              {mode}
            </Button>
          ))}
        </div>
      </div>

      <div
        style={radiusStyle}
        className="flex flex-wrap items-center justify-center gap-(--ui-space-inline) rounded-lg border bg-background p-(--ui-space-section)"
      >
        <Input className="w-48" aria-label="Project title" defaultValue="Design system" />
        <Button variant="solid">
          <Plus />
          Create project
        </Button>
        <Button variant="outline" radiusRole="picker">
          Picker role
        </Button>
      </div>

      <div role="tabpanel" className="grid gap-(--ui-space-inline)">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-sm font-semibold text-foreground">
            Layer {step.layer} · {step.label}
          </p>
          <InlineCode>{step.file}</InlineCode>
        </div>
        <p className="text-xs leading-relaxed text-muted-foreground">{step.explanation}</p>
        <CodeSnippet title={`Layer ${step.layer} resolution`} code={step.snippet} />
      </div>
    </div>
  )
}

export function ArchitecturePage() {
  return (
    <>
      <Section
        id="four-layer-model"
        title="The four-layer model"
        description="Read top-down to predict every surface a shared change will reach. Read bottom-up to debug a single rendered pixel."
      >
        <p className="text-muted-foreground">
          Design decisions in Amenus UI follow a strict one-way dependency flow. Lower layers never
          import from higher layers, and components never branch on theme names.
        </p>

        <div className="grid gap-(--ui-space-inline)">
          {systemLayers.map((layer, index) => (
            <div key={layer.id} className="grid gap-(--ui-space-inline)">
              <div className="grid gap-(--ui-space-inline) rounded-lg border bg-card p-(--ui-space-section)">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-(--ui-space-inline)">
                    <span className="grid size-6 place-items-center rounded-md bg-primary font-mono text-xs font-semibold text-primary-foreground">
                      {layer.number}
                    </span>
                    <h3 className="text-sm font-semibold text-foreground">{layer.title}</h3>
                  </div>
                  <Badge variant="soft" intent="neutral">
                    {layer.cssLayer}
                  </Badge>
                </div>
                <p className="text-xs leading-relaxed text-muted-foreground">{layer.summary}</p>
                <ul className="grid list-disc gap-1 ps-4 text-xs text-muted-foreground">
                  {layer.owns.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
                <div className="flex flex-wrap items-center gap-(--ui-space-tight) pt-1">
                  {layer.sourcePaths.map((path) => (
                    <InlineCode key={path}>{path}</InlineCode>
                  ))}
                </div>
              </div>
              {index < systemLayers.length - 1 && (
                <div
                  aria-hidden="true"
                  className="flex items-center justify-center gap-1 text-xs text-muted-foreground"
                >
                  <ArrowRight className="size-3.5 rotate-90" />
                  <span>propagates to Layer {layer.number + 1}</span>
                </div>
              )}
            </div>
          ))}
        </div>
      </Section>

      <Section
        id="trace-a-button"
        title="Trace a control across all four layers"
        description="Step through Layer 1 to Layer 4 to see how a single solid Button resolves its fill, height, corners, and keyboard behavior — then toggle the Layer 2 radius override above the preview."
      >
        <Example
          title="Interactive 4-layer trace"
          caption="Notice how switching the radius override updates Input and the solid Button while leaving Picker role bound to --ui-picker-radius."
          align="stretch"
        >
          <LayerTracer />
        </Example>
      </Section>

      <Section
        id="why-this-scales"
        title="Why one component tree can express distinct design systems"
        description="Naive theme systems expose one color and one corner radius. Real product design systems diverge on geometry, sub-pixel chrome, motion, and control roles."
      >
        <div className="grid grid-cols-1 gap-(--ui-space-inline) @lg:grid-cols-2">
          <div className="grid gap-(--ui-space-detail) rounded-lg border p-(--ui-space-section)">
            <p className="text-sm font-semibold text-foreground">1. Purpose-split geometry</p>
            <p className="text-xs leading-relaxed text-muted-foreground">
              Command buttons, value pickers, text inputs, popup triggers, toggles, tabs, nav links,
              and joined groups each read their own <InlineCode>--ui-*-radius</InlineCode> role.
              Simple themes only set <InlineCode>--radius</InlineCode>; high-craft systems can pair
              pill buttons with sharp inputs and softly rounded popups.
            </p>
          </div>
          <div className="grid gap-(--ui-space-detail) rounded-lg border p-(--ui-space-section)">
            <p className="text-sm font-semibold text-foreground">
              2. Tokens + typed structural presets
            </p>
            <p className="text-xs leading-relaxed text-muted-foreground">
              CSS variables alone cannot express a painted picker frame, a layered sidebar selection
              plate, or a scale-fade menu exit. Layer 2 profiles combine 4-mode token maps (
              <InlineCode>standard</InlineCode>, <InlineCode>dark</InlineCode>,{" "}
              <InlineCode>retina</InlineCode>, <InlineCode>retinaDark</InlineCode>) with
              compiler-checked <InlineCode>components</InlineCode> presets that reject raw CSS
              hacks.
            </p>
          </div>
          <div className="grid gap-(--ui-space-detail) rounded-lg border p-(--ui-space-section)">
            <p className="text-sm font-semibold text-foreground">3. Orthogonal control axes</p>
            <p className="text-xs leading-relaxed text-muted-foreground">
              Intent (meaning), emphasis (visual weight), density (height), and corner role are
              independent props. Omitting <InlineCode>intent</InlineCode> delegates to{" "}
              <InlineCode>--ui-action</InlineCode> and resets locally on nested controls.
            </p>
          </div>
          <div className="grid gap-(--ui-space-detail) rounded-lg border p-(--ui-space-section)">
            <p className="text-sm font-semibold text-foreground">4. Guaranteed cascade isolation</p>
            <p className="text-xs leading-relaxed text-muted-foreground">
              Base and profile tokens sit in <InlineCode>@layer base</InlineCode>; recipes and
              profile presets sit in <InlineCode>@layer components</InlineCode>. Tailwind utilities
              in JSX always override recipes cleanly, and unlayered <InlineCode>:root</InlineCode>{" "}
              brand tokens always override profiles without <InlineCode>!important</InlineCode>.
            </p>
          </div>
        </div>
      </Section>

      <Section
        id="layer-boundaries"
        title="Where each decision belongs"
        description="Use this checklist when deciding whether a change belongs in Layer 1, Layer 2, Layer 3, Layer 4, or your application code."
      >
        <ReferenceTable
          headers={["Need", "Belongs in", "Mechanism"]}
          rows={[
            [
              "Introduce a new semantic token or Tailwind alias",
              "Layer 1",
              <>
                Add to <InlineCode>neutral.json</InlineCode> (and contract) and alias in{" "}
                <InlineCode>core.css</InlineCode> <InlineCode>@theme inline</InlineCode>.
              </>,
            ],
            [
              "Re-skin the entire app for a brand or product identity",
              "Layer 2",
              <>
                Author a <InlineCode>profile.json</InlineCode> or declare unlayered{" "}
                <InlineCode>:root</InlineCode> overrides in your app CSS.
              </>,
            ],
            [
              "Align a new control's height, focus ring, or intent ramp",
              "Layer 3",
              <>
                Reuse <InlineCode>foundation.ts</InlineCode> CVA helpers and{" "}
                <InlineCode>recipes.css</InlineCode> rules in{" "}
                <InlineCode>@layer components</InlineCode>.
              </>,
            ],
            [
              "Add keyboard navigation, portals, or ARIA structure",
              "Layer 4",
              <>
                Wrap a Base UI primitive in <InlineCode>packages/ui/src/components/</InlineCode>{" "}
                with <InlineCode>data-slot</InlineCode> and <InlineCode>cn()</InlineCode>.
              </>,
            ],
            [
              "Arrange components into a product screen or workflow",
              "Blocks / App",
              <>
                Compose Layer 4 primitives with <InlineCode>--ui-space-*</InlineCode> layout gaps
                and responsive grid/flex utilities — avoid restyling component internals.
              </>,
            ],
          ]}
        />

        <Subsection title="Automated architecture invariants">
          <Callout title="Enforced by scripts/check-architecture.mjs">
            <p>
              The repository validates four structural rules automatically: (1){" "}
              <InlineCode>cn()</InlineCode> merges custom <InlineCode>text-chat</InlineCode>,{" "}
              <InlineCode>text-control</InlineCode>, and <InlineCode>shadow-*</InlineCode> utilities
              without stripping text or shadow colors; (2) profiles stay strictly inside{" "}
              <InlineCode>@layer base</InlineCode> / <InlineCode>@layer components</InlineCode> and
              never touch bare <InlineCode>:root</InlineCode> or <InlineCode>.dark</InlineCode>; (3)
              shared components forbid hardcoded Tailwind palette classes like{" "}
              <InlineCode>bg-blue-500</InlineCode>; and (4) composed blocks use{" "}
              <InlineCode>--ui-space-*</InlineCode> roles instead of raw numeric gaps or component
              chrome overrides.
            </p>
          </Callout>
        </Subsection>

        <div className="flex items-center gap-(--ui-space-inline) text-xs text-muted-foreground">
          <Layers className="size-4 shrink-0" />
          <span>
            Next: see how CSS cascade layers, dark mode, scoped themes, and brand overrides work in{" "}
            <strong className="font-medium text-foreground">Styling &amp; customization</strong>.
          </span>
        </div>
      </Section>
    </>
  )
}

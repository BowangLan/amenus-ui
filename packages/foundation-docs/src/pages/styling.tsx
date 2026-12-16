import { useState } from "react"
import { Alert, AlertDescription, AlertTitle } from "@amenus/ui/components/alert"
import { Badge } from "@amenus/ui/components/badge"
import { Button } from "@amenus/ui/components/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@amenus/ui/components/card"
import { DirectionProvider } from "@amenus/ui/components/direction"
import { Input } from "@amenus/ui/components/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@amenus/ui/components/select"
import { Info, Search } from "@amenus/ui/lib/icons"
import {
  Callout,
  CodeSnippet,
  Example,
  InlineCode,
  ReferenceTable,
  Section,
  Subsection,
} from "../parts"

const brandPresets = {
  neutral: {
    label: "Neutral default",
    primary: "light-dark(#18181b, #fafafa)",
    primaryFg: "light-dark(#fafafa, #18181b)",
    radius: "8px",
    actionRadius: "8px",
    controlHeight: "28px",
  },
  teal: {
    label: "Teal pill",
    primary: "light-dark(#0f766e, #2dd4bf)",
    primaryFg: "light-dark(#ffffff, #042f2e)",
    radius: "8px",
    actionRadius: "9999px",
    controlHeight: "30px",
  },
  indigo: {
    label: "Indigo crisp",
    primary: "light-dark(#4338ca, #818cf8)",
    primaryFg: "light-dark(#ffffff, #0f172a)",
    radius: "4px",
    actionRadius: "4px",
    controlHeight: "26px",
  },
} as const

type BrandPresetKey = keyof typeof brandPresets

function BrandOverridePlayground() {
  const [preset, setPreset] = useState<BrandPresetKey>("teal")
  const [dir, setDir] = useState<"ltr" | "rtl">("ltr")
  const current = brandPresets[preset]

  const customVars: React.CSSProperties =
    preset === "neutral"
      ? {}
      : ({
          "--primary": current.primary,
          "--primary-foreground": current.primaryFg,
          "--ring": "var(--primary)",
          "--ui-action": "var(--primary)",
          "--ui-action-fg": "var(--primary-foreground)",
          "--ui-control": current.controlHeight,
          "--radius": current.radius,
          "--ui-control-radius": current.radius,
          "--ui-field-radius": current.radius,
          "--ui-picker-radius": current.radius,
          "--ui-action-radius": current.actionRadius,
        } as React.CSSProperties)

  const cssCode =
    preset === "neutral"
      ? `/* Using Layer 1 neutral.json defaults — no :root overrides needed */`
      : `/* Unlayered :root overrides in your app stylesheet win over @layer base */
:root {
  --primary: ${current.primary};
  --primary-foreground: ${current.primaryFg};
  --ring: var(--primary);
  --ui-control: ${current.controlHeight};
  --radius: ${current.radius};
  --ui-action-radius: ${current.actionRadius};
}`

  return (
    <Example
      title="Live brand override & writing direction"
      caption="All controls below update from CSS custom properties alone — no component props changed."
      code={cssCode}
      align="stretch"
      toolbar={
        <>
          <div role="group" aria-label="Brand token preset" className="flex flex-wrap gap-1">
            {(Object.keys(brandPresets) as BrandPresetKey[]).map((key) => (
              <Button
                key={key}
                size="xs"
                variant={preset === key ? "solid" : "outline"}
                aria-pressed={preset === key}
                onClick={() => setPreset(key)}
              >
                {brandPresets[key].label}
              </Button>
            ))}
          </div>
          <Button
            size="xs"
            variant="ghost"
            aria-pressed={dir === "rtl"}
            onClick={() => setDir((prev) => (prev === "ltr" ? "rtl" : "ltr"))}
          >
            dir={dir}
          </Button>
        </>
      }
    >
      <DirectionProvider direction={dir}>
        <div dir={dir} style={customVars} className="grid gap-(--ui-space-section)">
          <Card>
            <CardHeader>
              <CardTitle>Release channel</CardTitle>
              <CardDescription>
                Primary fill, hover mix, focus ring, control height, and corners all derive from the
                overridden tokens.
              </CardDescription>
            </CardHeader>
            <CardContent className="grid gap-(--ui-space-group)">
              <div className="flex flex-wrap items-center gap-(--ui-space-inline)">
                <Input
                  className="min-w-44 flex-1"
                  placeholder="Filter builds…"
                  aria-label="Filter builds"
                />
                <Select defaultValue="stable">
                  <SelectTrigger className="w-32">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="stable">Stable</SelectItem>
                    <SelectItem value="beta">Beta</SelectItem>
                    <SelectItem value="canary">Canary</SelectItem>
                  </SelectContent>
                </Select>
                <Button variant="solid">
                  <Search />
                  Deploy
                </Button>
              </div>
              <div className="flex flex-wrap items-center gap-(--ui-space-inline)">
                <Badge variant="solid" intent="accent">
                  Active
                </Badge>
                <Badge variant="soft" intent="success">
                  Checks passed
                </Badge>
                <Badge variant="outline" intent="neutral">
                  v2.4.0
                </Badge>
              </div>
              <Alert>
                <Info />
                <AlertTitle>Logical edges mirror automatically</AlertTitle>
                <AlertDescription>
                  Toggle <InlineCode>dir=rtl</InlineCode> above to verify logical padding, icon
                  alignment, and borders.
                </AlertDescription>
              </Alert>
            </CardContent>
          </Card>
        </div>
      </DirectionProvider>
    </Example>
  )
}

export function StylingPage() {
  return (
    <>
      <Section
        id="cascade-order"
        title="CSS cascade architecture"
        description="Amenus uses native CSS @layer ordering so customization is predictable and never requires !important."
      >
        <p className="text-muted-foreground">
          Every stylesheet in Amenus declares its rules in a specific CSS cascade layer. Later
          layers always win over earlier layers, and unlayered declarations win over every layer:
        </p>

        <ReferenceTable
          headers={["Priority", "Layer / Source", "What lives here"]}
          rows={[
            [
              "1 (lowest)",
              <InlineCode key="base">@layer base (neutral)</InlineCode>,
              <>
                <InlineCode>base.generated.css</InlineCode> compiled from{" "}
                <InlineCode>neutral.json</InlineCode> plus <InlineCode>core.css</InlineCode> base
                body, border, and cursor rules.
              </>,
            ],
            [
              "2",
              <InlineCode key="profile-base">@layer base (profile)</InlineCode>,
              <>
                Scoped <InlineCode>[data-design-system=&quot;&lt;id&gt;&quot;]</InlineCode> token
                overrides (<InlineCode>standard</InlineCode>, <InlineCode>dark</InlineCode>,{" "}
                <InlineCode>retina</InlineCode>, <InlineCode>retinaDark</InlineCode>).
              </>,
            ],
            [
              "3",
              <InlineCode key="recipes">@layer components (recipes)</InlineCode>,
              <>
                Shared <InlineCode>recipes.css</InlineCode> rules for{" "}
                <InlineCode>.ui-button</InlineCode>, <InlineCode>.ui-field</InlineCode>,{" "}
                <InlineCode>.ui-toolbar</InlineCode>, <InlineCode>.ui-menu</InlineCode>,{" "}
                <InlineCode>.ui-card</InlineCode>, and state styling.
              </>,
            ],
            [
              "4",
              <InlineCode key="profile-comp">@layer components (profile)</InlineCode>,
              <>
                Scoped structural refinements compiled from <InlineCode>profile.json</InlineCode>{" "}
                <InlineCode>components</InlineCode> settings.
              </>,
            ],
            [
              "5",
              <InlineCode key="utils">@layer utilities</InlineCode>,
              <>
                Tailwind CSS 4 utilities passed through component <InlineCode>className</InlineCode>{" "}
                props (merged via <InlineCode>cn()</InlineCode>).
              </>,
            ],
            [
              "6 (highest)",
              <InlineCode key="unlayered">Unlayered :root / app CSS</InlineCode>,
              "Application-level brand tokens in your own stylesheet. Beats neutral and any active profile cleanly.",
            ],
          ]}
        />
      </Section>

      <Section
        id="brand-overrides"
        title="Brand overrides & live token propagation"
        description="Override a handful of Layer 1 tokens on unlayered :root to re-brand every component at once."
      >
        <p className="text-muted-foreground">
          Because derived states such as <InlineCode>--primary-hover</InlineCode> (
          <InlineCode>
            color-mix(in oklab, var(--primary) 88%, var(--primary-foreground))
          </InlineCode>
          ), <InlineCode>--primary-active</InlineCode> (78%), and{" "}
          <InlineCode>--selected</InlineCode> (12%) compute dynamically from{" "}
          <InlineCode>--primary</InlineCode>, changing one brand color updates hover, press,
          selection, switches, checkboxes, and slider fills together.
        </p>

        <BrandOverridePlayground />

        <Callout tone="caution" title="Portals inherit from the document root">
          <p>
            Popovers, Select lists, Dropdown menus, and Dialogs portal to{" "}
            <InlineCode>document.body</InlineCode> by default. A local CSS variable override placed
            on a nested <InlineCode>&lt;div&gt;</InlineCode> will affect the trigger button but will
            not reach its portaled popup unless you either set the override on{" "}
            <InlineCode>:root</InlineCode> or mount the portal inside that scoped container.
          </p>
        </Callout>
      </Section>

      <Section
        id="dark-mode-and-scoping"
        title="Dark mode, color-scheme & subtree scoping"
        description="Light and dark values are encoded directly inside CSS light-dark() tokens so switching schemes never re-mounts React state."
      >
        <p className="text-muted-foreground">
          <InlineCode>base.generated.css</InlineCode> sets{" "}
          <InlineCode>color-scheme: light</InlineCode> on <InlineCode>:root</InlineCode>,{" "}
          <InlineCode>color-scheme: dark</InlineCode> on <InlineCode>.dark</InlineCode>, and{" "}
          <InlineCode>color-scheme: light</InlineCode> on <InlineCode>.light</InlineCode>.
          Tailwind&apos;s <InlineCode>dark:</InlineCode> variant is configured as{" "}
          <InlineCode>@custom-variant dark (&amp;:is(.dark *))</InlineCode>.
        </p>

        <CodeSnippet
          title="Root color scheme & profile activation"
          code={`// Set dark mode on <html> so portaled overlays inherit it
document.documentElement.classList.toggle("dark", true)

// Activate a compiled Layer 2 profile (omit to use the neutral base)
document.documentElement.dataset.designSystem = "brand"

// Server-side HTML can render both attributes directly to prevent flicker:
// <html class="dark" data-design-system="brand">`}
        />

        <Callout title="Nesting a .light island inside a dark document">
          <p>
            If you place a <InlineCode>.light</InlineCode> container inside an{" "}
            <InlineCode>html.dark</InlineCode> document while a profile is active, also repeat{" "}
            <InlineCode>data-design-system=&quot;&lt;id&gt;&quot;</InlineCode> on that container so
            CSS custom properties using <InlineCode>light-dark()</InlineCode> re-evaluate against
            the local light <InlineCode>color-scheme</InlineCode>.
          </p>
        </Callout>
      </Section>

      <Section
        id="layer-2-profiles"
        title="Layer 2 configuration: profile.json"
        description="When an application needs a full design-system personality — including high-DPI hairlines and structural component presets — author a compiled Layer 2 profile."
      >
        <p className="text-muted-foreground">
          Each profile directory under{" "}
          <InlineCode>packages/ui/src/styles/profiles/&lt;id&gt;/</InlineCode> contains a
          human-readable <InlineCode>spec.md</InlineCode> (intent &amp; measurements) and a typed{" "}
          <InlineCode>profile.json</InlineCode> compiled by{" "}
          <InlineCode>scripts/profile-compiler.mts</InlineCode> into{" "}
          <InlineCode>profile.generated.css</InlineCode>. Unspecified tokens inherit Layer 1
          fallbacks automatically.
        </p>

        <CodeSnippet
          title="packages/ui/src/styles/profiles/brand/profile.json"
          code={`{
  "id": "brand",
  "name": "Brand System",
  "tokens": {
    "standard": {
      "--primary": "light-dark(#0f766e, #2dd4bf)",
      "--primary-foreground": "light-dark(#ffffff, #042f2e)",
      "--ui-control": "30px",
      "--ui-action-radius": "15px",
      "--ui-toggle-radius": "var(--ui-action-radius)",
      "--ui-field-radius": "4px"
    },
    "dark": {
      "--ui-action-radius": "12px"
    },
    "retina": {
      "--ui-content-border-width": "0.5px"
    }
  },
  "components": {
    "button": {
      "labeled": {
        "sizes": {
          "sm": { "iconSize": "14px", "gap": "6px" }
        }
      }
    },
    "sidebar": {
      "item": { "selectedFeedback": "layered" }
    }
  }
}`}
        />

        <ReferenceTable
          headers={["Config field", "Scope & compiler guarantee"]}
          rows={[
            [
              <InlineCode key="std">tokens.standard</InlineCode>,
              'Token overrides for [data-design-system="<id>"] in @layer base. Keeps CSS functions like var(), light-dark(), and color-mix() intact for runtime evaluation.',
            ],
            [
              <InlineCode key="dark">tokens.dark</InlineCode>,
              "Token overrides active when the profile scope is inside .dark.",
            ],
            [
              <InlineCode key="retina">tokens.retina / retinaDark</InlineCode>,
              "High-DPI token overrides wrapped in @media (min-resolution: 2dppx) for sub-pixel hairlines and refined shadows.",
            ],
            [
              <InlineCode key="comp">components</InlineCode>,
              "Typed presets from ComponentOverrides (picker frames, actionMenu motion/submenus, badge frames, button metrics, sidebar selection). Rejects unknown keys, inactive inputs, and !important.",
            ],
          ]}
        />
      </Section>

      <Section
        id="cn-motion-cursor-rtl"
        title="Class merging, reduced motion, cursors & RTL"
        description="Four cross-cutting styling primitives wired into Layer 1 and Layer 3."
      >
        <Subsection title="Custom Tailwind merging via cn()">
          <p className="text-muted-foreground">
            Always import <InlineCode>cn</InlineCode> from{" "}
            <InlineCode>@amenus/ui/lib/utils</InlineCode> (never directly from{" "}
            <InlineCode>tailwind-merge</InlineCode>). It registers custom theme groups{" "}
            <InlineCode>text: [&quot;chat&quot;, &quot;control&quot;]</InlineCode> and{" "}
            <InlineCode>
              shadow: [&quot;menu&quot;, &quot;dialog&quot;, &quot;tooltip&quot;,
              &quot;control&quot;, &quot;popup&quot;]
            </InlineCode>{" "}
            so <InlineCode>cn(&quot;text-control text-muted-foreground&quot;)</InlineCode> preserves
            both font-size and color instead of discarding one as a conflict.
          </p>
        </Subsection>

        <Subsection title="Reduced motion & cursors">
          <ReferenceTable
            headers={["Behavior", "Implementation"]}
            rows={[
              [
                "Reduced motion",
                <>
                  <InlineCode>core.css</InlineCode> disables transitions on{" "}
                  <InlineCode>.ui-button</InlineCode>, <InlineCode>.ui-toggle</InlineCode>,{" "}
                  <InlineCode>.ui-tab</InlineCode>, <InlineCode>.ui-field</InlineCode>,{" "}
                  <InlineCode>.ui-switch</InlineCode>, <InlineCode>.ui-interactive-row</InlineCode>,
                  and <InlineCode>.ui-item</InlineCode> under{" "}
                  <InlineCode>@media (prefers-reduced-motion: reduce)</InlineCode>. Overlays apply{" "}
                  <InlineCode>motion-reduce:animate-none!</InlineCode> via{" "}
                  <InlineCode>overlayVariants</InlineCode>.
                </>,
              ],
              [
                "Interactive cursor",
                <>
                  <InlineCode>core.css</InlineCode> sets{" "}
                  <InlineCode>cursor: var(--ui-cursor)</InlineCode> (neutral default:{" "}
                  <InlineCode>pointer</InlineCode>) on enabled buttons, selects, checkboxes, radios,
                  and switches. Profiles can switch to <InlineCode>default</InlineCode> globally
                  with a single token.
                </>,
              ],
              [
                "RTL & logical CSS",
                <>
                  Components use logical properties (<InlineCode>ps-</InlineCode>,{" "}
                  <InlineCode>pe-</InlineCode>, <InlineCode>ms-</InlineCode>,{" "}
                  <InlineCode>me-</InlineCode>, <InlineCode>rounded-s-</InlineCode>,{" "}
                  <InlineCode>rounded-e-</InlineCode>, <InlineCode>border-s-0</InlineCode>) and{" "}
                  <InlineCode>DirectionProvider</InlineCode> from Base UI so joined groups, inputs,
                  and submenus mirror cleanly.
                </>,
              ],
            ]}
          />
        </Subsection>
      </Section>
    </>
  )
}

import { useState } from "react"
import { Alert, AlertAction, AlertDescription, AlertTitle } from "@amenus/ui/components/alert"
import { Badge } from "@amenus/ui/components/badge"
import { Button } from "@amenus/ui/components/button"
import { Toggle } from "@amenus/ui/components/toggle"
import {
  emphasisMeta,
  intentMeta,
  type EmphasisKey,
  type IntentKey,
} from "@amenus/ui/lib/foundation-meta"
import { CircleCheck, Info, Star, TriangleAlert } from "@amenus/ui/lib/icons"
import {
  Callout,
  CodeSnippet,
  Example,
  InlineCode,
  ReferenceTable,
  Section,
  Subsection,
} from "../parts"

const surfacePairs = [
  {
    bg: "bg-background",
    fg: "text-foreground",
    token: "--background / --foreground",
    role: "Page canvas",
  },
  {
    bg: "bg-card",
    fg: "text-card-foreground",
    token: "--card / --card-foreground",
    role: "Elevated panels",
  },
  {
    bg: "bg-popover",
    fg: "text-popover-foreground",
    token: "--popover / --popover-foreground",
    role: "Floating overlays",
  },
  {
    bg: "bg-muted",
    fg: "text-muted-foreground",
    token: "--muted / --muted-foreground",
    role: "Subtle wells & metadata",
  },
  {
    bg: "bg-secondary",
    fg: "text-secondary-foreground",
    token: "--secondary / --secondary-foreground",
    role: "Soft controls & pickers",
  },
  {
    bg: "bg-accent",
    fg: "text-accent-foreground",
    token: "--accent / --accent-foreground",
    role: "Hover & menu highlights",
  },
  {
    bg: "bg-primary",
    fg: "text-primary-foreground",
    token: "--primary / --primary-foreground",
    role: "Primary fills",
  },
  {
    bg: "bg-sidebar",
    fg: "text-sidebar-foreground",
    token: "--sidebar / --sidebar-foreground",
    role: "Navigation rail",
  },
] as const

const chartSwatches = [
  { token: "--chart-1", cls: "bg-chart-1", label: "Series 1" },
  { token: "--chart-2", cls: "bg-chart-2", label: "Series 2" },
  { token: "--chart-3", cls: "bg-chart-3", label: "Series 3" },
  { token: "--chart-4", cls: "bg-chart-4", label: "Series 4" },
  { token: "--chart-5", cls: "bg-chart-5", label: "Series 5" },
] as const

function IntentEmphasisMatrix() {
  const [selectedEmphasis, setSelectedEmphasis] = useState<EmphasisKey>("soft")
  const [controlKind, setControlKind] = useState<"button" | "badge">("button")

  const code =
    controlKind === "button"
      ? `import { Button } from "@amenus/ui/components/button"

export function IntentButtons() {
  return (
    <div className="flex flex-wrap gap-(--ui-space-inline)">
      {/* Omit intent to inherit --ui-action */}
      <Button variant="${selectedEmphasis}">Default action</Button>
${intentMeta
  .map(
    (item) =>
      `      <Button variant="${selectedEmphasis}" intent="${item.id}">${item.label}</Button>`,
  )
  .join("\n")}
    </div>
  )
}`
      : `import { Badge } from "@amenus/ui/components/badge"

export function IntentBadges() {
  return (
    <div className="flex flex-wrap gap-(--ui-space-inline)">
${intentMeta
  .map(
    (item) =>
      `      <Badge variant="${selectedEmphasis}" intent="${item.id}">${item.sampleLabel}</Badge>`,
  )
  .join("\n")}
    </div>
  )
}`

  return (
    <Example
      title="Intent × Emphasis matrix"
      caption="Select an emphasis level and switch between Button and Badge to inspect every intent."
      code={code}
      align="stretch"
      toolbar={
        <>
          <div role="group" aria-label="Preview component" className="flex gap-1">
            {(["button", "badge"] as const).map((kind) => (
              <Button
                key={kind}
                size="xs"
                variant={controlKind === kind ? "solid" : "outline"}
                aria-pressed={controlKind === kind}
                onClick={() => setControlKind(kind)}
              >
                {kind === "button" ? "Button" : "Badge"}
              </Button>
            ))}
          </div>
          <div role="group" aria-label="Emphasis variant" className="flex flex-wrap gap-1">
            {emphasisMeta.map((item) => (
              <Button
                key={item.id}
                size="xs"
                variant={selectedEmphasis === item.id ? "soft" : "ghost"}
                aria-pressed={selectedEmphasis === item.id}
                onClick={() => setSelectedEmphasis(item.id)}
              >
                {item.id}
              </Button>
            ))}
          </div>
        </>
      }
    >
      <div className="flex flex-wrap items-center justify-center gap-(--ui-space-inline) py-(--ui-space-inline)">
        {controlKind === "button" ? (
          <>
            <Button variant={selectedEmphasis}>Omitted intent</Button>
            {intentMeta.map((item) => (
              <Button key={item.id} variant={selectedEmphasis} intent={item.id}>
                {item.label}
              </Button>
            ))}
          </>
        ) : (
          intentMeta.map((item) => (
            <Badge key={item.id} variant={selectedEmphasis} intent={item.id}>
              {item.sampleLabel}
            </Badge>
          ))
        )}
      </div>

      <div className="rounded-lg border bg-muted/35 p-(--ui-space-group) text-xs text-muted-foreground">
        <strong className="font-medium text-foreground">
          {selectedEmphasis} (.{emphasisMeta.find((e) => e.id === selectedEmphasis)?.className})
        </strong>{" "}
        — {emphasisMeta.find((e) => e.id === selectedEmphasis)?.surfaceFormula}
      </div>
    </Example>
  )
}

function LocalIntentIsolationDemo() {
  const [alertIntent, setAlertIntent] = useState<IntentKey>("danger")
  const [pinned, setPinned] = useState(true)

  const icons: Record<IntentKey, React.ReactNode> = {
    neutral: <Info />,
    accent: <Info />,
    success: <CircleCheck />,
    warning: <TriangleAlert />,
    danger: <TriangleAlert />,
  }

  return (
    <Example
      title="Local intent isolation inside Alert"
      caption="recipes.css resets --intent: initial on every control so nested buttons and badges do not bleed into the enclosing alert's tint."
      align="stretch"
      code={`<Alert intent="${alertIntent}">
  <TriangleAlert />
  <AlertTitle>Deployment paused</AlertTitle>
  <AlertDescription>
    The nested action button omits intent so it resolves to --ui-action,
    while the status badge sets intent="success" independently.
  </AlertDescription>
  <AlertAction>
    <Button size="xs" variant="solid">Retry</Button>
  </AlertAction>
</Alert>`}
      toolbar={
        <div role="group" aria-label="Alert intent" className="flex flex-wrap gap-1">
          {intentMeta.map((item) => (
            <Button
              key={item.id}
              size="xs"
              variant={alertIntent === item.id ? "solid" : "outline"}
              aria-pressed={alertIntent === item.id}
              onClick={() => setAlertIntent(item.id)}
            >
              {item.id}
            </Button>
          ))}
        </div>
      }
    >
      <div className="grid gap-(--ui-space-group)">
        <Alert intent={alertIntent}>
          {icons[alertIntent]}
          <AlertTitle className="flex flex-wrap items-center gap-(--ui-space-inline)">
            <span>Region status notice</span>
            <Badge variant="soft" intent="success">
              Worker healthy
            </Badge>
          </AlertTitle>
          <AlertDescription>
            Notice how the Retry button and healthy badge keep their own color families even while
            mounted inside an <InlineCode>intent=&quot;{alertIntent}&quot;</InlineCode> alert.
          </AlertDescription>
          <AlertAction>
            <Button size="xs" variant="solid">
              Retry
            </Button>
          </AlertAction>
        </Alert>

        <div className="flex flex-wrap items-center justify-between gap-(--ui-space-inline) rounded-lg border px-(--ui-space-group) py-(--ui-space-inline)">
          <span className="text-xs text-muted-foreground">
            Toggles also accept <InlineCode>intent</InlineCode> for their pressed state:
          </span>
          <div className="flex items-center gap-(--ui-space-inline)">
            <Toggle
              variant="outline"
              size="sm"
              intent="warning"
              pressed={pinned}
              onPressedChange={setPinned}
            >
              <Star />
              {pinned ? "Starred" : "Star"}
            </Toggle>
            <Button size="sm" variant="destructive">
              Delete (soft danger)
            </Button>
          </div>
        </div>
      </div>
    </Example>
  )
}

export function ColorAndIntentPage() {
  return (
    <>
      <Section
        id="semantic-surfaces"
        title="Semantic surfaces & foreground pairs"
        description="Layer 1 defines every color by its job, not its hue. Always pair a surface background utility with its matching foreground utility."
      >
        <p className="text-muted-foreground">
          Each token in <InlineCode>neutral.json</InlineCode> encodes both light and dark values
          with <InlineCode>light-dark()</InlineCode>, and <InlineCode>core.css</InlineCode> exposes
          them to Tailwind via <InlineCode>@theme inline</InlineCode>. Never hardcode raw palette
          classes like <InlineCode>bg-zinc-900</InlineCode> or{" "}
          <InlineCode>text-blue-600</InlineCode> in shared components.
        </p>

        <div className="grid grid-cols-1 gap-(--ui-space-inline) @sm:grid-cols-2">
          {surfacePairs.map((pair) => (
            <div
              key={pair.token}
              className={`grid gap-(--ui-space-detail) rounded-lg border p-(--ui-space-group) ${pair.bg} ${pair.fg}`}
            >
              <div className="flex items-baseline justify-between gap-2">
                <span className="text-xl font-semibold">Aa</span>
                <span className="text-xs opacity-75">{pair.role}</span>
              </div>
              <code className="font-mono text-xs">
                {pair.bg} {pair.fg}
              </code>
            </div>
          ))}
        </div>
      </Section>

      <Section
        id="intent-and-emphasis"
        title="Intent × Emphasis (surfaceVariants)"
        description="Meaning and visual weight are orthogonal axes in Layer 3. Pick intent for what something communicates and variant for how loudly it should speak."
      >
        <p className="text-muted-foreground">
          <InlineCode>surfaceVariants</InlineCode> in{" "}
          <InlineCode>@amenus/ui/lib/foundation</InlineCode> powers <InlineCode>Button</InlineCode>{" "}
          and <InlineCode>Badge</InlineCode>, while <InlineCode>intents</InlineCode> also drives{" "}
          <InlineCode>Alert</InlineCode>, <InlineCode>Toggle</InlineCode>, and{" "}
          <InlineCode>ToggleGroup</InlineCode>. Always pair color with visible text or an icon so
          status survives without color vision.
        </p>

        <IntentEmphasisMatrix />

        <Subsection title="Five semantic intents">
          <ReferenceTable
            headers={["Intent", "Layer 1 tokens", "When to use"]}
            rows={intentMeta.map((item) => [
              <InlineCode key={item.id}>intent=&quot;{item.id}&quot;</InlineCode>,
              <span key={`${item.id}-tok`} className="font-mono text-xs">
                {item.solidToken} / {item.inkToken}
              </span>,
              item.meaning,
            ])}
          />
        </Subsection>

        <Subsection title="Five emphasis variants & legacy aliases">
          <ReferenceTable
            headers={["Variant", "Legacy alias", "Guidance"]}
            rows={emphasisMeta.map((item) => [
              <InlineCode key={item.id}>variant=&quot;{item.id}&quot;</InlineCode>,
              item.legacyAlias ? (
                <InlineCode key={`${item.id}-alias`}>{item.legacyAlias}</InlineCode>
              ) : (
                "—"
              ),
              item.guidance,
            ])}
          />
        </Subsection>

        <Callout title='Omitted intent vs. explicit intent="neutral"'>
          <p>
            Omitting <InlineCode>intent</InlineCode> lets the active profile or enclosing container
            supply <InlineCode>--ui-action</InlineCode> and <InlineCode>--ui-action-fg</InlineCode>{" "}
            (for example, a chat composer overrides <InlineCode>--ui-action</InlineCode> on its
            submit button). Passing <InlineCode>intent=&quot;neutral&quot;</InlineCode> pins the
            control to <InlineCode>--foreground</InlineCode> / <InlineCode>--background</InlineCode>{" "}
            explicitly.
          </p>
          <p>
            Soft danger buttons (
            <InlineCode>variant=&quot;soft&quot; intent=&quot;danger&quot;</InlineCode> or{" "}
            <InlineCode>variant=&quot;destructive&quot;</InlineCode>) intentionally drop their
            stroke and shadow (<InlineCode>.ui-button.ui-soft.ui-danger</InlineCode>) so tinted
            destructive pills stay crisp on both light and dark surfaces.
          </p>
        </Callout>
      </Section>

      <Section
        id="derived-ramps-and-isolation"
        title="Derived state ramps & local intent isolation"
        description="Layer 3 computes hover, press, tint, highlight, and border colors dynamically in OKLab color space."
      >
        <p className="text-muted-foreground">
          Rather than requiring every theme to specify 40 manual status shades,{" "}
          <InlineCode>recipes.css</InlineCode> derives interaction ramps from just three variables
          per intent (<InlineCode>--intent</InlineCode>, <InlineCode>--intent-ink</InlineCode>,{" "}
          <InlineCode>--on-intent</InlineCode>) and resets them to <InlineCode>initial</InlineCode>{" "}
          on every control boundary:
        </p>

        <CodeSnippet
          title="packages/ui/src/styles/recipes.css (excerpt)"
          code={`:where(.ui-button, .ui-badge, .ui-alert, .ui-toggle, .ui-tab, .ui-picker) {
  --intent: initial;
  --intent-ink: initial;
  --on-intent: initial;
  --intent-hover: color-mix(in oklab, var(--intent) 85%, #000);
  --intent-pressed: color-mix(in oklab, var(--intent) 72%, #000);
  --intent-tint: color-mix(in oklab, var(--intent-ink) 12%, transparent);
  --intent-highlight: color-mix(in oklab, var(--intent-ink) 20%, transparent);
  --intent-border: color-mix(in oklab, var(--intent-ink) 38%, transparent);
}`}
        />

        <LocalIntentIsolationDemo />
      </Section>

      <Section
        id="borders-interaction-charts"
        title="Chrome, interaction & data visualization tokens"
        description="Dedicated roles separate structural borders, interactive field borders, hover plates, selection fills, icons, and chart series."
      >
        <ReferenceTable
          headers={["Token", "Tailwind utility", "Role"]}
          rows={[
            [
              <InlineCode key="border">--border / --ui-content-border</InlineCode>,
              <InlineCode key="b-u">border-border</InlineCode>,
              "Structural panel borders, dividers (.ui-content-frame / .ui-content-divider), and table seams.",
            ],
            [
              <InlineCode key="input">--input / --ui-control-border</InlineCode>,
              <InlineCode key="i-u">border-input</InlineCode>,
              "Interactive control outlines; --ui-field mixes 30% --input with 70% transparent for entry backgrounds.",
            ],
            [
              <InlineCode key="ring">--ring / --ui-field-focus</InlineCode>,
              <InlineCode key="r-u">ring-ring / outline-ring</InlineCode>,
              "Keyboard focus indicators on buttons, pickers, links, and active fields.",
            ],
            [
              <InlineCode key="hover">--control-hover / --ui-row-hover</InlineCode>,
              <InlineCode key="h-u">bg-control-hover</InlineCode>,
              "Soft button/picker hover fill vs. interactive list & table row hover fill.",
            ],
            [
              <InlineCode key="sel">--selected</InlineCode>,
              <InlineCode key="s-u">bg-selected</InlineCode>,
              "12% primary mix in OKLab used for selected table rows and flush items.",
            ],
            [
              <InlineCode key="icon">--icon</InlineCode>,
              <InlineCode key="ic-u">text-icon</InlineCode>,
              "Default subdued icon ink for decorative icons and neutral ItemButton tones.",
            ],
          ]}
        />

        <Subsection title="Chart palette (--chart-1 to --chart-5)">
          <div className="grid grid-cols-2 gap-(--ui-space-inline) @md:grid-cols-5">
            {chartSwatches.map((swatch) => (
              <div
                key={swatch.token}
                className="grid gap-(--ui-space-tight) rounded-lg border p-(--ui-space-inline)"
              >
                <div className={`h-8 w-full rounded-md ${swatch.cls}`} aria-hidden="true" />
                <div className="grid gap-0.5">
                  <span className="text-xs font-medium text-foreground">{swatch.label}</span>
                  <code className="font-mono text-[11px] text-muted-foreground">
                    {swatch.token}
                  </code>
                </div>
              </div>
            ))}
          </div>
        </Subsection>
      </Section>
    </>
  )
}

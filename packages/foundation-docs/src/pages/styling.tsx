import { useMemo, useState } from "react"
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
  assertValidProfile,
  DesignSystem,
  translateProfile,
  withTokens,
  type DeepPartial,
  type Profile,
} from "@amenus/ui/system"
import linearJson from "@amenus/ui/system/profiles/linear.json"
import neutralJson from "@amenus/ui/system/profiles/neutral.json"
import {
  Callout,
  CodeSnippet,
  Example,
  InlineCode,
  ReferenceTable,
  Section,
  Subsection,
} from "../parts"

assertValidProfile(neutralJson)
assertValidProfile(linearJson)

const baseProfiles = {
  neutral: {
    label: "Neutral",
    importName: "neutralJson",
    path: "neutral.json",
    profile: neutralJson,
  },
  linear: { label: "Linear", importName: "linearJson", path: "linear.json", profile: linearJson },
} as const satisfies Record<
  string,
  { label: string; importName: string; path: string; profile: Profile }
>

type BaseProfileKey = keyof typeof baseProfiles

const brandPresets = {
  base: {
    label: "Base",
    patch: null as DeepPartial<Profile> | null,
    patchCode: null as string | null,
  },
  teal: {
    label: "Teal Pill",
    patch: {
      color: {
        primary: { light: "#0f766e", dark: "#2dd4bf" },
        primaryForeground: { light: "#ffffff", dark: "#042f2e" },
        primaryHover: { mix: ["{color.primary}", "{color.primaryForeground}", 0.88] },
        primaryActive: { mix: ["{color.primary}", "{color.primaryForeground}", 0.78] },
        ring: "{color.primary}",
        selected: { alpha: ["{color.primary}", 0.12] },
      },
      radius: {
        base: "8px",
        action: "9999px",
      },
      control: {
        heights: { default: "30px" },
      },
    } satisfies DeepPartial<Profile>,
    patchCode: `{
  color: {
    primary: { light: "#0f766e", dark: "#2dd4bf" },
    primaryForeground: { light: "#ffffff", dark: "#042f2e" },
    primaryHover: { mix: ["{color.primary}", "{color.primaryForeground}", 0.88] },
    primaryActive: { mix: ["{color.primary}", "{color.primaryForeground}", 0.78] },
    ring: "{color.primary}",
    selected: { alpha: ["{color.primary}", 0.12] },
  },
  radius: { base: "8px", action: "9999px" },
  control: { heights: { default: "30px" } },
}`,
  },
  indigo: {
    label: "Indigo Crisp",
    patch: {
      color: {
        primary: { light: "#4338ca", dark: "#818cf8" },
        primaryForeground: { light: "#ffffff", dark: "#0f172a" },
        primaryHover: { mix: ["{color.primary}", "{color.primaryForeground}", 0.88] },
        primaryActive: { mix: ["{color.primary}", "{color.primaryForeground}", 0.78] },
        ring: "{color.primary}",
        selected: { alpha: ["{color.primary}", 0.12] },
      },
      radius: {
        base: "4px",
        action: "4px",
      },
      control: {
        heights: { default: "26px" },
      },
    } satisfies DeepPartial<Profile>,
    patchCode: `{
  color: {
    primary: { light: "#4338ca", dark: "#818cf8" },
    primaryForeground: { light: "#ffffff", dark: "#0f172a" },
    primaryHover: { mix: ["{color.primary}", "{color.primaryForeground}", 0.88] },
    primaryActive: { mix: ["{color.primary}", "{color.primaryForeground}", 0.78] },
    ring: "{color.primary}",
    selected: { alpha: ["{color.primary}", 0.12] },
  },
  radius: { base: "4px", action: "4px" },
  control: { heights: { default: "26px" } },
}`,
  },
} as const

type BrandPresetKey = keyof typeof brandPresets

const excerptTokenPattern =
  /^\s*--(?:primary|primary-foreground|primary-hover|primary-active|ring|selected|radius|ui-action-radius|ui-control):/

function extractCssExcerpt(css: string, scopeId: string): string {
  const lines = css.split("\n")
  const baseStart = lines.findIndex((line) => line.includes(`[data-design-system="${scopeId}"] {`))
  const baseEnd = lines.indexOf("}", Math.max(0, baseStart))
  const baseBlock = baseStart >= 0 && baseEnd > baseStart ? lines.slice(baseStart, baseEnd) : []
  const pickedTokens = baseBlock.filter((line) => excerptTokenPattern.test(line))
  const hasRetina = css.includes("@media (min-resolution: 2dppx)")
  const scopeLine =
    lines.find((line) => line.startsWith("@scope (")) ??
    `@scope ([data-design-system="${scopeId}"]) to ([data-design-system]) {`

  return [
    `/* Excerpt from translateProfile(activeProfile, { scope: "${scopeId}" }) · ${lines.length} lines total */`,
    "@layer base {",
    `  [data-design-system="${scopeId}"] {`,
    ...pickedTokens.map((line) => `  ${line}`),
    "    /* ...remaining semantic tokens, dark overrides" +
      (hasRetina ? ", and @media (min-resolution: 2dppx) retina hairlines */" : " */"),
    "  }",
    "}",
    "@layer components {",
    `  ${scopeLine}`,
    "    /* .ui-button, .ui-field, .ui-picker, .ui-card, .ui-action-menu, .ui-intent ramps */",
    "  }",
    "}",
  ].join("\n")
}

const PLAYGROUND_SCOPE_ID = "docs-styling-playground"

function JsonBrandPlayground() {
  const [baseKey, setBaseKey] = useState<BaseProfileKey>("neutral")
  const [presetKey, setPresetKey] = useState<BrandPresetKey>("teal")
  const [dir, setDir] = useState<"ltr" | "rtl">("ltr")
  const [inspectTab, setInspectTab] = useState<"ts" | "css">("ts")

  const baseEntry = baseProfiles[baseKey]
  const presetEntry = brandPresets[presetKey]

  const activeProfile = useMemo<Profile>(() => {
    if (!presetEntry.patch) return baseEntry.profile
    return withTokens(baseEntry.profile, presetEntry.patch)
  }, [baseEntry, presetEntry])

  const emittedCssExcerpt = useMemo(() => {
    const fullCss = translateProfile(activeProfile, { scope: PLAYGROUND_SCOPE_ID })
    return extractCssExcerpt(fullCss, PLAYGROUND_SCOPE_ID)
  }, [activeProfile])

  const tsCode = useMemo(() => {
    if (!presetEntry.patchCode) {
      return `import { assertValidProfile, DesignSystem } from "@amenus/ui/system"
import ${baseEntry.importName} from "@amenus/ui/system/profiles/${baseEntry.path}"

assertValidProfile(${baseEntry.importName})

export function App({ children }: { children: React.ReactNode }) {
  return (
    <DesignSystem profile={${baseEntry.importName}} scopeId="${PLAYGROUND_SCOPE_ID}">
      {children}
    </DesignSystem>
  )
}`
    }
    return `import { assertValidProfile, DesignSystem, withTokens } from "@amenus/ui/system"
import ${baseEntry.importName} from "@amenus/ui/system/profiles/${baseEntry.path}"

assertValidProfile(${baseEntry.importName})

const brandProfile = withTokens(${baseEntry.importName}, ${presetEntry.patchCode})

export function App({ children }: { children: React.ReactNode }) {
  return (
    <DesignSystem profile={brandProfile} scopeId="${PLAYGROUND_SCOPE_ID}">
      {children}
    </DesignSystem>
  )
}`
  }, [baseEntry, presetEntry])

  return (
    <Example
      title="JSON Brand Customization & RTL Playground"
      caption="Powered by a live scoped <DesignSystem> and withTokens(). Even the Select popup portals inside the scoped host."
      align="stretch"
      toolbar={
        <>
          <div className="flex flex-wrap items-center gap-1">
            {(Object.keys(baseProfiles) as BaseProfileKey[]).map((key) => (
              <Button
                key={key}
                size="xs"
                variant={baseKey === key ? "solid" : "outline"}
                aria-pressed={baseKey === key}
                onClick={() => setBaseKey(key)}
              >
                {baseProfiles[key].label}
              </Button>
            ))}
          </div>
          <div className="flex flex-wrap items-center gap-1">
            {(Object.keys(brandPresets) as BrandPresetKey[]).map((key) => (
              <Button
                key={key}
                size="xs"
                variant={presetKey === key ? "soft" : "ghost"}
                aria-pressed={presetKey === key}
                onClick={() => setPresetKey(key)}
              >
                {brandPresets[key].label}
              </Button>
            ))}
          </div>
          <Button
            size="xs"
            variant="outline"
            aria-pressed={dir === "rtl"}
            onClick={() => setDir((prev) => (prev === "ltr" ? "rtl" : "ltr"))}
          >
            {dir.toUpperCase()}
          </Button>
        </>
      }
    >
      <DirectionProvider direction={dir}>
        <DesignSystem
          profile={activeProfile}
          scopeId={PLAYGROUND_SCOPE_ID}
          className="rounded-lg bg-background p-(--ui-space-section) text-foreground"
        >
          <div dir={dir} className="grid gap-(--ui-space-section)">
            <Card>
              <CardHeader>
                <CardTitle>Release channel</CardTitle>
                <CardDescription>
                  Base profile: {baseEntry.label} · Preset: {presetEntry.label} · Direction:{" "}
                  {dir.toUpperCase()}. Primary fill, OKLab hover/press mixes, focus ring, radii, and
                  control height all come from pure JSON.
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
                    <SelectTrigger className="w-32" aria-label="Release track">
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
                    Toggle <InlineCode>LTR / RTL</InlineCode> above to verify logical padding,
                    inline icon placement, and picker caret edges.
                  </AlertDescription>
                </Alert>
              </CardContent>
            </Card>
          </div>
        </DesignSystem>
      </DirectionProvider>

      <div className="grid gap-(--ui-space-inline)">
        <div className="flex flex-wrap items-center justify-between gap-(--ui-space-inline)">
          <span className="text-xs font-medium text-muted-foreground">Live inspector</span>
          <div className="flex flex-wrap items-center gap-1">
            <Button
              size="xs"
              variant={inspectTab === "ts" ? "solid" : "outline"}
              aria-pressed={inspectTab === "ts"}
              onClick={() => setInspectTab("ts")}
            >
              withTokens() TypeScript
            </Button>
            <Button
              size="xs"
              variant={inspectTab === "css" ? "solid" : "outline"}
              aria-pressed={inspectTab === "css"}
              onClick={() => setInspectTab("css")}
            >
              translateProfile() CSS
            </Button>
          </div>
        </div>
        {inspectTab === "ts" ? (
          <CodeSnippet title="withTokens() customization" code={tsCode} />
        ) : (
          <CodeSnippet title="Live CSS emitted by translateProfile()" code={emittedCssExcerpt} />
        )}
      </div>
    </Example>
  )
}

export function StylingPage() {
  return (
    <>
      <Section
        id="json-customization"
        title="JSON customization with withTokens()"
        description="Customize an entire design system by transforming a complete Profile JSON object with withTokens() — zero raw CSS overrides, zero extends chains, and automatic runtime validation."
      >
        <p className="text-muted-foreground">
          In Amenus UI&apos;s three-part architecture, every profile (
          <InlineCode>neutral.json</InlineCode> or <InlineCode>linear.json</InlineCode>) is a
          complete, peer JSON document. To brand an application, pass a base profile and a typed{" "}
          <InlineCode>DeepPartial&lt;Profile&gt;</InlineCode> patch to{" "}
          <InlineCode>withTokens(baseProfile, patch)</InlineCode> and hand the result to{" "}
          <InlineCode>&lt;DesignSystem&gt;</InlineCode>.
        </p>

        <JsonBrandPlayground />

        <Subsection title="How withTokens() merges and validates patches">
          <p className="text-muted-foreground">
            <InlineCode>withTokens()</InlineCode> returns a new immutable{" "}
            <InlineCode>Profile</InlineCode> without mutating the base JSON, knows which JSON nodes
            are atomic values vs. nested maps, and always calls{" "}
            <InlineCode>assertValidProfile()</InlineCode> before returning:
          </p>
          <ReferenceTable
            headers={["Node shape", "Merge behavior", "Example"]}
            rows={[
              [
                "Nested maps",
                "Deep-merged recursively so untouched sibling tokens stay intact.",
                <>
                  Patching <InlineCode>control.heights.default</InlineCode> preserves{" "}
                  <InlineCode>xs</InlineCode>, <InlineCode>sm</InlineCode>, and{" "}
                  <InlineCode>lg</InlineCode>.
                </>,
              ],
              [
                "Adaptive objects",
                <>
                  Objects containing <InlineCode>light</InlineCode>, <InlineCode>dark</InlineCode>,{" "}
                  <InlineCode>1x</InlineCode>, or <InlineCode>2x</InlineCode> replace cleanly as a
                  unit so you never produce mixed scalar/adaptive shapes.
                </>,
                <>
                  Replacing <InlineCode>color.primary</InlineCode> with{" "}
                  <InlineCode>{`{ light, dark }`}</InlineCode> or a single hex string.
                </>,
              ],
              [
                "Expression objects",
                <>
                  Objects containing <InlineCode>mix</InlineCode>, <InlineCode>alpha</InlineCode>,
                  or <InlineCode>calc</InlineCode> replace the prior value atomically.
                </>,
                <>
                  Switching Linear&apos;s hex <InlineCode>color.primaryHover</InlineCode> to{" "}
                  <InlineCode>{`{ mix: [...] }`}</InlineCode>.
                </>,
              ],
              [
                "Arrays",
                <>
                  Replaced wholesale rather than merged by index (
                  <InlineCode>ShadowLayer[]</InlineCode>, <InlineCode>FontStack</InlineCode>,{" "}
                  <InlineCode>fonts</InlineCode>).
                </>,
                <>
                  Overriding <InlineCode>typography.sans</InlineCode> or{" "}
                  <InlineCode>shadow.control</InlineCode>.
                </>,
              ],
              [
                "Discriminated unions",
                <>
                  When <InlineCode>mode</InlineCode>, <InlineCode>layout</InlineCode>, or{" "}
                  <InlineCode>alignment</InlineCode> changes, the entire branch is replaced cleanly;
                  when the discriminant matches, fields inside that branch merge normally.
                </>,
                <>
                  Switching <InlineCode>components.card.frame.mode</InlineCode> from{" "}
                  <InlineCode>&quot;ring&quot;</InlineCode> to{" "}
                  <InlineCode>&quot;raised&quot;</InlineCode>.
                </>,
              ],
              [
                "Validation gate",
                <>
                  Calls <InlineCode>assertValidProfile(result)</InlineCode> after merging. Missing
                  union fields, dangling links, unused <InlineCode>defs</InlineCode>, or raw CSS
                  strings throw immediately.
                </>,
                <>Catches typos and invalid patches before CSS is ever emitted.</>,
              ],
            ]}
          />
        </Subsection>
      </Section>

      <Section
        id="json-value-model"
        title="Modes, links, expressions & composite types"
        description="Every token in a Profile JSON is pure structured data resolved deterministically across four (scheme × DPI) quadrants."
      >
        <Subsection title="Co-located adaptive modes">
          <p className="text-muted-foreground">
            Values that vary by color scheme or display density live side-by-side at the token
            itself — never split across separate theme files. The resolver evaluates every token
            across four deterministic quadrants:
          </p>
          <ReferenceTable
            headers={["Quadrant", "Emitted CSS target"]}
            rows={[
              [
                <InlineCode key="l1">(light, 1x)</InlineCode>,
                <>
                  Base scope selector (<InlineCode>:root</InlineCode> or{" "}
                  <InlineCode>[data-design-system=&quot;&lt;id&gt;&quot;]</InlineCode>).
                </>,
              ],
              [
                <InlineCode key="d1">(dark, 1x)</InlineCode>,
                <>
                  Emits <InlineCode>light-dark(L, D)</InlineCode> automatically when both light and
                  dark resolve to simple colors; emits a dark-scope override (
                  <InlineCode>:root.dark</InlineCode> or{" "}
                  <InlineCode>
                    :is(.dark [data-design-system], [data-design-system].dark)
                  </InlineCode>
                  ) for complex values and non-colors.
                </>,
              ],
              [
                <InlineCode key="l2">(light, 2x)</InlineCode>,
                <>
                  Wrapped in <InlineCode>@media (min-resolution: 2dppx)</InlineCode> base scope —
                  emitted only when the value differs from <InlineCode>(light, 1x)</InlineCode>.
                </>,
              ],
              [
                <InlineCode key="d2">(dark, 2x)</InlineCode>,
                <>
                  Wrapped in <InlineCode>@media (min-resolution: 2dppx)</InlineCode> dark scope —
                  emitted only when it diverges from <InlineCode>(dark, 1x)</InlineCode> or{" "}
                  <InlineCode>(light, 2x)</InlineCode>.
                </>,
              ],
            ]}
          />
          <CodeSnippet
            title="Adaptive shapes in Profile JSON"
            code={`{
  // 1. Plain scalar — identical across all 4 quadrants
  "radius": { "base": "8px" },

  // 2. Scheme-adaptive — varies by light / dark at both 1x and 2x
  "color": { "background": { "light": "#fff", "dark": "#09090b" } },

  // 3. DPI-adaptive — varies by 1x / 2x in both light and dark
  "defs": {
    "thinPixel": { "1x": "1px", "2x": "0.5px" },

    // 4. Full 4-quadrant nested — scheme × DPI (e.g. Linear hairline borders)
    "raisedBorder": {
      "light": { "1x": "lch(97.3% 0 282)", "2x": "lch(91.9% 0 282)" },
      "dark": { "1x": "lch(17.265% 2.38 272)", "2x": "lch(20.505% 2.38 272)" }
    }
  }
}`}
          />
        </Subsection>

        <Subsection title="Profile-local defs & intra-profile links">
          <p className="text-muted-foreground">
            Any token value may link to another path inside the <em>same</em> profile using{" "}
            <InlineCode>{`"{path.to.token}"`}</InlineCode> dot notation (for example{" "}
            <InlineCode>{`"{color.primary}"`}</InlineCode>,{" "}
            <InlineCode>{`"{radius.control}"`}</InlineCode>, or{" "}
            <InlineCode>{`"{defs.thinPixel}"`}</InlineCode>). Links resolve recursively per{" "}
            <InlineCode>(scheme, dpi)</InlineCode> quadrant.
          </p>
          <p className="text-muted-foreground">
            Optional top-level <InlineCode>defs</InlineCode> holds private profile-local primitives
            and composites (such as Linear&apos;s <InlineCode>thinPixel</InlineCode>,{" "}
            <InlineCode>raisedBackground</InlineCode>, and <InlineCode>shadowMedium</InlineCode>).
            Keys in <InlineCode>defs</InlineCode> are never emitted as public CSS variables, and the
            validator enforces three strict guarantees: every link must point to a real path,
            reference cycles fail validation, and every key declared in{" "}
            <InlineCode>defs</InlineCode> must be referenced at least once (unused{" "}
            <InlineCode>defs</InlineCode> fail validation).
          </p>
        </Subsection>

        <Subsection title="Structured expressions (mix, alpha, calc)">
          <p className="text-muted-foreground">
            Derived colors and geometry are written as a closed JSON expression AST evaluated per
            quadrant, so adaptive links inside an expression automatically yield separate light and
            dark results:
          </p>
          <CodeSnippet
            title="JSON expressions → emitted CSS"
            code={`// OKLab color mix: weight in [0, 1] for the first color
{ "mix": ["{color.primary}", "{color.primaryForeground}", 0.88] }
// → color-mix(in oklab, #18181b 88%, #fafafa)   /* light */
// → color-mix(in oklab, #fafafa 88%, #18181b)   /* dark */

// OKLab alpha tint: weight in [0, 1]
{ "alpha": ["{color.destructive}", 0.12] }
// → color-mix(in oklab, #dc2626 12%, transparent)

// Dimension math: op is "+" | "-" | "*" | "/", preserving nested parentheses
{
  "calc": {
    "op": "+",
    "left": { "calc": { "op": "/", "left": "{control.heights.default}", "right": 2 } },
    "right": "8px"
  }
}
// → calc((28px / 2) + 8px)`}
          />
        </Subsection>

        <Subsection title="Composite value types">
          <ReferenceTable
            headers={["Type", "JSON shape", "Used in"]}
            rows={[
              [
                <InlineCode key="shadow">ShadowLayer[]</InlineCode>,
                <>
                  <InlineCode>&quot;none&quot;</InlineCode>, a link, or an array of{" "}
                  <InlineCode>{`{ x, y, blur, spread?, color, inset? }`}</InlineCode> layers (may be
                  wrapped in <InlineCode>{`{ light, dark }`}</InlineCode>).
                </>,
                <>
                  <InlineCode>shadow.*</InlineCode>,{" "}
                  <InlineCode>components.card.frame.shadow</InlineCode>,{" "}
                  <InlineCode>components.button.*Shadow</InlineCode>,{" "}
                  <InlineCode>components.actionMenu.shadow</InlineCode>.
                </>,
              ],
              [
                <InlineCode key="stack">FontStack</InlineCode>,
                <>
                  Ordered non-empty array of font family strings (e.g.{" "}
                  <InlineCode>[&quot;Inter Variable&quot;, &quot;sans-serif&quot;]</InlineCode>) or
                  a link.
                </>,
                <>
                  <InlineCode>typography.sans</InlineCode>, <InlineCode>typography.mono</InlineCode>
                  , and <InlineCode>FontSpec.family</InlineCode>.
                </>,
              ],
              [
                <InlineCode key="spec">FontSpec</InlineCode>,
                <>
                  <InlineCode>{`{ weight, size, lineHeight, family }`}</InlineCode> serialized into
                  a complete CSS <InlineCode>font</InlineCode> shorthand.
                </>,
                <>
                  <InlineCode>components.actionMenu.label.font</InlineCode> and{" "}
                  <InlineCode>components.actionMenu.item.font</InlineCode>.
                </>,
              ],
            ]}
          />

          <Callout tone="caution" title="Raw CSS syntax is rejected at validation time">
            <p>
              <InlineCode>validateProfile()</InlineCode> and{" "}
              <InlineCode>assertValidProfile()</InlineCode> forbid custom property names (
              <InlineCode>--*</InlineCode>), CSS functions (<InlineCode>var(</InlineCode>,{" "}
              <InlineCode>light-dark(</InlineCode>, <InlineCode>color-mix(</InlineCode>,{" "}
              <InlineCode>calc(</InlineCode>, <InlineCode>url(</InlineCode>), and injection
              characters (<InlineCode>;</InlineCode>, <InlineCode>{`{`}</InlineCode>,{" "}
              <InlineCode>{`}`}</InlineCode>, <InlineCode>/*</InlineCode>,{" "}
              <InlineCode>!important</InlineCode>) inside every string leaf. Keeping profiles pure
              JSON prevents CSS injection, guarantees 4-quadrant resolution, and keeps profiles
              portable across tools and editors via <InlineCode>profile.schema.json</InlineCode>.
            </p>
          </Callout>
        </Subsection>
      </Section>

      <Section
        id="scoping-and-portals"
        title="Scoping, portals, SSR & pure-CSS switching"
        description="<DesignSystem> translates any Profile JSON once into layered CSS, isolates nested design systems with CSS @scope, and routes Base UI portals into scoped hosts."
      >
        <ReferenceTable
          headers={["Mode", "Selector & portal behavior", "When to use"]}
          rows={[
            [
              <InlineCode key="root">&lt;DesignSystem profile={"{json}"} root&gt;</InlineCode>,
              <>
                Emits <InlineCode>:root</InlineCode>, <InlineCode>:root.dark</InlineCode>,{" "}
                <InlineCode>.dark</InlineCode>, and <InlineCode>.light</InlineCode>. Renders no
                wrapper element; Base UI portals mount on <InlineCode>document.body</InlineCode> and
                inherit <InlineCode>:root</InlineCode> tokens automatically.
              </>,
              "Application root when one design system governs the entire document.",
            ],
            [
              <InlineCode key="scoped">
                &lt;DesignSystem profile={"{json}"} scopeId=&quot;...&quot;&gt;
              </InlineCode>,
              <>
                Renders{" "}
                <InlineCode>&lt;div data-design-system=&quot;&lt;scopeId&gt;&quot;&gt;</InlineCode>{" "}
                (auto-generates a unique ID via <InlineCode>useId()</InlineCode> when omitted) plus
                an internal portal host div exposed via{" "}
                <InlineCode>useDesignSystemPortalContainer()</InlineCode>.
              </>,
              "Embedded widgets, multi-brand previews, documentation sandboxes, or nested sub-apps.",
            ],
          ]}
        />

        <div className="grid grid-cols-1 gap-(--ui-space-inline) @lg:grid-cols-2">
          <div className="grid gap-(--ui-space-detail) rounded-lg border bg-card p-(--ui-space-section)">
            <p className="text-sm font-semibold text-foreground">
              Zero ancestor leakage via CSS @scope
            </p>
            <p className="text-xs leading-relaxed text-muted-foreground">
              Every emitted <InlineCode>@layer components</InlineCode> block is wrapped in{" "}
              <InlineCode>@scope (&lt;selector&gt;) to ([data-design-system])</InlineCode>. The
              donut-scope lower boundary stops parent component rules right at any nested{" "}
              <InlineCode>&lt;DesignSystem&gt;</InlineCode> wrapper — regardless of stylesheet
              insertion order — so a scoped Linear panel inside a Neutral root never inherits
              Neutral&apos;s card rings or button borders.
            </p>
          </div>
          <div className="grid gap-(--ui-space-detail) rounded-lg border bg-card p-(--ui-space-section)">
            <p className="text-sm font-semibold text-foreground">
              Scoped portals via useDesignSystemPortalContainer()
            </p>
            <p className="text-xs leading-relaxed text-muted-foreground">
              In scoped mode, <InlineCode>&lt;DesignSystem&gt;</InlineCode> mounts a dedicated{" "}
              <InlineCode>data-design-system-portal</InlineCode> host inside its{" "}
              <InlineCode>[data-design-system]</InlineCode> wrapper. Base UI overlays (
              <InlineCode>SelectContent</InlineCode>, <InlineCode>DropdownMenuContent</InlineCode>,
              etc.) pass <InlineCode>container={"{portalContainer ?? undefined}"}</InlineCode> to
              Base UI <InlineCode>Portal</InlineCode> so popups stay inside the scoped tree while
              keeping default <InlineCode>document.body</InlineCode> behavior in root mode.
            </p>
          </div>
          <div className="grid gap-(--ui-space-detail) rounded-lg border bg-card p-(--ui-space-section)">
            <p className="text-sm font-semibold text-foreground">
              SSR-safe React 19 &lt;style&gt; hoisting
            </p>
            <p className="text-xs leading-relaxed text-muted-foreground">
              <InlineCode>&lt;DesignSystem&gt;</InlineCode> memoizes{" "}
              <InlineCode>translateProfile(profile, {`{ scope }`})</InlineCode> and renders React
              19&apos;s native{" "}
              <InlineCode>
                &lt;style href=&quot;amenus-ds-&lt;hash&gt;&quot; precedence=&quot;amenus&quot;&gt;
              </InlineCode>
              . React hoists the sheet into <InlineCode>&lt;head&gt;</InlineCode> during SSR to
              prevent FOUC and deduplicates identical profiles across hydration and sibling trees.
            </p>
          </div>
          <div className="grid gap-(--ui-space-detail) rounded-lg border bg-card p-(--ui-space-section)">
            <p className="text-sm font-semibold text-foreground">
              Pure-CSS dark mode &amp; retina switching
            </p>
            <p className="text-xs leading-relaxed text-muted-foreground">
              <InlineCode>translateProfile()</InlineCode> runs once per profile reference + scope,
              never on theme toggles or window DPI changes. Toggling{" "}
              <InlineCode>html.dark</InlineCode> (or placing <InlineCode>.dark</InlineCode> /{" "}
              <InlineCode>.light</InlineCode> on a scoped host) flips{" "}
              <InlineCode>color-scheme</InlineCode>, <InlineCode>light-dark()</InlineCode>, and{" "}
              <InlineCode>@media (min-resolution: 2dppx)</InlineCode> rules in pure CSS with zero
              JavaScript re-renders.
            </p>
          </div>
        </div>

        <CodeSnippet
          title="Root + nested scoped <DesignSystem> and custom portal wiring"
          code={`import { Popover as PopoverPrimitive } from "@base-ui/react/popover"
import {
  assertValidProfile,
  DesignSystem,
  useDesignSystemPortalContainer,
} from "@amenus/ui/system"
import linearJson from "@amenus/ui/system/profiles/linear.json"
import neutralJson from "@amenus/ui/system/profiles/neutral.json"

assertValidProfile(neutralJson)
assertValidProfile(linearJson)

export function Shell({ children }: { children: React.ReactNode }) {
  return (
    <DesignSystem profile={neutralJson} root>
      {children}
      {/* Isolated nested system: @scope stops Neutral rules at this boundary */}
      <DesignSystem profile={linearJson} scopeId="inspector-panel">
        <InspectorPanel />
      </DesignSystem>
    </DesignSystem>
  )
}

// Custom overlays inherit scoped tokens & @scope rules automatically:
export function CustomPopover({ children }: { children: React.ReactNode }) {
  const portalContainer = useDesignSystemPortalContainer()
  return (
    <PopoverPrimitive.Portal container={portalContainer ?? undefined}>
      {children}
    </PopoverPrimitive.Portal>
  )
}`}
        />
      </Section>

      <Section
        id="cascade-and-tailwind"
        title="Cascade layers, Tailwind utilities & cross-cutting primitives"
        description="Emitted CSS sits cleanly inside standard cascade layers so caller Tailwind utilities always win without !important."
      >
        <ReferenceTable
          headers={["Order", "Layer / mechanism", "What lives here"]}
          rows={[
            [
              "1",
              <InlineCode key="base">@layer base</InlineCode>,
              <>
                Semantic CSS custom properties emitted by{" "}
                <InlineCode>translateProfile()</InlineCode> (<InlineCode>--background</InlineCode>,{" "}
                <InlineCode>--primary</InlineCode>, <InlineCode>--radius</InlineCode>,{" "}
                <InlineCode>--ui-space-*</InlineCode>, <InlineCode>--ui-control*</InlineCode>, dark
                &amp; 2dppx blocks) plus <InlineCode>core.css</InlineCode> base body, border, and
                cursor defaults.
              </>,
            ],
            [
              "2",
              <InlineCode key="theme">@theme inline (core.css)</InlineCode>,
              <>
                Tailwind CSS 4 build-time bridge mapping emitted custom properties to utility tokens
                (<InlineCode>bg-card</InlineCode>, <InlineCode>text-muted-foreground</InlineCode>,{" "}
                <InlineCode>text-control</InlineCode>, <InlineCode>shadow-menu</InlineCode>,{" "}
                <InlineCode>rounded-xl</InlineCode>).
              </>,
            ],
            [
              "3",
              <InlineCode key="comp">@layer components</InlineCode>,
              <>
                Unified component visual rules emitted by{" "}
                <InlineCode>translateProfile()</InlineCode> inside{" "}
                <InlineCode>@scope (&lt;selector&gt;) to ([data-design-system])</InlineCode> for{" "}
                <InlineCode>.ui-button</InlineCode>, <InlineCode>.ui-field</InlineCode>,{" "}
                <InlineCode>.ui-picker</InlineCode>, <InlineCode>.ui-card</InlineCode>,{" "}
                <InlineCode>.ui-action-menu</InlineCode>, and intent ramps.
              </>,
            ],
            [
              "4 (highest)",
              <InlineCode key="util">@layer utilities</InlineCode>,
              <>
                Caller Tailwind CSS 4 utility classes passed via <InlineCode>className</InlineCode>{" "}
                and merged through <InlineCode>cn()</InlineCode>. Beats{" "}
                <InlineCode>@layer components</InlineCode> predictably without{" "}
                <InlineCode>!important</InlineCode>.
              </>,
            ],
          ]}
        />

        <Subsection title="Custom Tailwind merging via cn()">
          <p className="text-muted-foreground">
            Always import <InlineCode>cn</InlineCode> from{" "}
            <InlineCode>@amenus/ui/lib/utils</InlineCode> rather than calling{" "}
            <InlineCode>tailwind-merge</InlineCode> directly. It extends{" "}
            <InlineCode>tailwind-merge</InlineCode> with custom theme groups{" "}
            <InlineCode>text: [&quot;chat&quot;, &quot;control&quot;]</InlineCode> and{" "}
            <InlineCode>
              shadow: [&quot;menu&quot;, &quot;dialog&quot;, &quot;tooltip&quot;,
              &quot;control&quot;, &quot;popup&quot;]
            </InlineCode>{" "}
            so <InlineCode>cn(&quot;text-control text-muted-foreground&quot;)</InlineCode> preserves
            both font size and text color instead of dropping one as a conflicting class.
          </p>
        </Subsection>

        <Subsection title="Reduced motion, cursors & logical RTL">
          <ReferenceTable
            headers={["Primitive", "Contract & emitted behavior"]}
            rows={[
              [
                "Reduced motion",
                <>
                  <InlineCode>translateProfile()</InlineCode> emits{" "}
                  <InlineCode>@media (prefers-reduced-motion: reduce)</InlineCode> inside every
                  scope to disable transitions and animations on <InlineCode>.ui-button</InlineCode>
                  , <InlineCode>.ui-field</InlineCode>, <InlineCode>.ui-picker::after</InlineCode>,{" "}
                  <InlineCode>[data-slot=&quot;native-select-wrapper&quot;]::after</InlineCode>, and{" "}
                  <InlineCode>.ui-action-menu</InlineCode>. Overlays also apply{" "}
                  <InlineCode>motion-reduce:animate-none!</InlineCode> via{" "}
                  <InlineCode>overlayVariants</InlineCode>, and <InlineCode>core.css</InlineCode>{" "}
                  covers toggles, tabs, switches, and interactive rows.
                </>,
              ],
              [
                "Interactive cursor",
                <>
                  Profile JSON declares <InlineCode>interaction.cursor</InlineCode> (emitted as{" "}
                  <InlineCode>--ui-cursor</InlineCode>: <InlineCode>&quot;pointer&quot;</InlineCode>{" "}
                  in Neutral, <InlineCode>&quot;default&quot;</InlineCode> in Linear).{" "}
                  <InlineCode>core.css</InlineCode> applies{" "}
                  <InlineCode>cursor: var(--ui-cursor)</InlineCode> globally to enabled buttons,
                  selects, checkboxes, radios, and switches.
                </>,
              ],
              [
                "Logical RTL properties",
                <>
                  Both emitted translator CSS (<InlineCode>padding-inline</InlineCode>,{" "}
                  <InlineCode>margin-inline-start</InlineCode>,{" "}
                  <InlineCode>inset-inline-end</InlineCode>) and component Tailwind classes (
                  <InlineCode>ps-</InlineCode>, <InlineCode>pe-</InlineCode>,{" "}
                  <InlineCode>ms-</InlineCode>, <InlineCode>me-</InlineCode>,{" "}
                  <InlineCode>rounded-s-</InlineCode>, <InlineCode>rounded-e-</InlineCode>) use
                  logical directions paired with Base UI <InlineCode>DirectionProvider</InlineCode>.
                </>,
              ],
            ]}
          />
        </Subsection>
      </Section>
    </>
  )
}

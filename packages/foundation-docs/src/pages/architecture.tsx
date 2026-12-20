import { useId, useMemo, useState } from "react"
import { Badge } from "@amenus/ui/components/badge"
import { Button } from "@amenus/ui/components/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@amenus/ui/components/card"
import { Input } from "@amenus/ui/components/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@amenus/ui/components/select"
import { systemParts, type PartNumber } from "@amenus/ui/lib/foundation-meta"
import { ArrowRight, Layers, Plus } from "@amenus/ui/lib/icons"
import {
  assertValidProfile,
  DesignSystem,
  resolveProfile,
  translateProfile,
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

type TracerProfileId = "neutral" | "linear"

const tracerProfiles: Record<TracerProfileId, Profile> = {
  neutral: neutralJson,
  linear: linearJson,
}

const part3ComponentSnippet = `// Part 3 components never read profile names or branch on themes.
// Base UI owns behavior; recipe hooks map semantic props to .ui-* classes.

<Card>
  <CardHeader>
    <CardTitle>Release target</CardTitle>
    <CardDescription>Same JSX renders ring or raised frames.</CardDescription>
  </CardHeader>
  <CardContent className="grid gap-(--ui-space-inline)">
    <Input aria-label="Release tag" defaultValue="v2.4.0" />
    <Select defaultValue="prod">
      <SelectTrigger className="w-full"><SelectValue /></SelectTrigger>
      {/* SelectContent portals via useDesignSystemPortalContainer() */}
      <SelectContent>
        <SelectItem value="prod">Production</SelectItem>
        <SelectItem value="staging">Staging</SelectItem>
      </SelectContent>
    </Select>
  </CardContent>
  <CardFooter className="justify-end gap-(--ui-space-inline)">
    <Button variant="outline" radiusRole="picker">Preview</Button>
    <Button variant="solid"><Plus /> Deploy</Button>
  </CardFooter>
</Card>`

function formatPart1Json(profile: Profile): string {
  const excerpt: Record<string, unknown> = {
    $schema: profile.$schema,
    version: profile.version,
    id: profile.id,
    name: profile.name,
    fonts: profile.fonts,
  }

  if (profile.defs) {
    const pickedDefs: Record<string, unknown> = {}
    for (const key of [
      "thinPixel",
      "raisedBackground",
      "raisedBorder",
      "raisedControl",
      "raisedControlBorder",
    ]) {
      if (key in profile.defs) pickedDefs[key] = profile.defs[key]
    }
    excerpt.defs = pickedDefs
  }

  excerpt.color = {
    primary: profile.color.primary,
    primaryHover: profile.color.primaryHover,
    ring: profile.color.ring,
  }
  excerpt.radius = {
    control: profile.radius.control,
    action: profile.radius.action,
    secondaryControls: profile.radius.secondaryControls,
    compactControls: profile.radius.compactControls,
  }
  excerpt.components = {
    card: { frame: profile.components.card.frame },
    picker: {
      frame: profile.components.picker.frame,
      caret: profile.components.picker.caret,
    },
  }

  return JSON.stringify(excerpt, null, 2)
}

function extractCssLine(css: string, needle: string): string | null {
  const line = css
    .split("\n")
    .map((entry) => entry.trim())
    .find((entry) => entry.includes(needle))
  return line ?? null
}

function extractCssBlock(css: string, headerNeedle: string): string[] {
  const lines = css.split("\n")
  const start = lines.findIndex((entry) => entry.trim().startsWith(headerNeedle))
  if (start === -1) return []
  const block: string[] = []
  let depth = 0
  for (let i = start; i < lines.length; i++) {
    const trimmed = lines[i]!.trim()
    if (!trimmed) continue
    block.push(trimmed)
    for (const ch of trimmed) {
      if (ch === "{") depth++
      else if (ch === "}") depth--
    }
    if (depth <= 0) break
  }
  return block
}

function formatPart2Output(profile: Profile, css: string): string {
  const resolved = resolveProfile(profile, false)
  const light1x = resolved.light["1x"]
  const dark1x = resolved.dark["1x"]
  const light2x = resolved.light["2x"]

  const cardStroke1x =
    light1x.components.card.frame.mode === "raised"
      ? light1x.components.card.frame.strokeWidth
      : light1x.components.card.frame.ringWidth
  const cardStroke2x =
    light2x.components.card.frame.mode === "raised"
      ? light2x.components.card.frame.strokeWidth
      : light2x.components.card.frame.ringWidth

  const baseVars = [
    extractCssLine(css, "--primary:"),
    extractCssLine(css, "--primary-hover:"),
    extractCssLine(css, "--ui-action-radius:"),
    extractCssLine(css, "--ui-picker-radius:"),
  ].filter((line): line is string => line !== null)

  const hasRetinaMedia = css.includes("@media (min-resolution: 2dppx)")
  const scopeHeader =
    extractCssLine(css, '@scope ([data-design-system="docs-arch-tracer"])') ??
    '@scope ([data-design-system="docs-arch-tracer"]) to ([data-design-system]) {'
  const cardBlock = extractCssBlock(css, ".ui-card {")
  const formattedCardBlock = cardBlock.length
    ? cardBlock.map((line, index) =>
        index === 0 || index === cardBlock.length - 1 ? `      ${line}` : `        ${line}`,
      )
    : ["      .ui-card { /* card.frame visual rules */ }"]

  return [
    `/* 1. resolveProfile(${profile.id}) — 4-quadrant evaluation */`,
    `// light 1x primary:       ${light1x.color.primary}`,
    `// dark  1x primary:       ${dark1x.color.primary}`,
    `// light 1x action radius: ${light1x.radius.action}`,
    `// card.frame.mode:        ${light1x.components.card.frame.mode} (1x: ${cardStroke1x} · 2x: ${cardStroke2x})`,
    `// picker.frame.mode:      ${light1x.components.picker.frame.mode} · caret: ${light1x.components.picker.caret.layout}`,
    "",
    `/* 2. translateProfile(${profile.id}, { scope: "docs-arch-tracer" }) — live CSS excerpt */`,
    "@layer amenus {",
    '  [data-design-system="docs-arch-tracer"] {',
    ...baseVars.map((line) => `    ${line}`),
    "  }",
    hasRetinaMedia
      ? "  @media (min-resolution: 2dppx) { /* emits 2x hairline overrides only where 2x != 1x */ }"
      : "  /* No @media (min-resolution: 2dppx) needed: 1x and 2x quadrants are identical */",
    "}",
    "@layer amenus {",
    `  ${scopeHeader}`,
    '    :scope[data-design-system="docs-arch-tracer"] {',
    ...formattedCardBlock,
    "    }",
    "  }",
    "}",
  ].join("\n")
}

function ThreePartTracer() {
  const tagId = useId()
  const envId = useId()
  const [profileId, setProfileId] = useState<TracerProfileId>("neutral")
  const [activePart, setActivePart] = useState<PartNumber>(1)
  const [env, setEnv] = useState<string>("prod")

  const activeProfile = tracerProfiles[profileId]

  const liveTranslation = useMemo(() => {
    const css = translateProfile(activeProfile, { scope: "docs-arch-tracer", validate: false })
    const part1 = formatPart1Json(activeProfile)
    const part2 = formatPart2Output(activeProfile, css)
    const sizeKb = (css.length / 1024).toFixed(1)
    const lineCount = css.split("\n").length
    return { part1, part2, sizeKb, lineCount }
  }, [activeProfile])

  const activePartMeta = systemParts.find((item) => item.number === activePart) ?? systemParts[0]!

  const snippetByPart: Record<PartNumber, { title: string; file: string; code: string }> = {
    1: {
      title: `Part 1 · ${activeProfile.id}.json (live excerpt)`,
      file: `packages/ui/src/system/profiles/${activeProfile.id}.json`,
      code: liveTranslation.part1,
    },
    2: {
      title: `Part 2 · resolveProfile() + policies + translateProfile() (${liveTranslation.sizeKb} KB · ${liveTranslation.lineCount} lines)`,
      file: "packages/ui/src/system/{schema,resolve,policies,translate,design-system}.ts",
      code: liveTranslation.part2,
    },
    3: {
      title: "Part 3 · Profile-agnostic Base UI + .ui-* hooks",
      file: "packages/ui/src/components/{button,input,select,card}.tsx",
      code: part3ComponentSnippet,
    },
  }

  const currentSnippet = snippetByPart[activePart]

  return (
    <div className="grid w-full gap-(--ui-space-section)">
      <div className="flex flex-wrap items-center justify-between gap-(--ui-space-inline)">
        <div role="tablist" aria-label="Inspect architecture part" className="flex flex-wrap gap-1">
          {systemParts.map((part) => (
            <Button
              key={part.number}
              id={`arch-tab-${part.number}`}
              type="button"
              role="tab"
              size="sm"
              aria-selected={activePart === part.number}
              aria-controls={`arch-panel-${part.number}`}
              variant={activePart === part.number ? "solid" : "outline"}
              onClick={() => setActivePart(part.number)}
            >
              Part {part.number} · {part.title}
            </Button>
          ))}
        </div>

        <fieldset className="m-0 flex items-center gap-1 border-0 p-0">
          <legend className="sr-only">Active preview profile</legend>
          {(["neutral", "linear"] as const).map((id) => (
            <Button
              key={id}
              type="button"
              size="xs"
              variant={profileId === id ? "soft" : "ghost"}
              aria-pressed={profileId === id}
              onClick={() => setProfileId(id)}
            >
              {tracerProfiles[id].name}
            </Button>
          ))}
        </fieldset>
      </div>

      <DesignSystem
        profile={activeProfile}
        scopeId="docs-arch-tracer"
        className="grid w-full place-items-center rounded-lg border bg-background p-(--ui-space-section) text-foreground"
      >
        <Card className="w-full max-w-md">
          <CardHeader>
            <CardTitle>Release target</CardTitle>
            <CardDescription>
              Card ({activeProfile.components.card.frame.mode}), Input (
              {activeProfile.components.field.frame.mode}), Select (
              {activeProfile.components.picker.frame.mode}), and Button inside{" "}
              <InlineCode>scopeId=&quot;docs-arch-tracer&quot;</InlineCode>.
            </CardDescription>
          </CardHeader>
          <CardContent className="grid gap-(--ui-space-inline) sm:grid-cols-2">
            <div className="grid gap-(--ui-space-detail)">
              <label htmlFor={tagId} className="text-xs font-medium text-muted-foreground">
                Release tag
              </label>
              <Input id={tagId} defaultValue="v2.4.0" />
            </div>
            <div className="grid gap-(--ui-space-detail)">
              <label htmlFor={envId} className="text-xs font-medium text-muted-foreground">
                Environment
              </label>
              <Select
                value={env}
                onValueChange={(next) => {
                  if (next) setEnv(next)
                }}
              >
                <SelectTrigger id={envId} className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="prod">Production</SelectItem>
                  <SelectItem value="staging">Staging</SelectItem>
                  <SelectItem value="preview">Preview</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardContent>
          <CardFooter className="mt-(--ui-space-group) justify-between">
            <output className="font-mono text-xs text-muted-foreground">
              {activeProfile.id} · {liveTranslation.sizeKb} KB CSS
            </output>
            <div className="flex items-center gap-(--ui-space-inline)">
              <Button type="button" variant="outline" radiusRole="picker">
                Preview
              </Button>
              <Button type="button" variant="solid">
                <Plus />
                Deploy
              </Button>
            </div>
          </CardFooter>
        </Card>
      </DesignSystem>

      <div
        id={`arch-panel-${activePart}`}
        role="tabpanel"
        aria-labelledby={`arch-tab-${activePart}`}
        className="grid gap-(--ui-space-inline)"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-sm font-semibold text-foreground">
            Part {activePartMeta.number} · {activePartMeta.title}
          </p>
          <InlineCode>{currentSnippet.file}</InlineCode>
        </div>
        <p className="text-xs leading-relaxed text-muted-foreground">{activePartMeta.summary}</p>
        <CodeSnippet title={currentSnippet.title} code={currentSnippet.code} />
      </div>
    </div>
  )
}

export function ArchitecturePage() {
  return (
    <>
      <Section
        id="three-part-model"
        title="From profile values to components"
        description="Profile JSON supplies values, typed recipes bind them to slots and states, and React components expose the hooks that generated CSS matches."
      >
        <p className="text-muted-foreground">
          <strong className="font-medium text-foreground">
            Profile values → typed recipe bindings → generated CSS → component hooks.
          </strong>{" "}
          React decides what a control does and marks its slot, variant, and state. The recipe
          decides which visual properties those hooks control. The compiler builds shared CSS and
          the translator emits profile-scoped refinements by calling recipe renderers. Neither
          generated stylesheet is a second authoring location.
        </p>

        <Callout title="One authoring path, not three competing styling systems">
          <p>
            Under <InlineCode>packages/ui/src/system/recipes/</InlineCode>, family recipes and
            shared declarations own the bindings. <InlineCode>hooks.ts</InlineCode> selects markers;
            it does not paint components. Shared component code must not read shared tokens directly
            or via Tailwind aliases. A component may read its own token, such as Sidebar width.
            Application layout utilities and instance values such as chart colors are separate.
          </p>
        </Callout>

        <div className="grid gap-(--ui-space-inline)">
          {systemParts.map((part, index) => (
            <div key={part.id} className="grid gap-(--ui-space-inline)">
              <div className="grid gap-(--ui-space-inline) rounded-lg border bg-card p-(--ui-space-section)">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-(--ui-space-inline)">
                    <span className="grid size-6 place-items-center rounded-md bg-primary font-mono text-xs font-semibold text-primary-foreground">
                      {part.number}
                    </span>
                    <h3 className="text-sm font-semibold text-foreground">{part.title}</h3>
                  </div>
                  <Badge variant="soft" intent="neutral">
                    {part.runtimeRole}
                  </Badge>
                </div>
                <p className="text-xs leading-relaxed text-muted-foreground">{part.summary}</p>
                <ul className="grid list-disc gap-1 ps-4 text-xs text-muted-foreground">
                  {part.owns.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
                <div className="flex flex-wrap items-center gap-(--ui-space-tight) pt-1">
                  {part.sourcePaths.map((path) => (
                    <InlineCode key={path}>{path}</InlineCode>
                  ))}
                </div>
              </div>
              {index < systemParts.length - 1 && (
                <div
                  aria-hidden="true"
                  className="flex items-center justify-center gap-1 text-xs text-muted-foreground"
                >
                  <ArrowRight className="size-3.5 rotate-90" />
                  <span>
                    {part.number === 1
                      ? "validated & resolved by Part 2"
                      : "emits @layer amenus for Part 3"}
                  </span>
                </div>
              )}
            </div>
          ))}
        </div>
      </Section>

      <Section
        id="trace-a-control"
        title="Trace a control"
        description="Toggle between Neutral and Linear while stepping across Parts 1, 2, and 3 to inspect the exact Profile JSON, live translateProfile() output, and unchanged Base UI JSX."
      >
        <Callout title="Follow one property: a soft Button’s hover fill">
          <p>
            Set <InlineCode>components.button.appearance.softHoverFill</InlineCode> in Profile JSON.{" "}
            <InlineCode>renderProfileButton()</InlineCode> in{" "}
            <InlineCode>recipes/button.ts</InlineCode> binds it to the soft Button’s hover and
            expanded selectors. The translator emits that rule in the active scope;{" "}
            <InlineCode>&lt;Button variant="soft"&gt;</InlineCode> supplies the hook. This is the
            fallback fill when an explicit intent does not supply its own highlight.
          </p>
        </Callout>
        <Example
          title="Live Profile, CSS & Component Tracer"
          caption="Notice how Neutral uses bordered pickers and ring cards while Linear switches to painted pickers, reserved carets, raised cards, hairline 2x strokes, and pill action buttons — without altering a single line of JSX."
          align="stretch"
        >
          <ThreePartTracer />
        </Example>
      </Section>

      <Section
        id="why-json-zero-defaults"
        title="Why zero extends & defaults"
        description="Four architectural pillars let one component tree faithfully recreate mature product systems like Linear without fallback CSS or hidden overrides."
      >
        <div className="grid grid-cols-1 gap-(--ui-space-inline) @lg:grid-cols-2">
          <div className="grid content-start gap-(--ui-space-detail) rounded-lg border p-(--ui-space-section)">
            <p className="text-sm font-semibold text-foreground">1. Total discriminated unions</p>
            <p className="text-xs leading-relaxed text-muted-foreground">
              Every structural visual choice is a required discriminated union —{" "}
              <InlineCode>picker.frame</InlineCode> (<InlineCode>border</InlineCode> |{" "}
              <InlineCode>painted</InlineCode>), <InlineCode>field.frame</InlineCode> (
              <InlineCode>border</InlineCode> | <InlineCode>inset</InlineCode>),{" "}
              <InlineCode>card.frame</InlineCode> (<InlineCode>ring</InlineCode> |{" "}
              <InlineCode>raised</InlineCode>), and <InlineCode>actionMenu.motion</InlineCode> (
              <InlineCode>animate</InlineCode> | <InlineCode>scaleFade</InlineCode>). Omitting a
              field is a schema error rather than a silent fallback to hidden CSS.
            </p>
          </div>
          <div className="grid content-start gap-(--ui-space-detail) rounded-lg border p-(--ui-space-section)">
            <p className="text-sm font-semibold text-foreground">
              2. Zero extends &amp; nested @scope isolation
            </p>
            <p className="text-xs leading-relaxed text-muted-foreground">
              <InlineCode>neutral.json</InlineCode> and <InlineCode>linear.json</InlineCode> are
              equal peers implementing the exact same schema, so editing Neutral can never break
              Linear. The Translator wraps component rules in{" "}
              <InlineCode>@scope (...) to ([data-design-system])</InlineCode>, stopping ancestor
              styles cleanly at any nested <InlineCode>&lt;DesignSystem&gt;</InlineCode> boundary
              regardless of stylesheet insertion order.
            </p>
          </div>
          <div className="grid content-start gap-(--ui-space-detail) rounded-lg border p-(--ui-space-section)">
            <p className="text-sm font-semibold text-foreground">
              3. 4-quadrant modes &amp; profile-local defs
            </p>
            <p className="text-xs leading-relaxed text-muted-foreground">
              Every adaptive token co-locates its{" "}
              <InlineCode>(light | dark) × (1x | 2x)</InlineCode> variants right where it is
              declared, emitting native <InlineCode>light-dark()</InlineCode> and{" "}
              <InlineCode>@media (min-resolution: 2dppx)</InlineCode> rules once per profile.
              Optional top-level <InlineCode>defs</InlineCode> store private primitives like{" "}
              <InlineCode>thinPixel</InlineCode> or <InlineCode>raisedBorder</InlineCode> without
              polluting public CSS variables.
            </p>
          </div>
          <div className="grid content-start gap-(--ui-space-detail) rounded-lg border p-(--ui-space-section)">
            <p className="text-sm font-semibold text-foreground">
              4. Pure-JSON links &amp; structured expressions
            </p>
            <p className="text-xs leading-relaxed text-muted-foreground">
              Intra-profile <InlineCode>&#123;path&#125;</InlineCode> links (such as{" "}
              <InlineCode>&quot;&#123;color.primary&#125;&quot;</InlineCode> or{" "}
              <InlineCode>&quot;&#123;defs.thinPixel&#125;&quot;</InlineCode>) and closed AST
              expressions (<InlineCode>mix</InlineCode>, <InlineCode>alpha</InlineCode>,{" "}
              <InlineCode>calc</InlineCode>) resolve per quadrant into native{" "}
              <InlineCode>color-mix(in oklab, ...)</InlineCode> and <InlineCode>calc()</InlineCode>{" "}
              — keeping profiles 100% pure JSON with zero embedded CSS syntax.
            </p>
          </div>
        </div>
      </Section>

      <Section
        id="where-decisions-live"
        title="Where decisions live"
        description="Use this ownership matrix to decide whether a change belongs in a Profile JSON, the Translator, a Base UI component, or your application code."
      >
        <ReferenceTable
          headers={["Need", "Belongs in", "Mechanism"]}
          rows={[
            [
              "Author a new visual language or clone a product UI",
              "Part 1 · Profile JSON",
              <>
                Create a complete, standalone <InlineCode>*.json</InlineCode> implementing{" "}
                <InlineCode>Profile</InlineCode> with{" "}
                <InlineCode>$schema: &quot;../profile.schema.json&quot;</InlineCode> (zero{" "}
                <InlineCode>extends</InlineCode>).
              </>,
            ],
            [
              "Customize brand colors, radii, or spacing in an app",
              "Part 1 · App JSON",
              <>
                Patch an existing profile with <InlineCode>withTokens(neutral, ...)</InlineCode> and
                mount it in{" "}
                <InlineCode>&lt;DesignSystem profile=&#123;...&#125; root&gt;</InlineCode>.
              </>,
            ],
            [
              "Add a profile field or visual mode",
              "Part 2 · Translator",
              <>
                Update <InlineCode>types.ts</InlineCode>, <InlineCode>schema.ts</InlineCode>, and{" "}
                <InlineCode>translate.ts</InlineCode>, regenerate{" "}
                <InlineCode>profile.schema.json</InlineCode>, and populate the field in all
                profiles. Bind shared token values to component CSS in the typed recipe.
              </>,
            ],
            [
              "Change a shared component’s visual binding",
              "Typed recipe",
              <>
                Edit the owning family under <InlineCode>system/recipes/</InlineCode>. Keep shared
                declarations in <InlineCode>recipes/shared.ts</InlineCode> and regenerate CSS
                instead of editing generated files or adding a token utility in JSX.
              </>,
            ],
            [
              "Add keyboard navigation, ARIA roles, or portals",
              "Part 3 · Components",
              <>
                Wrap a Base UI primitive in <InlineCode>packages/ui/src/components/</InlineCode>{" "}
                with <InlineCode>data-slot</InlineCode>, <InlineCode>recipes/hooks.ts</InlineCode>{" "}
                class-selection helpers, and{" "}
                <InlineCode>useDesignSystemPortalContainer()</InlineCode>.
              </>,
            ],
            [
              "Assemble components into a screen or product flow",
              "Blocks / App",
              <>
                Compose Part 3 primitives with Tailwind layout utilities (
                <InlineCode>grid</InlineCode>, <InlineCode>flex</InlineCode>,{" "}
                <InlineCode>gap-(--ui-space-*)</InlineCode>) and{" "}
                <InlineCode>@theme inline</InlineCode> classes — never branch on profile names.
              </>,
            ],
          ]}
        />

        <Subsection title="Automated validation invariants">
          <Callout title="Enforced by validateProfile() and Draft 2020-12 profile.schema.json">
            <p>
              With zero external runtime dependencies, <InlineCode>validateProfile()</InlineCode>{" "}
              (and <InlineCode>assertValidProfile()</InlineCode>) verifies every profile against the
              same grammar exported by <InlineCode>generateJsonSchema()</InlineCode> into{" "}
              <InlineCode>packages/ui/src/system/profile.schema.json</InlineCode> (Draft 2020-12):
            </p>
            <ul className="grid list-disc gap-1 ps-4 text-xs">
              <li>
                <strong className="font-medium text-foreground">
                  Required keys &amp; closed schema:
                </strong>{" "}
                every required field must be present, and unknown keys anywhere outside{" "}
                <InlineCode>defs</InlineCode> fail validation.
              </li>
              <li>
                <strong className="font-medium text-foreground">
                  Total discriminated unions &amp; adaptive pairs:
                </strong>{" "}
                union tags (<InlineCode>mode</InlineCode>, <InlineCode>layout</InlineCode>,{" "}
                <InlineCode>alignment</InlineCode>) enforce branch-specific fields, and partial{" "}
                <InlineCode>&#123; light &#125;</InlineCode> or{" "}
                <InlineCode>&#123; &quot;1x&quot; &#125;</InlineCode> objects are rejected.
              </li>
              <li>
                <strong className="font-medium text-foreground">
                  Link resolution, cycle detection &amp; unused defs:
                </strong>{" "}
                every <InlineCode>&#123;path&#125;</InlineCode> link must target a real path without
                cycles, and every key in <InlineCode>defs</InlineCode> must be referenced at least
                once.
              </li>
              <li>
                <strong className="font-medium text-foreground">Raw CSS syntax rejection:</strong>{" "}
                string leaves forbid <InlineCode>--*</InlineCode>, <InlineCode>var(</InlineCode>,{" "}
                <InlineCode>light-dark(</InlineCode>, <InlineCode>color-mix(</InlineCode>,{" "}
                <InlineCode>calc(</InlineCode>, <InlineCode>url(</InlineCode>, braces, semicolons,
                comments, and <InlineCode>!important</InlineCode>.
              </li>
            </ul>
          </Callout>
        </Subsection>

        <div className="flex items-center gap-(--ui-space-inline) text-xs text-muted-foreground">
          <Layers className="size-4 shrink-0" />
          <span>
            Next: see how <InlineCode>withTokens()</InlineCode>, adaptive modes, expressions, and
            scoped portals work in detail in{" "}
            <strong className="font-medium text-foreground">Styling &amp; customization</strong>.
          </span>
        </div>
      </Section>
    </>
  )
}

import { useId, useState } from "react"
import { Badge } from "@amenus/ui/components/badge"
import { Button } from "@amenus/ui/components/button"
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@amenus/ui/components/card"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuTrigger,
} from "@amenus/ui/components/dropdown-menu"
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@amenus/ui/components/field"
import { Input } from "@amenus/ui/components/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@amenus/ui/components/select"
import { systemParts } from "@amenus/ui/lib/foundation-meta"
import { Archive, Check, Copy, MoreHorizontal, Plus, Share } from "@amenus/ui/lib/icons"
import { assertValidProfile, DesignSystem, withTokens, type Profile } from "@amenus/ui/system"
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
} from "../parts"

assertValidProfile(neutralJson)
assertValidProfile(linearJson)

const tealPillProfile: Profile = withTokens(neutralJson, {
  id: "teal-pill",
  name: "Teal Pill",
  color: {
    primary: { light: "#0f766e", dark: "#2dd4bf" },
    primaryForeground: { light: "#ffffff", dark: "#042f2e" },
    ring: "{color.primary}",
  },
  radius: {
    action: "9999px",
  },
})

type DemoPresetId = "neutral" | "linear" | "teal-pill"

const demoPresets: readonly {
  readonly id: DemoPresetId
  readonly label: string
  readonly profile: Profile
}[] = [
  { id: "neutral", label: "Neutral", profile: neutralJson },
  { id: "linear", label: "Linear", profile: linearJson },
  { id: "teal-pill", label: "Teal Pill (withTokens)", profile: tealPillProfile },
]

function WorkspaceSettings() {
  const nameId = useId()
  const regionId = useId()
  const [projectName, setProjectName] = useState("Atlas")
  const [region, setRegion] = useState<string>("us-east")
  const [error, setError] = useState<string | null>(null)
  const [statusMessage, setStatusMessage] = useState<string>("Atlas · US East")

  const regions: Record<string, string> = {
    "us-east": "US East",
    "eu-central": "EU Central",
    "ap-northeast": "AP Northeast",
  }

  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle>Workspace settings</CardTitle>
        <CardDescription>
          Built with Card, Input, Select, Button, Badge, and DropdownMenu.
        </CardDescription>
        <CardAction className="flex items-center gap-(--ui-space-tight)">
          <Badge variant="soft" intent={error ? "danger" : "success"}>
            {error ? "Action needed" : "Synced"}
          </Badge>
          <DropdownMenu>
            <DropdownMenuTrigger
              render={
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  iconOnly
                  aria-label="Workspace actions"
                />
              }
            >
              <MoreHorizontal />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuGroup>
                <DropdownMenuLabel>Workspace</DropdownMenuLabel>
                <DropdownMenuItem
                  onClick={() => setStatusMessage(`Duplicated "${projectName.trim() || "Atlas"}"`)}
                >
                  <Copy />
                  Duplicate
                  <DropdownMenuShortcut>⌘D</DropdownMenuShortcut>
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => setStatusMessage("Copied invite link")}>
                  <Share />
                  Copy invite link
                </DropdownMenuItem>
              </DropdownMenuGroup>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                variant="destructive"
                onClick={() => setStatusMessage("Archive requested")}
              >
                <Archive />
                Archive workspace
                <DropdownMenuShortcut>⌘⇧A</DropdownMenuShortcut>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </CardAction>
      </CardHeader>
      <form
        noValidate
        onSubmit={(event) => {
          event.preventDefault()
          const trimmed = projectName.trim()
          if (!trimmed) {
            setError("Enter a workspace name before saving.")
            return
          }
          setError(null)
          setStatusMessage(`${trimmed} · ${regions[region] ?? region}`)
        }}
      >
        <CardContent>
          <FieldGroup>
            <Field data-invalid={Boolean(error) || undefined}>
              <FieldLabel htmlFor={nameId}>Workspace name</FieldLabel>
              <Input
                id={nameId}
                value={projectName}
                aria-invalid={Boolean(error)}
                aria-describedby={error ? `${nameId}-err` : `${nameId}-help`}
                placeholder="e.g. Atlas"
                onChange={(event) => {
                  setProjectName(event.target.value)
                  if (error) setError(null)
                }}
              />
              {error ? (
                <FieldError id={`${nameId}-err`}>{error}</FieldError>
              ) : (
                <FieldDescription id={`${nameId}-help`}>
                  Clear the field and click Save to verify inline validation across profiles.
                </FieldDescription>
              )}
            </Field>
            <Field>
              <FieldLabel htmlFor={regionId}>Primary region</FieldLabel>
              <Select
                value={region}
                onValueChange={(next) => {
                  if (next) setRegion(next)
                }}
              >
                <SelectTrigger id={regionId} className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="us-east">US East</SelectItem>
                  <SelectItem value="eu-central">EU Central</SelectItem>
                  <SelectItem value="ap-northeast">AP Northeast</SelectItem>
                </SelectContent>
              </Select>
            </Field>
          </FieldGroup>
        </CardContent>
        <CardFooter className="mt-(--ui-space-section) justify-between">
          <output className="truncate text-xs text-muted-foreground">{statusMessage}</output>
          <div className="flex shrink-0 items-center gap-(--ui-space-inline)">
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                setProjectName("Atlas")
                setRegion("us-east")
                setError(null)
                setStatusMessage("Atlas · US East")
              }}
            >
              Reset
            </Button>
            <Button type="submit" variant="solid">
              <Check />
              Save
            </Button>
          </div>
        </CardFooter>
      </form>
    </Card>
  )
}

const firstScreenCode = `import { useId, useState } from "react"
import { Badge } from "@amenus/ui/components/badge"
import { Button } from "@amenus/ui/components/button"
import { Card, CardAction, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@amenus/ui/components/card"
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuGroup, DropdownMenuItem,
  DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuShortcut, DropdownMenuTrigger,
} from "@amenus/ui/components/dropdown-menu"
import { Field, FieldError, FieldGroup, FieldLabel } from "@amenus/ui/components/field"
import { Input } from "@amenus/ui/components/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@amenus/ui/components/select"
import { Archive, Check, Copy, MoreHorizontal } from "@amenus/ui/lib/icons"

export function WorkspaceSettings() {
  const nameId = useId()
  const regionId = useId()
  const [name, setName] = useState("Atlas")
  const [region, setRegion] = useState("us-east")
  const [error, setError] = useState<string | null>(null)

  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle>Workspace settings</CardTitle>
        <CardDescription>Adapts automatically to the active Profile JSON.</CardDescription>
        <CardAction className="flex items-center gap-(--ui-space-tight)">
          <Badge variant="soft" intent={error ? "danger" : "success"}>
            {error ? "Action needed" : "Synced"}
          </Badge>
          <DropdownMenu>
            <DropdownMenuTrigger
              render={<Button type="button" size="sm" variant="outline" iconOnly aria-label="Workspace actions" />}
            >
              <MoreHorizontal />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuGroup>
                <DropdownMenuLabel>Workspace</DropdownMenuLabel>
                <DropdownMenuItem>
                  <Copy /> Duplicate <DropdownMenuShortcut>⌘D</DropdownMenuShortcut>
                </DropdownMenuItem>
              </DropdownMenuGroup>
              <DropdownMenuSeparator />
              <DropdownMenuItem variant="destructive">
                <Archive /> Archive workspace
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </CardAction>
      </CardHeader>
      <form
        noValidate
        onSubmit={(event) => {
          event.preventDefault()
          setError(name.trim() ? null : "Enter a workspace name before saving.")
        }}
      >
        <CardContent>
          <FieldGroup>
            <Field data-invalid={Boolean(error) || undefined}>
              <FieldLabel htmlFor={nameId}>Workspace name</FieldLabel>
              <Input
                id={nameId}
                value={name}
                aria-invalid={Boolean(error)}
                onChange={(event) => { setName(event.target.value); setError(null) }}
              />
              {error && <FieldError>{error}</FieldError>}
            </Field>
            <Field>
              <FieldLabel htmlFor={regionId}>Primary region</FieldLabel>
              <Select value={region} onValueChange={(next) => next && setRegion(next)}>
                <SelectTrigger id={regionId} className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="us-east">US East</SelectItem>
                  <SelectItem value="eu-central">EU Central</SelectItem>
                  <SelectItem value="ap-northeast">AP Northeast</SelectItem>
                </SelectContent>
              </Select>
            </Field>
          </FieldGroup>
        </CardContent>
        <CardFooter className="mt-(--ui-space-section) justify-end gap-(--ui-space-inline)">
          <Button type="submit" variant="solid">
            <Check />
            Save
          </Button>
        </CardFooter>
      </form>
    </Card>
  )
}`

export function GettingStartedPage() {
  const [preset, setPreset] = useState<DemoPresetId>("neutral")
  const activePreset = demoPresets.find((entry) => entry.id === preset) ?? demoPresets[0]!

  return (
    <>
      <Section
        id="what-is-amenus"
        title="What Amenus UI is"
        description="Amenus UI is a React 19, Base UI, and Tailwind CSS 4 design system powered by a 3-part pure-JSON Profile architecture — one component tree can adopt radically different visual languages without changing JSX."
      >
        <p className="text-muted-foreground">
          A design system in Amenus is a single complete JSON document with{" "}
          <strong className="font-medium text-foreground">zero extends</strong>,{" "}
          <strong className="font-medium text-foreground">zero hidden defaults</strong>, and{" "}
          <strong className="font-medium text-foreground">zero CSS syntax</strong> inside profile
          files. A zero-dependency TypeScript validator and translator converts any profile into
          layered CSS at runtime or during SSR, so both <InlineCode>@amenus/ui</InlineCode>{" "}
          npm/workspace installs and shadcn copy-paste consumers run the exact same engine out of
          the box.
        </p>

        <div className="grid grid-cols-1 gap-(--ui-space-inline) @lg:grid-cols-3">
          {systemParts.map((part) => (
            <div
              key={part.id}
              className="grid content-start gap-(--ui-space-detail) rounded-lg border bg-card p-(--ui-space-section)"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-xs text-muted-foreground">Part {part.number}</span>
                <Badge variant="outline" intent="neutral">
                  {part.id}
                </Badge>
              </div>
              <p className="font-semibold text-foreground">{part.title}</p>
              <p className="font-mono text-[0.7rem] text-muted-foreground">{part.runtimeRole}</p>
              <p className="text-xs leading-relaxed text-muted-foreground">{part.summary}</p>
            </div>
          ))}
        </div>
      </Section>

      <Section
        id="quick-start"
        title="Quick start"
        description="Install the package, bridge Tailwind @theme inline aliases, mount a validated Profile JSON with <DesignSystem>, and customize your brand in JSON."
      >
        <StepList>
          <Step number={1} title="Install @amenus/ui or pull via shadcn registry">
            <p className="text-muted-foreground">
              Inside this monorepo, depend on <InlineCode>@amenus/ui</InlineCode> directly to import
              the zero-dependency <InlineCode>@amenus/ui/system</InlineCode> runtime, shipped
              profiles (<InlineCode>neutral.json</InlineCode>, <InlineCode>linear.json</InlineCode>
              ), and Base UI components. Requires Node.js 22.13+ and React 19.
            </p>
            <CodeSnippet
              title="package.json (workspace app)"
              code={`{
  "dependencies": {
    "@amenus/ui": "workspace:*",
    "react": "^19.0.0",
    "react-dom": "^19.0.0"
  }
}`}
            />
            <p className="text-xs text-muted-foreground">
              Installing into an external shadcn project instead? Pull copy-paste primitives from
              the local Studio registry — they share the exact same pure-JSON runtime with zero
              extra validation packages:
            </p>
            <CodeSnippet
              title="External shadcn consumer"
              code={`pnpm dlx shadcn@latest add http://localhost:3000/r/amenus-core.json
pnpm dlx shadcn@latest add http://localhost:3000/r/status-badge.json`}
            />
          </Step>

          <Step number={2} title="Wire the Tailwind @theme inline bridge and opt-in fonts">
            <p className="text-muted-foreground">
              Tailwind stays in charge of layout utilities and{" "}
              <InlineCode>@theme inline</InlineCode> aliases (<InlineCode>bg-card</InlineCode>,{" "}
              <InlineCode>text-muted-foreground</InlineCode>,{" "}
              <InlineCode>gap-(--ui-space-section)</InlineCode>), while{" "}
              <InlineCode>&lt;DesignSystem&gt;</InlineCode> supplies the semantic custom properties
              and component rules. Import <InlineCode>@amenus/ui/core.css</InlineCode> once for the{" "}
              <InlineCode>@theme inline</InlineCode> bridge, scan your own source tree with{" "}
              <InlineCode>@source</InlineCode>, and opt into bundled variable fonts only if your app
              needs them.
            </p>
            <CodeSnippet
              title="src/index.css"
              code={`/* Tailwind CSS 4 + @theme inline bridge to emitted Profile variables */
@import "@amenus/ui/core.css";

/* Opt-in variable fonts (e.g. required by linear.json's fonts: ["inter"]) */
@import "@amenus/ui/fonts/inter.css";

/* Scan your application's JSX/TSX for Tailwind layout utilities */
@source "./";`}
            />
            <Callout title="Opt-in fonts keep bundles predictable">
              <p>
                Each profile declares its font IDs in <InlineCode>profile.fonts</InlineCode> (for
                example <InlineCode>[]</InlineCode> in <InlineCode>neutral.json</InlineCode> or{" "}
                <InlineCode>[&quot;inter&quot;]</InlineCode> in <InlineCode>linear.json</InlineCode>
                ). Importing <InlineCode>@amenus/ui/fonts/inter.css</InlineCode> is always explicit
                so switching JSON profiles never triggers surprise font downloads.
              </p>
            </Callout>
          </Step>

          <Step number={3} title="Mount <DesignSystem> alongside root providers">
            <p className="text-muted-foreground">
              Import a complete Profile JSON, validate it once with{" "}
              <InlineCode>assertValidProfile()</InlineCode> (which also narrows TypeScript to{" "}
              <InlineCode>Profile</InlineCode>), and mount{" "}
              <InlineCode>&lt;DesignSystem profile=&#123;neutral&#125; root&gt;</InlineCode> around
              your app providers. Under the hood, React 19 hoists the translated{" "}
              <InlineCode>&lt;style precedence=&quot;amenus&quot;&gt;</InlineCode> tag into{" "}
              <InlineCode>&lt;head&gt;</InlineCode> for SSR with zero FOUC.
            </p>
            <CodeSnippet
              title="src/main.tsx"
              code={`import { DirectionProvider } from "@amenus/ui/components/direction"
import { Toaster } from "@amenus/ui/components/toast"
import { TooltipProvider } from "@amenus/ui/components/tooltip"
import { assertValidProfile, DesignSystem } from "@amenus/ui/system"
import neutral from "@amenus/ui/system/profiles/neutral.json"

assertValidProfile(neutral)

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <DesignSystem profile={neutral} root>
      <DirectionProvider direction="ltr">
        <TooltipProvider>
          <Toaster>{children}</Toaster>
        </TooltipProvider>
      </DirectionProvider>
    </DesignSystem>
  )
}`}
            />
          </Step>

          <Step number={4} title="Render a live screen and switch profiles without touching JSX">
            <p className="text-muted-foreground">
              Compose Base UI primitives with semantic props (<InlineCode>variant</InlineCode>,{" "}
              <InlineCode>intent</InlineCode>, <InlineCode>size</InlineCode>) and spacing tokens (
              <InlineCode>gap-(--ui-space-inline)</InlineCode>). Below, one{" "}
              <InlineCode>WorkspaceSettings</InlineCode> component runs inside a scoped{" "}
              <InlineCode>&lt;DesignSystem scopeId=&quot;docs-gs-demo&quot;&gt;</InlineCode> —
              switch between <strong className="font-medium text-foreground">Neutral</strong>,{" "}
              <strong className="font-medium text-foreground">Linear</strong>, and a custom{" "}
              <strong className="font-medium text-foreground">Teal Pill</strong> profile built with{" "}
              <InlineCode>withTokens()</InlineCode>. Open the <InlineCode>Select</InlineCode> and{" "}
              <InlineCode>DropdownMenu</InlineCode> to see portaled overlays inherit the scoped
              profile automatically.
            </p>
            <Example
              title="WorkspaceSettings.tsx"
              caption={`Active scoped profile: ${activePreset.profile.name} (${activePreset.profile.id})`}
              code={firstScreenCode}
              toolbar={
                <div className="flex flex-wrap items-center gap-1">
                  {demoPresets.map((option) => (
                    <Button
                      key={option.id}
                      type="button"
                      size="xs"
                      variant={preset === option.id ? "solid" : "outline"}
                      aria-pressed={preset === option.id}
                      onClick={() => setPreset(option.id)}
                    >
                      {option.label}
                    </Button>
                  ))}
                </div>
              }
            >
              <DesignSystem
                profile={activePreset.profile}
                scopeId="docs-gs-demo"
                className="grid w-full place-items-center rounded-lg bg-background p-(--ui-space-section) text-foreground"
              >
                <WorkspaceSettings />
              </DesignSystem>
            </Example>
          </Step>

          <Step number={5} title="Customize your brand in JSON with withTokens()">
            <p className="text-muted-foreground">
              Rather than overriding CSS variables in <InlineCode>:root</InlineCode>, transform the
              Profile JSON directly with <InlineCode>withTokens()</InlineCode>. Intra-profile links
              and OKLab expressions recompute every dependent state (
              <InlineCode>primaryHover</InlineCode>, <InlineCode>action</InlineCode>,{" "}
              <InlineCode>fieldFocus</InlineCode>, <InlineCode>intent.accent</InlineCode>) across
              both light and dark modes, and <InlineCode>withTokens()</InlineCode> validates the
              patched profile before returning it.
            </p>
            <CodeSnippet
              title="src/theme.ts"
              code={`import { assertValidProfile, withTokens } from "@amenus/ui/system"
import neutral from "@amenus/ui/system/profiles/neutral.json"

assertValidProfile(neutral)

export const brandProfile = withTokens(neutral, {
  id: "teal-pill",
  name: "Teal Pill",
  color: {
    primary: { light: "#0f766e", dark: "#2dd4bf" },
    primaryForeground: { light: "#ffffff", dark: "#042f2e" },
    ring: "{color.primary}",
  },
  radius: {
    action: "9999px",
  },
})

// Dark mode stays pure CSS: translateProfile() does not re-run on toggle
document.documentElement.classList.toggle("dark", isDark)`}
            />
          </Step>
        </StepList>
      </Section>

      <Section
        id="requirements-and-exports"
        title="Package exports & baseline"
        description="Public entry points exposed by @amenus/ui and the modern CSS primitives required by translated profiles."
      >
        <ReferenceTable
          headers={["Import path", "Purpose"]}
          rows={[
            [
              <InlineCode key="system">@amenus/ui/system</InlineCode>,
              "Pure-JSON engine and React 19 runtime: DesignSystem, useDesignSystem, useDesignSystemPortalContainer, translateProfile, resolveProfile, withTokens, validateProfile, assertValidProfile, generateJsonSchema, and Profile types.",
            ],
            [
              <InlineCode key="profiles">@amenus/ui/system/profiles/*.json</InlineCode>,
              "Complete, self-contained peer profiles (neutral.json, linear.json) with zero extends, zero hidden defaults, and Draft 2020-12 $schema metadata.",
            ],
            [
              <InlineCode key="components">@amenus/ui/components/*</InlineCode>,
              "Part 3 React 19 + Base UI components (Button, Input, Field, Select, Card, Dialog, DropdownMenu, Badge, and more) wired to .ui-* hooks and scoped portal containers.",
            ],
            [
              <InlineCode key="foundation">@amenus/ui/lib/foundation</InlineCode>,
              "CVA layout and surface helpers bridging component props to .ui-* classes: controlSizes, surfaceVariants, fieldVariants, toolbarVariants, joinedControlEdges, actionMenuItemVariants, overlayVariants.",
            ],
            [
              <InlineCode key="icons">@amenus/ui/lib/icons</InlineCode>,
              "Hugeicons Free Stroke Rounded SVG wrappers with automatic aria-hidden and direct-child sizing for control icons.",
            ],
            [
              <InlineCode key="meta">@amenus/ui/lib/foundation-meta</InlineCode>,
              "Typed 3-part system metadata covering systemParts, intents, emphasis surfaces, spacing steps, control sizes, purpose-split radius families, and overlay surfaces.",
            ],
            [
              <InlineCode key="fonts">@amenus/ui/fonts/*</InlineCode>,
              "Opt-in variable font stylesheets (Inter, Geist, Geist Mono) imported explicitly when a profile's fonts array requests them.",
            ],
            [
              <InlineCode key="core">@amenus/ui/core.css</InlineCode>,
              "Tailwind CSS 4 entry with @theme inline aliases mapping emitted profile tokens (--primary, --radius, --ui-sans, etc.) to Tailwind utilities.",
            ],
            [
              <InlineCode key="utils">@amenus/ui/lib/utils</InlineCode>,
              "Custom cn() helper with extended tailwind-merge for text-control, text-chat, and semantic shadow utilities.",
            ],
          ]}
        />

        <Callout title="Browser support baseline">
          <p>
            Translated profiles rely on native CSS <InlineCode>light-dark()</InlineCode>,{" "}
            <InlineCode>color-mix(in oklab, ...)</InlineCode>, and CSS{" "}
            <InlineCode>@scope</InlineCode> donut scoping for nested{" "}
            <InlineCode>&lt;DesignSystem&gt;</InlineCode> isolation. Color functions require{" "}
            <strong className="font-medium text-foreground">Chrome 123+</strong>,{" "}
            <strong className="font-medium text-foreground">Safari 17.5+</strong>, or{" "}
            <strong className="font-medium text-foreground">Firefox 128+</strong>, with native{" "}
            <InlineCode>@scope</InlineCode> supported across{" "}
            <strong className="font-medium text-foreground">Chrome 118+</strong>,{" "}
            <strong className="font-medium text-foreground">Safari 17.4+</strong>, and{" "}
            <strong className="font-medium text-foreground">Firefox 146+</strong>.
          </p>
        </Callout>

        <div className="flex flex-wrap items-center gap-(--ui-space-inline) rounded-lg border bg-muted/30 p-(--ui-space-section)">
          <Plus className="size-4 text-muted-foreground" />
          <p className="text-xs text-muted-foreground">
            Want to trace how Profile JSON turns into layered CSS and powers components? Continue to{" "}
            <strong className="font-medium text-foreground">Architecture</strong>.
          </p>
        </div>
      </Section>
    </>
  )
}

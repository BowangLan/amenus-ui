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
import { Switch } from "@amenus/ui/components/switch"
import { systemLayers } from "@amenus/ui/lib/foundation-meta"
import { Check, Plus } from "@amenus/ui/lib/icons"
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

function QuickStartWorkbench() {
  const nameId = useId()
  const regionId = useId()
  const autoDeployId = useId()
  const [projectName, setProjectName] = useState("Atlas")
  const [region, setRegion] = useState<string>("us-east")
  const [autoDeploy, setAutoDeploy] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [savedSummary, setSavedSummary] = useState<string>("Atlas · US East · Auto-deploy on")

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
          Built with Card, FieldGroup, Input, Select, Switch, Badge, and Button.
        </CardDescription>
        <CardAction>
          <Badge variant="soft" intent={error ? "danger" : "success"}>
            {error ? "Action needed" : "Synced"}
          </Badge>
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
          setSavedSummary(
            `${trimmed} · ${regions[region] ?? region} · Auto-deploy ${autoDeploy ? "on" : "off"}`,
          )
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
                  Clear the input and click Save to test inline validation.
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
            <Field orientation="horizontal">
              <div className="grid flex-1 gap-(--ui-space-detail)">
                <FieldLabel htmlFor={autoDeployId}>Deploy on push</FieldLabel>
                <FieldDescription>
                  Publish changes automatically from the main branch.
                </FieldDescription>
              </div>
              <Switch
                id={autoDeployId}
                checked={autoDeploy}
                onCheckedChange={(checked) => setAutoDeploy(checked)}
              />
            </Field>
          </FieldGroup>
        </CardContent>
        <CardFooter className="mt-(--ui-space-section) justify-between">
          <output className="truncate text-xs text-muted-foreground">{savedSummary}</output>
          <div className="flex shrink-0 items-center gap-(--ui-space-inline)">
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                setProjectName("Atlas")
                setRegion("us-east")
                setAutoDeploy(true)
                setError(null)
                setSavedSummary("Atlas · US East · Auto-deploy on")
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
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from "@amenus/ui/components/field"
import { Input } from "@amenus/ui/components/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@amenus/ui/components/select"
import { Switch } from "@amenus/ui/components/switch"
import { Check } from "@amenus/ui/lib/icons"

export function WorkspaceSettings() {
  const nameId = useId()
  const regionId = useId()
  const autoDeployId = useId()
  const [name, setName] = useState("Atlas")
  const [region, setRegion] = useState("us-east")
  const [autoDeploy, setAutoDeploy] = useState(true)
  const [error, setError] = useState<string | null>(null)

  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle>Workspace settings</CardTitle>
        <CardDescription>Changes propagate across regions automatically.</CardDescription>
        <CardAction>
          <Badge variant="soft" intent={error ? "danger" : "success"}>
            {error ? "Action needed" : "Synced"}
          </Badge>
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
                onChange={(e) => { setName(e.target.value); setError(null) }}
              />
              {error && <FieldError>{error}</FieldError>}
            </Field>
            <Field>
              <FieldLabel htmlFor={regionId}>Primary region</FieldLabel>
              <Select value={region} onValueChange={(v) => v && setRegion(v)}>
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
            <Field orientation="horizontal">
              <div className="grid flex-1 gap-(--ui-space-detail)">
                <FieldLabel htmlFor={autoDeployId}>Deploy on push</FieldLabel>
                <FieldDescription>Publish changes from the main branch.</FieldDescription>
              </div>
              <Switch id={autoDeployId} checked={autoDeploy} onCheckedChange={setAutoDeploy} />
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
  return (
    <>
      <Section
        id="what-is-amenus"
        title="What Amenus UI is"
        description="Amenus UI is a layered React 19, Base UI, and Tailwind CSS 4 design system built so one component tree can adopt radically different visual languages without changing JSX."
      >
        <p className="text-muted-foreground">
          Instead of coupling visual tokens directly into JSX utility strings, Amenus separates{" "}
          <strong className="font-medium text-foreground">design values</strong>,{" "}
          <strong className="font-medium text-foreground">theme configuration</strong>,{" "}
          <strong className="font-medium text-foreground">shared CSS &amp; CVA recipes</strong>, and{" "}
          <strong className="font-medium text-foreground">accessible React primitives</strong> into
          four explicit layers. Your application ships with a complete neutral fallback out of the
          box and can layer brand tokens or compiled profiles on top with zero component rewrites.
        </p>

        <div className="grid grid-cols-1 gap-(--ui-space-inline) @lg:grid-cols-2">
          {systemLayers.map((layer) => (
            <div
              key={layer.id}
              className="grid gap-(--ui-space-detail) rounded-lg border bg-card p-(--ui-space-section)"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-xs text-muted-foreground">
                  Layer {layer.number}
                </span>
                <Badge variant="outline" intent="neutral">
                  {layer.cssLayer}
                </Badge>
              </div>
              <p className="font-semibold text-foreground">{layer.title}</p>
              <p className="text-xs leading-relaxed text-muted-foreground">{layer.summary}</p>
            </div>
          ))}
        </div>
      </Section>

      <Section
        id="quick-start"
        title="Quick start"
        description="Get a React 19 + Tailwind CSS 4 application running with Amenus UI in five minutes."
      >
        <StepList>
          <Step number={1} title="Add Amenus UI to your app">
            <p className="text-muted-foreground">
              Inside this monorepo, depend on the workspace package directly. Require Node.js 22.13+
              and pnpm.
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
              Installing into an external shadcn project instead? Run the local Studio server and
              pull registry items such as <InlineCode>amenus-core</InlineCode> and{" "}
              <InlineCode>status-badge</InlineCode>:
            </p>
            <CodeSnippet
              title="External shadcn consumer"
              code={`pnpm dlx shadcn@latest add http://localhost:3000/r/amenus-core.json
pnpm dlx shadcn@latest add http://localhost:3000/r/status-badge.json`}
            />
          </Step>

          <Step number={2} title="Import the core stylesheet once">
            <p className="text-muted-foreground">
              Import <InlineCode>@amenus/ui/core.css</InlineCode> at the top of your Tailwind CSS 4
              entry file for the neutral base contract, theme aliases, and shared recipes without
              shipping extra profiles. Because <InlineCode>core.css</InlineCode> sets{" "}
              <InlineCode>source(none)</InlineCode> and scans <InlineCode>@amenus/ui</InlineCode>{" "}
              internally, add <InlineCode>@source</InlineCode> for your own source directory.
            </p>
            <CodeSnippet
              title="src/index.css"
              code={`/* Neutral base + Tailwind theme aliases + shared component recipes */
@import "@amenus/ui/core.css";

/* Optional: load bundled variable fonts only if your app doesn't provide its own */
/* @import "@amenus/ui/fonts/inter.css"; */

/* Scan your application's JSX/TSX for Tailwind layout utilities */
@source "./";`}
            />
            <Callout title="Loading all installed profiles vs. cherry-picking">
              <p>
                Import <InlineCode>@amenus/ui/globals.css</InlineCode> instead of{" "}
                <InlineCode>core.css</InlineCode> if you want every installed profile loaded
                together, or import <InlineCode>@amenus/ui/core.css</InlineCode> alongside a single{" "}
                <InlineCode>@amenus/ui/profiles/&lt;id&gt;.css</InlineCode> stylesheet. Fonts are
                always opt-in so shared CSS never forces unexpected network requests.
              </p>
            </Callout>
          </Step>

          <Step number={3} title="Wrap your root with app providers">
            <p className="text-muted-foreground">
              Mount <InlineCode>TooltipProvider</InlineCode> and <InlineCode>Toaster</InlineCode>{" "}
              once near the root. Wrap with <InlineCode>DirectionProvider</InlineCode> if your
              interface supports right-to-left locales.
            </p>
            <CodeSnippet
              title="src/main.tsx"
              code={`import { DirectionProvider } from "@amenus/ui/components/direction"
import { Toaster } from "@amenus/ui/components/toast"
import { TooltipProvider } from "@amenus/ui/components/tooltip"

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <DirectionProvider direction="ltr">
      <TooltipProvider>
        <Toaster>{children}</Toaster>
      </TooltipProvider>
    </DirectionProvider>
  )
}`}
            />
          </Step>

          <Step number={4} title="Render your first screen">
            <p className="text-muted-foreground">
              Compose components with semantic props (<InlineCode>variant</InlineCode>,{" "}
              <InlineCode>intent</InlineCode>, <InlineCode>size</InlineCode>) and layout spacing
              tokens (<InlineCode>gap-(--ui-space-inline)</InlineCode>). Try editing, clearing, or
              toggling light/dark mode below — form state and focus stay intact.
            </p>
            <Example
              title="WorkspaceSettings.tsx"
              caption="Live neutral composition using Layer 1 tokens, Layer 3 recipes, and Layer 4 Base UI components"
              code={firstScreenCode}
            >
              <QuickStartWorkbench />
            </Example>
          </Step>

          <Step number={5} title="Customize tokens & switch color scheme">
            <p className="text-muted-foreground">
              Because Amenus defines all base and profile tokens inside{" "}
              <InlineCode>@layer base</InlineCode>, any unlayered <InlineCode>:root</InlineCode>{" "}
              declaration in your stylesheet wins automatically without{" "}
              <InlineCode>!important</InlineCode>. Toggle light and dark mode by adding or removing
              the <InlineCode>dark</InlineCode> class on <InlineCode>html</InlineCode>.
            </p>
            <CodeSnippet
              title="Brand overrides & runtime scheme toggle"
              code={`/* src/index.css — unlayered :root beats @layer base automatically */
:root {
  --primary: light-dark(#0f766e, #2dd4bf);
  --primary-foreground: light-dark(#ffffff, #042f2e);
  --ring: var(--primary);
  --ui-action-radius: 9999px;
}

/* Toggle dark mode at runtime (leaves React state & focus mounted) */
document.documentElement.classList.toggle("dark", isDark)`}
            />
          </Step>
        </StepList>
      </Section>

      <Section
        id="requirements-and-exports"
        title="Package entry points & browser baseline"
        description="Every public export exposed by @amenus/ui and the CSS features the token layer depends on."
      >
        <ReferenceTable
          headers={["Import path", "Purpose"]}
          rows={[
            [
              <InlineCode key="core">@amenus/ui/core.css</InlineCode>,
              "Tailwind CSS 4 entry, @theme inline aliases, neutral base.generated.css contract, shared recipes.css, and reduced-motion rules.",
            ],
            [
              <InlineCode key="globals">@amenus/ui/globals.css</InlineCode>,
              "Imports core.css plus all compiled profiles in one bundle.",
            ],
            [
              <InlineCode key="profiles">@amenus/ui/profiles/&lt;id&gt;.css</InlineCode>,
              "Single compiled profile stylesheet to pair with core.css.",
            ],
            [
              <InlineCode key="fonts">@amenus/ui/fonts/*</InlineCode>,
              "Opt-in variable font stylesheets (Inter, Geist) when the host app does not load them.",
            ],
            [
              <InlineCode key="foundation">@amenus/ui/lib/foundation</InlineCode>,
              "Layer 3 CVA helpers: controlSizes, toolbarVariants, fieldVariants, surfaceVariants, joinedControlEdges, actionMenuItemVariants, overlayVariants.",
            ],
            [
              <InlineCode key="meta">@amenus/ui/lib/foundation-meta</InlineCode>,
              "Typed Layer 1–4 metadata describing layers, intents, emphasis, spacing scale, control sizes, radius families, and overlay surfaces.",
            ],
            [
              <InlineCode key="utils">@amenus/ui/lib/utils</InlineCode>,
              "Custom cn() helper with extended tailwind-merge for text-control, text-chat, and semantic shadows.",
            ],
            [
              <InlineCode key="icons">@amenus/ui/lib/icons</InlineCode>,
              "Hugeicons Free Stroke Rounded SVG wrappers with automatic aria-hidden and direct-child sizing.",
            ],
            [
              <InlineCode key="components">@amenus/ui/components/*</InlineCode>,
              "Layer 4 React 19 + Base UI components (Button, Input, Field, Select, Card, Dialog, DropdownMenu, Item, Bubble, and more).",
            ],
          ]}
        />

        <Callout title="Browser support baseline">
          <p>
            Color tokens rely on CSS <InlineCode>light-dark()</InlineCode>,{" "}
            <InlineCode>color-mix(in oklab, ...)</InlineCode>, and relative color syntax, which
            require <strong className="font-medium text-foreground">Chrome 123+</strong>,{" "}
            <strong className="font-medium text-foreground">Safari 17.5+</strong>, or{" "}
            <strong className="font-medium text-foreground">Firefox 128+</strong>.
          </p>
        </Callout>

        <div className="flex flex-wrap items-center gap-(--ui-space-inline) rounded-lg border bg-muted/30 p-(--ui-space-section)">
          <Plus className="size-4 text-muted-foreground" />
          <p className="text-xs text-muted-foreground">
            Ready to understand how a CSS token propagates through all four layers? Continue to{" "}
            <strong className="font-medium text-foreground">Architecture &amp; layers</strong>.
          </p>
        </div>
      </Section>
    </>
  )
}

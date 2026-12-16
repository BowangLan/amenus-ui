import { useState } from "react"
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
import { Field, FieldGroup, FieldLabel } from "@amenus/ui/components/field"
import { Input } from "@amenus/ui/components/input"
import { spacingScaleMeta } from "@amenus/ui/lib/foundation-meta"
import {
  Callout,
  CodeSnippet,
  Example,
  InlineCode,
  ReferenceTable,
  Section,
  Subsection,
} from "../parts"

function SpacingScalePlayground() {
  const [scale, setScale] = useState<"compact" | "spacious">("compact")

  const styleOverride: React.CSSProperties | undefined =
    scale === "spacious"
      ? ({
          "--ui-space-detail": "6px",
          "--ui-space-tight": "8px",
          "--ui-space-inline": "10px",
          "--ui-space-row": "12px",
          "--ui-space-group": "16px",
          "--ui-space-section": "20px",
          "--ui-space-display": "28px",
        } as React.CSSProperties)
      : undefined

  return (
    <Example
      title="Live spacing scale propagation"
      caption="Toggle between Compact (neutral defaults) and Spacious to see Card inset (--card-spacing), FieldGroup gaps, and action spacing scale while control heights remain fixed."
      align="stretch"
      code={`/* Layout spacing lives on dedicated --ui-space-* roles.
   Tailwind's global --spacing, icon sizes, and control heights stay untouched. */
<Card>
  <CardHeader>
    <CardTitle>Billing alerts</CardTitle>
    <CardDescription>Notifies workspace owners when usage crosses 80%.</CardDescription>
  </CardHeader>
  <CardContent>
    <FieldGroup>
      <Field>
        <FieldLabel htmlFor="alert-email">Recipient email</FieldLabel>
        <Input id="alert-email" defaultValue="ops@example.com" />
      </Field>
    </FieldGroup>
  </CardContent>
  <CardFooter className="justify-end gap-(--ui-space-inline)">
    <Button variant="outline">Cancel</Button>
    <Button variant="solid">Save rule</Button>
  </CardFooter>
</Card>`}
      toolbar={
        <div role="group" aria-label="Spacing density" className="flex gap-1">
          <Button
            size="xs"
            variant={scale === "compact" ? "solid" : "outline"}
            aria-pressed={scale === "compact"}
            onClick={() => setScale("compact")}
          >
            Compact (neutral)
          </Button>
          <Button
            size="xs"
            variant={scale === "spacious" ? "solid" : "outline"}
            aria-pressed={scale === "spacious"}
            onClick={() => setScale("spacious")}
          >
            Spacious
          </Button>
        </div>
      }
    >
      <div style={styleOverride} className="grid gap-(--ui-space-section) @lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Default card</CardTitle>
            <CardDescription>
              Uses <InlineCode>--ui-space-section</InlineCode> (
              {scale === "compact" ? "16px" : "20px"}) for <InlineCode>--card-spacing</InlineCode>.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <FieldGroup>
              <Field>
                <FieldLabel htmlFor="spacing-demo-email">Recipient email</FieldLabel>
                <Input id="spacing-demo-email" defaultValue="ops@example.com" />
              </Field>
            </FieldGroup>
          </CardContent>
          <CardFooter className="justify-end">
            <Button variant="outline">Cancel</Button>
            <Button variant="solid">Save rule</Button>
          </CardFooter>
        </Card>

        <Card size="sm">
          <CardHeader>
            <CardTitle>Small card (size=&quot;sm&quot;)</CardTitle>
            <CardDescription>
              Steps down to <InlineCode>--ui-space-group</InlineCode> (
              {scale === "compact" ? "12px" : "16px"}) automatically.
            </CardDescription>
          </CardHeader>
          <CardContent className="grid gap-(--ui-space-detail)">
            <div className="flex items-center justify-between text-xs">
              <span className="text-muted-foreground">Monthly quota</span>
              <span className="font-medium tabular-nums">84,210 / 100,000</span>
            </div>
            <div className="flex items-center gap-(--ui-space-tight)">
              <Badge variant="soft" intent="warning">
                84% used
              </Badge>
              <span className="text-xs text-muted-foreground">Resets in 6 days</span>
            </div>
          </CardContent>
        </Card>
      </div>
    </Example>
  )
}

export function TypographyAndSpacingPage() {
  return (
    <>
      <Section
        id="type-roles"
        title="Typography tokens & font roles"
        description="Layer 1 binds font families, semantic type sizes, line heights, and weights to Tailwind utilities via @theme inline."
      >
        <p className="text-muted-foreground">
          The body defaults to <InlineCode>font-sans</InlineCode>,{" "}
          <InlineCode>--ui-body-text</InlineCode> (14px), and{" "}
          <InlineCode>--ui-body-leading</InlineCode> (20px) with antialiasing. Fonts are always
          opt-in: neutral falls back to crisp system sans and monospace stacks unless you import a
          font stylesheet from <InlineCode>@amenus/ui/fonts/</InlineCode> or provide your own.
        </p>

        <div className="divide-y rounded-lg border">
          {[
            {
              sample: "Workspace access",
              cls: "text-base font-semibold tracking-tight",
              note: "Section or card heading",
            },
            {
              sample: "Anyone in the engineering team can deploy previews.",
              cls: "text-sm",
              note: "--ui-text (14px) / --ui-leading (20px)",
            },
            {
              sample: "Action & picker control label",
              cls: "text-control font-medium",
              note: "--ui-control-text (14px) / leading-normal (1.5)",
            },
            {
              sample: "Conversation message copy with generous line height.",
              cls: "text-chat",
              note: "--ui-chat-text (14px) / --ui-chat-leading (20px)",
            },
            {
              sample: "Last deployed 4 minutes ago · 1,248 requests",
              cls: "text-xs text-muted-foreground tabular-nums",
              note: "--ui-text-xs (12px) / --ui-text-xs-leading (16px)",
            },
            {
              sample: "env_prod_019f4a",
              cls: "font-mono text-xs",
              note: "--ui-mono",
            },
          ].map((row) => (
            <div
              key={row.note}
              className="grid gap-1 px-(--ui-space-section) py-(--ui-space-group) @md:grid-cols-[1fr_auto] @md:items-baseline @md:gap-x-4"
            >
              <span className={row.cls}>{row.sample}</span>
              <span className="font-mono text-xs text-muted-foreground">{row.note}</span>
            </div>
          ))}
        </div>

        <ReferenceTable
          headers={["Layer 1 token", "Tailwind utility", "Neutral default & purpose"]}
          rows={[
            [
              <InlineCode key="sans">--ui-sans / --ui-mono</InlineCode>,
              <InlineCode key="f-u">font-sans / font-mono</InlineCode>,
              "System UI sans-serif and monospace stacks. Override or pair with @amenus/ui/fonts/*.",
            ],
            [
              <InlineCode key="sm">--ui-text / --ui-leading</InlineCode>,
              <InlineCode key="sm-u">text-sm</InlineCode>,
              "0.875rem / 1.25rem (14px / 20px). Primary UI copy and default body baseline.",
            ],
            [
              <InlineCode key="xs">--ui-text-xs / --ui-text-xs-leading</InlineCode>,
              <InlineCode key="xs-u">text-xs</InlineCode>,
              "0.75rem / 1rem (12px / 16px). Captions, timestamps, descriptions, and metadata.",
            ],
            [
              <InlineCode key="ctrl">--ui-control-text</InlineCode>,
              <InlineCode key="ctrl-u">text-control</InlineCode>,
              "14px with --leading-normal. Action, toggle, tab, and picker label size.",
            ],
            [
              <InlineCode key="chat">--ui-chat-text / --ui-chat-leading</InlineCode>,
              <InlineCode key="chat-u">text-chat</InlineCode>,
              "14px / 20px. Conversation bubbles and composer text, independent of controls.",
            ],
            [
              <InlineCode key="wt">--ui-weight / --ui-medium / --ui-semibold</InlineCode>,
              <InlineCode key="wt-u">font-normal / medium / semibold</InlineCode>,
              "400 / 500 / 600. Lets a profile tune optical weight globally.",
            ],
            [
              <InlineCode key="read">--ui-reading-width</InlineCode>,
              <InlineCode key="read-u">max-w-(--ui-reading-width)</InlineCode>,
              "68ch. Comfortable line measure for long-form prose and documentation.",
            ],
          ]}
        />
      </Section>

      <Section
        id="control-line-height"
        title="The leading-normal control invariant"
        description="Layer 3 enforces unitless 1.5 line height on every control surface — including nested labels, shortcuts, and badges."
      >
        <p className="text-muted-foreground">
          Fixed pixel line heights break optical centering when profiles change font size or wrap
          long labels on narrow screens. <InlineCode>recipes.css</InlineCode> applies{" "}
          <InlineCode>@apply leading-normal</InlineCode> across <InlineCode>.ui-button</InlineCode>,{" "}
          <InlineCode>.ui-field</InlineCode>, <InlineCode>.ui-item</InlineCode>,{" "}
          <InlineCode>.ui-badge</InlineCode>, <InlineCode>.ui-menu-item</InlineCode>,{" "}
          <InlineCode>.ui-compact-row</InlineCode>, sidebar rows, and form labels — while leaving
          prose and conversation text (<InlineCode>text-chat</InlineCode>) independent.
        </p>

        <Callout title="Use tabular figures for live numbers">
          <p>
            Apply <InlineCode>tabular-nums</InlineCode> whenever numbers update or align vertically
            (counts in <InlineCode>Badge</InlineCode>, <InlineCode>CardMetrics</InlineCode>,{" "}
            <InlineCode>CardMeta</InlineCode>, table cells, and numeric{" "}
            <InlineCode>InputGroupInput</InlineCode> fields).
          </p>
        </Callout>
      </Section>

      <Section
        id="layout-spacing-scale"
        title="The 7-step layout spacing scale"
        description="Choose spacing by the semantic relationship between elements rather than arbitrary pixel numbers."
      >
        <p className="text-muted-foreground">
          Amenus separates{" "}
          <strong className="font-medium text-foreground">composition spacing</strong> (
          <InlineCode>--ui-space-*</InlineCode>) from control geometry (heights, control gutters,
          icon sizes, and touch minimums) and from Tailwind&apos;s global{" "}
          <InlineCode>--spacing</InlineCode>. Changing the layout scale breathes new rhythm into
          cards, forms, dialogs, and blocks without distorting buttons or inputs.
        </p>

        <div className="divide-y rounded-lg border">
          {spacingScaleMeta.map((step) => (
            <div
              key={step.id}
              className="grid grid-cols-[4.5rem_minmax(0,1fr)] items-center gap-x-(--ui-space-group) gap-y-1 px-(--ui-space-section) py-(--ui-space-row) @lg:grid-cols-[4.5rem_12.5rem_4.5rem_minmax(0,1fr)]"
            >
              <div
                aria-hidden="true"
                className="flex items-center"
                style={{ gap: `var(${step.token})` }}
              >
                <span className="h-5 w-1.5 rounded-xs bg-foreground" />
                <span className="h-5 w-1.5 rounded-xs bg-foreground" />
              </div>
              <code className="font-mono text-xs font-medium text-foreground">{step.token}</code>
              <span className="font-mono text-xs text-muted-foreground tabular-nums">
                {step.neutralValue} → {step.spaciousValue}
              </span>
              <div className="col-span-2 grid gap-0.5 text-xs @lg:col-span-1">
                <span className="font-medium text-foreground">{step.role}</span>
                <span className="text-muted-foreground">{step.examples}</span>
              </div>
            </div>
          ))}
        </div>

        <SpacingScalePlayground />

        <CodeSnippet
          title="Composing layouts with spacing roles"
          code={`{/* Stack related form sections with --ui-space-section */}
<div className="grid gap-(--ui-space-section)">
  {/* Pair a heading and its description with --ui-space-detail */}
  <header className="grid gap-(--ui-space-detail)">
    <h3 className="text-sm font-semibold">Team notifications</h3>
    <p className="text-xs text-muted-foreground">Choose where deploy summaries are sent.</p>
  </header>

  {/* Align adjacent actions with --ui-space-inline */}
  <div className="flex flex-wrap gap-(--ui-space-inline)">
    <Button variant="outline">Discard</Button>
    <Button variant="solid">Save changes</Button>
  </div>
</div>`}
        />
      </Section>

      <Section
        id="structural-metrics"
        title="Structural chrome & component dimensions"
        description="Dedicated Layer 1 dimensions keep rows, toolbars, sidebars, avatars, badges, and keycaps proportional across profiles."
      >
        <Subsection title="Layout & navigation chrome">
          <ReferenceTable
            headers={["Token", "Neutral default", "Used by"]}
            rows={[
              [<InlineCode key="rh">--ui-row-height</InlineCode>, "44px", "Default Item rows."],
              [
                <InlineCode key="sh">--ui-section-height</InlineCode>,
                "36px",
                "Small Item rows and section headers.",
              ],
              [
                <InlineCode key="th">--ui-toolbar-height</InlineCode>,
                "44px",
                "Full toolbar/header bar height including vertical padding.",
              ],
              [
                <InlineCode key="sw">--ui-sidebar-width</InlineCode>,
                "244px",
                "Expanded Sidebar width.",
              ],
              [
                <InlineCode key="sr">--ui-sidebar-row / --ui-sidebar-gap</InlineCode>,
                "28px / 1px",
                "SidebarMenuButton height and gap between adjacent items.",
              ],
              [
                <InlineCode key="dg">--ui-dialog-width / --ui-dialog-gutter</InlineCode>,
                "384px / --ui-space-section",
                "Dialog max-width and independent modal inset/gap.",
              ],
            ]}
          />
        </Subsection>

        <Subsection title="Media & micro-element sizes">
          <ReferenceTable
            headers={["Token", "Neutral default", "Used by"]}
            rows={[
              [
                <InlineCode key="av">--ui-avatar-sm / --ui-avatar / --ui-avatar-lg</InlineCode>,
                "18px / 24px / 32px",
                "Paired with --ui-avatar-text-sm (9px), --ui-avatar-text (11px), --ui-avatar-text-lg (--ui-text), --ui-avatar-overlap (6px), and --ui-avatar-ring (2px).",
              ],
              [
                <InlineCode key="bd">--ui-badge / --ui-badge-icon</InlineCode>,
                "24px / 14px",
                "Badge pill height and leading/trailing icon size.",
              ],
              [
                <InlineCode key="ky">--ui-key</InlineCode>,
                "18px",
                "Kbd keycap height and minimum square width.",
              ],
            ]}
          />
        </Subsection>
      </Section>
    </>
  )
}

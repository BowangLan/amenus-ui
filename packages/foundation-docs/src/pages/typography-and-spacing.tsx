import { useMemo, useState } from "react"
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
  Subsection,
} from "../parts"

assertValidProfile(neutralJson)
assertValidProfile(linearJson)

const neutralProfile: Profile = neutralJson
const linearProfile: Profile = linearJson

const spaciousSpacing = {
  detail: "6px",
  tight: "8px",
  inline: "10px",
  row: "12px",
  group: "16px",
  section: "20px",
  display: "28px",
} as const

const typographySchemaSnippet = `{
  "fonts": ["inter"],
  "typography": {
    "sans": ["Inter Variable", "SF Pro Display", "-apple-system", "sans-serif"],
    "mono": ["Berkeley Mono", "SFMono-Regular", "Menlo", "monospace"],
    "textXs": { "size": "0.75rem", "lineHeight": "1rem" },
    "textSm": { "size": "0.8125rem", "lineHeight": "1.125rem" },
    "body": { "size": "{typography.textSm.size}", "lineHeight": "{typography.textSm.lineHeight}" },
    "weights": { "normal": 450, "medium": 500, "semibold": 550 },
    "controlText": "12px",
    "readingWidth": "68ch"
  },
  "components": {
    "actionMenu": {
      "label": {
        "font": { "weight": 500, "size": "12px", "lineHeight": "normal", "family": "{typography.sans}" }
      }
    }
  }
}`

function TypographyProfileComparison() {
  const columns = [
    {
      scopeId: "docs-type-neutral",
      profile: neutralProfile,
      file: "neutral.json",
      fontsNote: "fonts: [] · system stacks",
      summary: "textSm 14/20px · weights 400/500/600 · controlText 14px",
    },
    {
      scopeId: "docs-type-linear",
      profile: linearProfile,
      file: "linear.json",
      fontsNote: 'fonts: ["inter"] · Inter Variable',
      summary: "textSm 13/18px · weights 450/500/550 · controlText 12px",
    },
  ] as const

  return (
    <Example
      title="Live Neutral vs. Linear typography"
      caption="Both columns render identical JSX inside separate <DesignSystem> scopes. FontStack quoting, text-sm/text-control sizing, and optical weights propagate from each profile's pure JSON."
      align="stretch"
      code={typographySchemaSnippet}
    >
      <div className="grid gap-(--ui-space-section) @lg:grid-cols-2">
        {columns.map((col) => (
          <DesignSystem
            key={col.scopeId}
            profile={col.profile}
            scopeId={col.scopeId}
            className="grid gap-(--ui-space-group) rounded-lg border bg-background p-(--ui-space-section) text-foreground"
          >
            <div className="flex flex-wrap items-center justify-between gap-(--ui-space-tight) border-b pb-(--ui-space-inline)">
              <span className="font-mono text-xs font-medium text-foreground">{col.file}</span>
              <Badge variant="outline" intent="neutral">
                {col.fontsNote}
              </Badge>
            </div>

            <div className="grid gap-(--ui-space-inline)">
              <p className="text-base font-semibold tracking-tight text-foreground">
                Workspace access
              </p>
              <p className="text-sm text-foreground">
                Anyone in the engineering team can deploy previews and inspect logs.
              </p>
              <div className="flex flex-wrap items-center gap-(--ui-space-inline)">
                <span className="text-control font-medium text-foreground">
                  Control label (text-control)
                </span>
                <Button size="default" variant="outline">
                  Deploy preview
                </Button>
              </div>
              <p className="text-xs text-muted-foreground tabular-nums">
                Last deployed 4 minutes ago · 1,248 requests
              </p>
              <p className="font-mono text-xs text-muted-foreground">env_prod_019f4a</p>
            </div>

            <p className="border-t pt-(--ui-space-inline) font-mono text-[11px] text-muted-foreground">
              {col.summary}
            </p>
          </DesignSystem>
        ))}
      </div>
    </Example>
  )
}

function SpacingScalePlayground() {
  const [scale, setScale] = useState<"compact" | "spacious">("compact")

  const spacingProfile = useMemo(
    () =>
      scale === "spacious"
        ? withTokens(neutralProfile, { spacing: spaciousSpacing })
        : neutralProfile,
    [scale],
  )

  const code = `import { DesignSystem, withTokens } from "@amenus/ui/system"
import neutral from "@amenus/ui/system/profiles/neutral.json"

const spacingProfile = ${
    scale === "spacious"
      ? `withTokens(neutral, {
  spacing: {
    detail: "6px",
    tight: "8px",
    inline: "10px",
    row: "12px",
    group: "16px",
    section: "20px",
    display: "28px",
  },
})`
      : "neutral"
  }

export function BillingCardDemo() {
  return (
    <DesignSystem profile={spacingProfile} scopeId="docs-spacing-demo">
      <Card>
        <CardHeader>
          <CardTitle>Default card</CardTitle>
          <CardDescription>Card inset and FieldGroup gap follow spacing.section.</CardDescription>
        </CardHeader>
        <CardContent>
          <FieldGroup>
            <Field>
              <FieldLabel htmlFor="alert-email">Recipient email</FieldLabel>
              <Input id="alert-email" defaultValue="ops@example.com" />
            </Field>
          </FieldGroup>
        </CardContent>
        <CardFooter className="justify-end">
          <Button variant="outline">Cancel</Button>
          <Button variant="solid">Save rule</Button>
        </CardFooter>
      </Card>
    </DesignSystem>
  )
}`

  return (
    <Example
      title="Live spacing scale propagation"
      caption="Switches between neutral.json and withTokens(neutral, { spacing }) inside <DesignSystem scopeId='docs-spacing-demo'>. Card inset, Card size='sm', and FieldGroup scale while control heights and Tailwind's --spacing stay fixed."
      align="stretch"
      code={code}
      toolbar={
        <div className="flex gap-1">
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
            Spacious (withTokens)
          </Button>
        </div>
      }
    >
      <DesignSystem
        profile={spacingProfile}
        scopeId="docs-spacing-demo"
        className="grid gap-(--ui-space-section) rounded-lg bg-background p-(--ui-space-section) text-foreground @lg:grid-cols-2"
      >
        <Card>
          <CardHeader>
            <CardTitle>Default card</CardTitle>
            <CardDescription>
              Uses <InlineCode>spacing.section</InlineCode> ({scale === "compact" ? "16px" : "20px"}
              ) for <InlineCode>--card-spacing</InlineCode> and <InlineCode>FieldGroup</InlineCode>.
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
              Steps down to <InlineCode>spacing.group</InlineCode> (
              {scale === "compact" ? "12px" : "16px"}) automatically while buttons and inputs stay
              28px tall.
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
      </DesignSystem>
    </Example>
  )
}

export function TypographyAndSpacingPage() {
  return (
    <>
      <Section
        id="type-roles"
        title="Typography schema & roles"
        description="Every Profile JSON declares structured FontStacks, semantic size/leading pairs, optical weights, and FontSpecs — translated to CSS custom properties that Tailwind consumes via @theme inline."
      >
        <p className="text-muted-foreground">
          In Part 1 (<InlineCode>Profile</InlineCode> JSON),{" "}
          <InlineCode>typography.sans</InlineCode> and <InlineCode>typography.mono</InlineCode> are{" "}
          <InlineCode>FontStack</InlineCode> arrays rather than raw CSS strings. Part 2&apos;s
          resolver (<InlineCode>resolve.ts</InlineCode>) automatically quotes multi-word family
          names such as <InlineCode>&quot;Inter Variable&quot;</InlineCode> or{" "}
          <InlineCode>&quot;Segoe UI&quot;</InlineCode> while leaving generic keywords like{" "}
          <InlineCode>system-ui</InlineCode> and <InlineCode>sans-serif</InlineCode> unquoted. Fonts
          stay opt-in via the top-level <InlineCode>fonts</InlineCode> list (
          <InlineCode>[]</InlineCode> in Neutral, <InlineCode>[&quot;inter&quot;]</InlineCode> in
          Linear).
        </p>

        <p className="text-muted-foreground">
          Component-level typographic slots such as{" "}
          <InlineCode>components.actionMenu.label.font</InlineCode> and{" "}
          <InlineCode>components.actionMenu.item.font</InlineCode> use{" "}
          <InlineCode>FontSpec</InlineCode> (
          <InlineCode>{"{ weight, size, lineHeight, family }"}</InlineCode>), which resolves into a
          CSS <InlineCode>font</InlineCode> shorthand while still allowing intra-profile links like{" "}
          <InlineCode>&quot;&#123;typography.sans&#125;&quot;</InlineCode> and{" "}
          <InlineCode>&quot;&#123;typography.weights.normal&#125;&quot;</InlineCode>.
        </p>

        <TypographyProfileComparison />

        <ReferenceTable
          headers={["JSON path", "Tailwind / CSS bridge", "Neutral vs. Linear"]}
          rows={[
            [
              <InlineCode key="sans">typography.&#123;sans, mono&#125;</InlineCode>,
              <InlineCode key="sans-u">font-sans / font-mono (--ui-sans, --ui-mono)</InlineCode>,
              "FontStack arrays with automatic multi-word quoting. Neutral uses system sans/mono; Linear uses Inter Variable & Berkeley Mono.",
            ],
            [
              <InlineCode key="sm">typography.textSm</InlineCode>,
              <InlineCode key="sm-u">text-sm (--ui-text / --ui-leading)</InlineCode>,
              "Neutral: 0.875rem / 1.25rem (14/20px). Linear: 0.8125rem / 1.125rem (13/18px).",
            ],
            [
              <InlineCode key="xs">typography.textXs</InlineCode>,
              <InlineCode key="xs-u">text-xs (--ui-text-xs / --ui-text-xs-leading)</InlineCode>,
              "Neutral & Linear: 0.75rem / 1rem (12/16px) for captions, timestamps, and metadata.",
            ],
            [
              <InlineCode key="body">typography.body</InlineCode>,
              <InlineCode key="body-u">--ui-body-text / --ui-body-leading</InlineCode>,
              "Links to {typography.textSm.size} and {typography.textSm.lineHeight} on root body and scoped <DesignSystem> containers.",
            ],
            [
              <InlineCode key="wt">
                typography.weights.&#123;normal, medium, semibold&#125;
              </InlineCode>,
              <InlineCode key="wt-u">
                font-normal / font-medium / font-semibold (--ui-weight, --ui-medium, --ui-semibold)
              </InlineCode>,
              "Neutral: 400 / 500 / 600. Linear: 450 / 500 / 550 for variable-font optical balance.",
            ],
            [
              <InlineCode key="ctrl">typography.controlText</InlineCode>,
              <InlineCode key="ctrl-u">text-control (--ui-control-text)</InlineCode>,
              "Neutral: 14px. Linear: 12px. Paired with unitless leading-normal on buttons, toggles, and pickers.",
            ],
            [
              <InlineCode key="read">typography.readingWidth</InlineCode>,
              <InlineCode key="read-u">max-w-(--ui-reading-width)</InlineCode>,
              "Neutral & Linear: 68ch comfortable line measure for prose and documentation.",
            ],
            [
              <InlineCode key="spec">
                components.actionMenu.&#123;label, item&#125;.font
              </InlineCode>,
              <InlineCode key="spec-u">FontSpec → CSS font shorthand</InlineCode>,
              "Neutral: 500 0.75rem/1.5 label, 400 0.875rem/1.5 item. Linear: 500 12px/normal label, 450 0.8125rem/normal item.",
            ],
          ]}
        />
      </Section>

      <Section
        id="control-line-height"
        title="Control line height"
        description="Unitless leading-normal (1.5) is a mechanical invariant owned by the static bridge — not a profile aesthetic knob."
      >
        <p className="text-muted-foreground">
          Fixed pixel line heights break optical centering and clip ascenders or descenders whenever
          a profile lowers <InlineCode>typography.controlText</InlineCode> (such as Neutral&apos;s{" "}
          <InlineCode>14px</InlineCode> to Linear&apos;s <InlineCode>12px</InlineCode>), changes{" "}
          <InlineCode>control.heights.*</InlineCode>, or wraps multi-word labels on narrow
          viewports. Because preventing clipping is a structural accessibility guarantee rather than
          a brand preference, <InlineCode>recipes.css</InlineCode> applies{" "}
          <InlineCode>@apply leading-normal</InlineCode> across <InlineCode>.ui-button</InlineCode>,{" "}
          <InlineCode>.ui-field</InlineCode>, <InlineCode>.ui-field-text</InlineCode>,{" "}
          <InlineCode>.ui-item</InlineCode>, <InlineCode>.ui-badge</InlineCode>,{" "}
          <InlineCode>.ui-menu</InlineCode>, <InlineCode>.ui-menu-item</InlineCode>,{" "}
          <InlineCode>.ui-compact-row</InlineCode>, sidebar rows, and form labels — and all nested
          text inside them — while leaving prose (<InlineCode>typography.body</InlineCode>) and
          conversation copy (<InlineCode>text-chat</InlineCode>) on their own explicit leading
          tokens.
        </p>

        <Callout title="Pair numeric metrics with tabular-nums">
          <p>
            Apply Tailwind&apos;s <InlineCode>tabular-nums</InlineCode> utility whenever numbers
            update live or align vertically — counts in <InlineCode>Badge</InlineCode>,{" "}
            <InlineCode>CardMetrics</InlineCode>, <InlineCode>CardMeta</InlineCode>, table cells,
            and numeric <InlineCode>InputGroupInput</InlineCode> fields — so digit width changes
            never shift adjacent controls.
          </p>
        </Callout>
      </Section>

      <Section
        id="layout-spacing-scale"
        title="7-step spacing scale"
        description="Choose spacing by the semantic relationship between elements. All seven spacing.* paths emit --ui-space-* variables without touching Tailwind's global --spacing grid."
      >
        <p className="text-muted-foreground">
          Amenus separates{" "}
          <strong className="font-medium text-foreground">composition spacing</strong> (
          <InlineCode>spacing.detail</InlineCode> through <InlineCode>spacing.display</InlineCode> →{" "}
          <InlineCode>--ui-space-*</InlineCode>) from measured control geometry (
          <InlineCode>control.heights.*</InlineCode>, <InlineCode>control.icons.*</InlineCode>) and
          from Tailwind&apos;s global <InlineCode>--spacing</InlineCode>. Adjusting{" "}
          <InlineCode>spacing</InlineCode> via <InlineCode>withTokens()</InlineCode> changes the
          breathing room of cards, forms, dialogs, and blocks while leaving button and input heights
          intact.
        </p>

        <div className="divide-y rounded-lg border">
          {spacingScaleMeta.map((step) => (
            <div
              key={step.id}
              className="grid grid-cols-[4.5rem_minmax(0,1fr)] items-center gap-x-(--ui-space-group) gap-y-1 px-(--ui-space-section) py-(--ui-space-row) @lg:grid-cols-[4.5rem_11.5rem_5.5rem_minmax(0,1fr)]"
            >
              <div
                aria-hidden="true"
                className="flex items-center"
                style={{ gap: `var(${step.token})` }}
              >
                <span className="h-5 w-1.5 rounded-xs bg-foreground" />
                <span className="h-5 w-1.5 rounded-xs bg-foreground" />
              </div>
              <div className="grid gap-0.5">
                <code className="font-mono text-xs font-medium text-foreground">
                  {step.jsonPath}
                </code>
                <code className="font-mono text-[11px] text-muted-foreground">{step.token}</code>
              </div>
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

        <ReferenceTable
          headers={["JSON path", "CSS variable (neutral → spacious)", "Semantic role & examples"]}
          rows={spacingScaleMeta.map((step) => [
            <InlineCode key={step.id}>{step.jsonPath}</InlineCode>,
            <span key={`${step.id}-tok`} className="font-mono text-xs tabular-nums">
              {step.token} ({step.neutralValue} → {step.spaciousValue})
            </span>,
            <span key={`${step.id}-role`}>
              <strong className="font-medium text-foreground">{step.role}</strong> — {step.examples}
            </span>,
          ])}
        />

        <SpacingScalePlayground />

        <CodeSnippet
          title="Composing layouts with emitted --ui-space-* roles"
          code={`{/* Stack related form sections with spacing.section */}
<div className="grid gap-(--ui-space-section)">
  {/* Pair a heading and its description with spacing.detail */}
  <header className="grid gap-(--ui-space-detail)">
    <h3 className="text-sm font-semibold">Team notifications</h3>
    <p className="text-xs text-muted-foreground">Choose where deploy summaries are sent.</p>
  </header>

  {/* Align adjacent actions with spacing.inline */}
  <div className="flex flex-wrap gap-(--ui-space-inline)">
    <Button variant="outline">Discard</Button>
    <Button variant="solid">Save changes</Button>
  </div>
</div>`}
        />
      </Section>

      <Section
        id="structural-metrics"
        title="Chrome & media sizes"
        description="Layout rhythm (spacing.*) stays strictly separate from measured control metrics in Profile JSON and fixed chrome/media conventions."
      >
        <p className="text-muted-foreground">
          When a product switches from dense to spacious layout rhythm, buttons, pickers, menu rows,
          avatars, and sidebar rails must keep predictable hit targets and optical proportions.
          Amenus splits structural sizing into two clear groups: measured interactive metrics owned
          by each Profile JSON, and structural chrome conventions kept in the static bridge.
        </p>

        <Subsection title="Measured control & component metrics (Profile JSON)">
          <ReferenceTable
            headers={["JSON path", "Neutral / Linear", "Governs"]}
            rows={[
              [
                <InlineCode key="ch">control.heights.&#123;xs, sm, default, lg&#125;</InlineCode>,
                "20 / 24 / 28 / 32px (both)",
                "Shared height scale (--ui-control-*) across Button, Input, Select, NativeSelect, Toggle, and Tabs.",
              ],
              [
                <InlineCode key="cg">control.&#123;gutter, gap&#125;</InlineCode>,
                "10px / 6px (both)",
                "Default horizontal padding (--ui-control-gutter) and icon-to-label gap (--ui-control-gap).",
              ],
              [
                <InlineCode key="ci">control.icons.&#123;sm, default, lg&#125;</InlineCode>,
                "12 / 14 / 16px (both)",
                "Direct-child SVG icon dimensions (--ui-icon-sm, --ui-icon, --ui-icon-lg).",
              ],
              [
                <InlineCode key="cf">
                  components.field.&#123;gutter, gap, textSize, iconSize, focusRingWidth&#125;
                </InlineCode>,
                "12px / 6px / textSm / 14px / 1px",
                "Entry field internal geometry plus per-size overrides in components.field.sizes.*.",
              ],
              [
                <InlineCode key="cp">
                  components.picker.&#123;gutter, gap, textSize, caretWidth&#125;
                </InlineCode>,
                "10px / 8px / textSm / 10px",
                "SelectTrigger and NativeSelect internal spacing and reserved caret lane width.",
              ],
              [
                <InlineCode key="cm">
                  components.actionMenu.&#123;rowHeight, itemGutter, itemGap, iconSize,
                  minWidth&#125;
                </InlineCode>,
                "Neutral: 28 / 8 / 8 / 14 / 175px · Linear: 32 / 14 / 8 / 16 / 175px",
                "Action menu row density, icon/indicator sizing, and min/max popup bounds.",
              ],
            ]}
          />
        </Subsection>

        <Subsection title="Sidebar, row & media conventions (static bridge)">
          <ReferenceTable
            headers={["CSS custom property", "Default", "Used by"]}
            rows={[
              [
                <InlineCode key="rh">--ui-row-height / --ui-section-height</InlineCode>,
                "44px / 36px",
                "Default Item rows vs. compact Item rows and section headers.",
              ],
              [
                <InlineCode key="th">--ui-toolbar-height</InlineCode>,
                "44px",
                "Full application toolbar and header bar height including vertical padding.",
              ],
              [
                <InlineCode key="sw">
                  --ui-sidebar-width / --ui-sidebar-row / --ui-sidebar-gap
                </InlineCode>,
                "244px / 28px / 1px",
                "Expanded Sidebar rail width, SidebarMenuButton height, and vertical row gap.",
              ],
              [
                <InlineCode key="dg">--ui-dialog-width / --ui-dialog-gutter</InlineCode>,
                "384px / --ui-space-section",
                "Dialog max-width and modal inset/gap (paired with radius.dialog and shadow.dialog).",
              ],
              [
                <InlineCode key="av">--ui-avatar-sm / --ui-avatar / --ui-avatar-lg</InlineCode>,
                "18px / 24px / 32px",
                "Avatar circles paired with --ui-avatar-text-* (9 / 11px / --ui-text), overlap (6px), and ring (2px).",
              ],
              [
                <InlineCode key="bd">--ui-badge / --ui-badge-icon / --ui-key</InlineCode>,
                "24px / 14px / 18px",
                "Badge pill height, badge icon size, and Kbd keycap square minimum.",
              ],
            ]}
          />
        </Subsection>
      </Section>
    </>
  )
}

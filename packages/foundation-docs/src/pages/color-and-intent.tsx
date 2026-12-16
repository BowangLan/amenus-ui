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
import { assertValidProfile, DesignSystem, type Profile } from "@amenus/ui/system"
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

const matrixProfiles = {
  neutral: { label: "Neutral", profile: neutralJson },
  linear: { label: "Linear", profile: linearJson },
} as const satisfies Record<string, { label: string; profile: Profile }>

type MatrixProfileKey = keyof typeof matrixProfiles

const surfacePairs = [
  {
    jsonPath: "color.background / color.foreground",
    cssVars: "--background / --foreground",
    utilities: "bg-background text-foreground",
    swatchClass: "bg-background text-foreground",
    role: "Page canvas & primary ink",
  },
  {
    jsonPath: "color.card / color.cardForeground",
    cssVars: "--card / --card-foreground",
    utilities: "bg-card text-card-foreground",
    swatchClass: "bg-card text-card-foreground",
    role: "Elevated panels & cards",
  },
  {
    jsonPath: "color.popover / color.popoverForeground",
    cssVars: "--popover / --popover-foreground",
    utilities: "bg-popover text-popover-foreground",
    swatchClass: "bg-popover text-popover-foreground",
    role: "Floating overlays & dialogs",
  },
  {
    jsonPath: "color.primary / color.primaryForeground",
    cssVars: "--primary / --primary-foreground",
    utilities: "bg-primary text-primary-foreground",
    swatchClass: "bg-primary text-primary-foreground",
    role: "Primary fills & default action anchor",
  },
  {
    jsonPath: "color.secondary / color.secondaryForeground",
    cssVars: "--secondary / --secondary-foreground",
    utilities: "bg-secondary text-secondary-foreground",
    swatchClass: "bg-secondary text-secondary-foreground",
    role: "Soft controls & subtle surfaces",
  },
  {
    jsonPath: "color.muted / color.mutedForeground",
    cssVars: "--muted / --muted-foreground",
    utilities: "bg-muted text-muted-foreground",
    swatchClass: "bg-muted text-muted-foreground",
    role: "Subtle wells & secondary metadata",
  },
  {
    jsonPath: "color.accent / color.accentForeground",
    cssVars: "--accent / --accent-foreground",
    utilities: "bg-accent text-accent-foreground",
    swatchClass: "bg-accent text-accent-foreground",
    role: "Hover plates & ghost highlights",
  },
  {
    jsonPath: "color.destructive / color.dangerSolid",
    cssVars: "--destructive / --danger-solid",
    utilities: "text-destructive / bg-destructive",
    swatchClass: "border-destructive/30 bg-destructive/10 text-destructive",
    role: "Destructive ink & solid danger fill",
    solidVar: "--danger-solid",
  },
] as const

const intentRampFields = [
  {
    field: "solid",
    cssVar: "--intent",
    formula: '"{color.dangerSolid}" (status fill) or "{color.primary}"',
    usage: "Background fill for .ui-solid buttons and badges.",
  },
  {
    field: "ink",
    cssVar: "--intent-ink",
    formula: '"{color.destructive}", "{color.success}", "{color.warning}", or "{color.link}"',
    usage: "Foreground ink for .ui-soft, .ui-outline, .ui-ghost, .ui-link, and Alert accents.",
  },
  {
    field: "onSolid",
    cssVar: "--on-intent",
    formula: '"white", "#171000", "{color.background}", or "{color.primaryForeground}"',
    usage: "High-contrast foreground ink placed on top of --intent solid fills.",
  },
  {
    field: "hover",
    cssVar: "--intent-hover",
    formula: '{ mix: ["{intent.<name>.solid}", "#000", 0.85] } (or "{color.primaryHover}")',
    usage: "Hover and aria-expanded fill for .ui-solid controls.",
  },
  {
    field: "pressed",
    cssVar: "--intent-pressed",
    formula: '{ mix: ["{intent.<name>.solid}", "#000", 0.72] } (or "{color.primaryActive}")',
    usage: "Active/pressed fill for .ui-solid controls.",
  },
  {
    field: "tint",
    cssVar: "--intent-tint",
    formula: '{ alpha: ["{intent.<name>.ink}", 0.12] }',
    usage: "Resting fill for .ui-soft and hover fill for .ui-outline / .ui-ghost.",
  },
  {
    field: "highlight",
    cssVar: "--intent-highlight",
    formula: '{ alpha: ["{intent.<name>.ink}", 0.2] }',
    usage: "Hover and expanded fill for .ui-soft controls.",
  },
  {
    field: "border",
    cssVar: "--intent-border",
    formula: '{ alpha: ["{intent.<name>.ink}", 0.38] }',
    usage: "Resting border or inset stroke for .ui-outline controls and Alert frames.",
  },
] as const

const chromeTokens = [
  {
    jsonPath: "color.border",
    cssVar: "--border",
    tailwind: "border-border",
    role: "Structural panel borders, separators, and card dividers.",
  },
  {
    jsonPath: "color.input",
    cssVar: "--input",
    tailwind: "border-input",
    role: "Resting outline fallback for .ui-outline buttons and text fields.",
  },
  {
    jsonPath: "color.ring",
    cssVar: "--ring",
    tailwind: "ring-ring / outline-ring",
    role: "Keyboard :focus-visible outline across buttons, pickers, links, and active controls.",
  },
  {
    jsonPath: "color.controlHover",
    cssVar: "--control-hover",
    tailwind: "bg-control-hover",
    role: "Default hover fill for soft controls when no intent is set.",
  },
  {
    jsonPath: "color.selected",
    cssVar: "--selected",
    tailwind: "bg-selected",
    role: "Selected table row, sidebar item, and active option highlight.",
  },
  {
    jsonPath: "color.icon",
    cssVar: "--icon",
    tailwind: "text-icon",
    role: "Subdued icon ink for decorative adornments and neutral item icons.",
  },
  {
    jsonPath: "color.controlBorder",
    cssVar: "--ui-control-border",
    tailwind: "border-(--ui-control-border)",
    role: "Resting border color for .ui-button.ui-soft (links to {color.input} by default).",
  },
  {
    jsonPath: "color.field",
    cssVar: "--ui-field",
    tailwind: "bg-field",
    role: "Entry background for .ui-entry and .ui-field-group (e.g. { alpha: ['{color.input}', 0.3] }).",
  },
  {
    jsonPath: "color.fieldHover",
    cssVar: "--ui-field-hover",
    tailwind: "border-field-hover",
    role: "Hover border color for text inputs and field groups.",
  },
  {
    jsonPath: "color.fieldFocus",
    cssVar: "--ui-field-focus",
    tailwind: "border-field-focus",
    role: "Focus border and focus ring color for active inputs and field groups.",
  },
  {
    jsonPath: "color.placeholder",
    cssVar: "--ui-placeholder",
    tailwind: "text-(--ui-placeholder)",
    role: "Input placeholder text (.ui-entry::placeholder) and picker placeholder ink.",
  },
  {
    jsonPath: "color.backdrop",
    cssVar: "--ui-backdrop",
    tailwind: "bg-(--ui-backdrop)",
    role: "Translucent modal scrim behind Dialog, AlertDialog, and Sheet overlays.",
  },
  {
    jsonPath: "color.menuSurface",
    cssVar: "--ui-menu-surface",
    tailwind: "bg-(--ui-menu-surface)",
    role: "Base surface for .ui-menu list popups (Select, Combobox); ActionMenu declares components.actionMenu.surface.",
  },
  {
    jsonPath: "color.tooltip",
    cssVar: "--ui-tooltip",
    tailwind: "bg-tooltip",
    role: "Tooltip surface fill paired with color.tooltipForeground.",
  },
  {
    jsonPath: "color.tooltipForeground",
    cssVar: "--ui-tooltip-fg",
    tailwind: "text-tooltip-foreground",
    role: "Tooltip text ink paired with color.tooltip.",
  },
  {
    jsonPath: "color.contentBorder",
    cssVar: "--ui-content-border",
    tailwind: "border-(--ui-content-border)",
    role: "Content frame and divider seam (4-quadrant hairline in Linear).",
  },
  {
    jsonPath: "color.rowHover",
    cssVar: "--ui-row-hover",
    tailwind: "bg-(--ui-row-hover)",
    role: "Interactive list, sidebar, and table row hover plate.",
  },
] as const

const MATRIX_SCOPE_ID = "docs-color-matrix"

function IntentEmphasisMatrix() {
  const [profileKey, setProfileKey] = useState<MatrixProfileKey>("neutral")
  const [selectedEmphasis, setSelectedEmphasis] = useState<EmphasisKey>("soft")
  const [controlKind, setControlKind] = useState<"button" | "badge">("button")

  const activeProfile = matrixProfiles[profileKey].profile
  const activeEmphasisMeta =
    emphasisMeta.find((entry) => entry.id === selectedEmphasis) ?? emphasisMeta[0]!

  const code =
    controlKind === "button"
      ? `import { Button } from "@amenus/ui/components/button"

export function IntentButtons() {
  return (
    <div className="flex flex-wrap gap-(--ui-space-inline)">
      {/* Omit intent to delegate to profile color.action* */}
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
      title="Intent × Emphasis playground"
      caption="Switch between Neutral and Linear profiles, toggle Button vs. Badge, and inspect all 5 intents across all 5 emphasis levels."
      code={code}
      align="stretch"
      toolbar={
        <>
          <div className="flex flex-wrap items-center gap-1">
            {(Object.keys(matrixProfiles) as MatrixProfileKey[]).map((key) => (
              <Button
                key={key}
                size="xs"
                variant={profileKey === key ? "solid" : "outline"}
                aria-pressed={profileKey === key}
                onClick={() => setProfileKey(key)}
              >
                {matrixProfiles[key].label}
              </Button>
            ))}
          </div>
          <div className="flex items-center gap-1">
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
          <div className="flex flex-wrap items-center gap-1">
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
      <DesignSystem
        profile={activeProfile}
        scopeId={MATRIX_SCOPE_ID}
        className="rounded-lg border bg-background p-(--ui-space-section) text-foreground"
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
      </DesignSystem>

      <div className="rounded-lg border bg-muted/35 p-(--ui-space-group) text-xs text-muted-foreground">
        <strong className="font-medium text-foreground">
          {activeEmphasisMeta.id} (.{activeEmphasisMeta.className})
        </strong>{" "}
        — {activeEmphasisMeta.surfaceFormula}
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
      caption="The Translator resets --intent and all 7 sibling ramp variables to initial on every control boundary, so nested buttons inside a danger or warning Alert never inherit its tint."
      align="stretch"
      code={`<Alert intent="${alertIntent}">
  <TriangleAlert />
  <AlertTitle>Deployment paused</AlertTitle>
  <AlertDescription>
    Nested buttons reset --intent: initial at their own element boundary,
    so default, neutral, and accent actions stay independent of the alert.
  </AlertDescription>
  <AlertAction className="flex flex-wrap items-center gap-(--ui-space-tight)">
    <Button size="xs" variant="outline" intent="neutral">Dismiss</Button>
    <Button size="xs" variant="soft" intent="accent">Inspect</Button>
    <Button size="xs" variant="solid">Retry</Button>
  </AlertAction>
</Alert>`}
      toolbar={
        <div className="flex flex-wrap items-center gap-1">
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
            Inside <InlineCode>Alert intent=&quot;{alertIntent}&quot;</InlineCode>, the nested{" "}
            <InlineCode>neutral</InlineCode>, <InlineCode>accent</InlineCode>, and omitted-intent
            buttons each reset <InlineCode>--intent: initial</InlineCode> and render in their own
            color families.
          </AlertDescription>
          <AlertAction className="flex flex-wrap items-center gap-(--ui-space-tight)">
            <Button size="xs" variant="outline" intent="neutral">
              Neutral
            </Button>
            <Button size="xs" variant="soft" intent="accent">
              Accent
            </Button>
            <Button size="xs" variant="solid">
              Default
            </Button>
          </AlertAction>
        </Alert>

        <div className="flex flex-wrap items-center justify-between gap-(--ui-space-inline) rounded-lg border px-(--ui-space-group) py-(--ui-space-inline)">
          <span className="text-xs text-muted-foreground">
            <InlineCode>Toggle</InlineCode> also consumes <InlineCode>intent</InlineCode>, and{" "}
            <InlineCode>variant=&quot;destructive&quot;</InlineCode> aliases soft danger:
          </span>
          <div className="flex flex-wrap items-center gap-(--ui-space-inline)">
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
        description="Every profile.color.* token names a semantic role, not a hue. The Translator emits CSS custom properties in @layer amenus and core.css bridges them to Tailwind via @theme inline."
      >
        <p className="text-muted-foreground">
          Each color in a Profile JSON co-locates its light and dark values (using{" "}
          <InlineCode>{`{ light, dark }`}</InlineCode>, intra-profile{" "}
          <InlineCode>{`"{color.*}"`}</InlineCode> links, or OKLab expressions). Always pair a
          surface utility with its matching foreground utility — never hardcode raw Tailwind palette
          classes such as <InlineCode>bg-zinc-900</InlineCode> or{" "}
          <InlineCode>text-red-600</InlineCode> inside shared components.
        </p>

        <div className="grid grid-cols-1 gap-(--ui-space-inline) @sm:grid-cols-2">
          {surfacePairs.map((pair) => (
            <div
              key={pair.jsonPath}
              className={`grid gap-(--ui-space-detail) rounded-lg border p-(--ui-space-group) ${pair.swatchClass}`}
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="text-xl font-semibold">Aa</span>
                  {"solidVar" in pair && (
                    <span
                      aria-hidden="true"
                      className="size-4 rounded-sm border border-black/10 bg-(--danger-solid)"
                    />
                  )}
                </div>
                <span className="text-xs opacity-75">{pair.role}</span>
              </div>
              <div className="grid gap-0.5 font-mono text-[11px]">
                <span>{pair.jsonPath}</span>
                <span className="opacity-80">{pair.cssVars}</span>
                <span className="opacity-80">{pair.utilities}</span>
              </div>
            </div>
          ))}
        </div>

        <Callout title="Status & primary interaction tokens">
          <p>
            Alongside <InlineCode>color.destructive</InlineCode> /{" "}
            <InlineCode>color.dangerSolid</InlineCode>, every Profile JSON also defines{" "}
            <InlineCode>color.success</InlineCode> / <InlineCode>color.successSolid</InlineCode> (
            <InlineCode>--success</InlineCode> / <InlineCode>--success-solid</InlineCode>),{" "}
            <InlineCode>color.warning</InlineCode> / <InlineCode>color.warningSolid</InlineCode> (
            <InlineCode>--warning</InlineCode> / <InlineCode>--warning-solid</InlineCode>), and
            primary interaction states <InlineCode>color.primaryHover</InlineCode> /{" "}
            <InlineCode>color.primaryActive</InlineCode> (<InlineCode>--primary-hover</InlineCode> /{" "}
            <InlineCode>--primary-active</InlineCode>).
          </p>
        </Callout>
      </Section>

      <Section
        id="intent-and-emphasis"
        title="Intent × Emphasis"
        description="Meaning (intent) and visual weight (variant) are orthogonal axes powered by surfaceVariants in foundation.ts and explicit profile.intent.* ramps."
      >
        <p className="text-muted-foreground">
          <InlineCode>surfaceVariants</InlineCode> in{" "}
          <InlineCode>@amenus/ui/lib/foundation</InlineCode> drives <InlineCode>Button</InlineCode>{" "}
          and <InlineCode>Badge</InlineCode>, while <InlineCode>intents</InlineCode> also powers{" "}
          <InlineCode>Alert</InlineCode>, <InlineCode>Toggle</InlineCode>, and{" "}
          <InlineCode>ToggleGroup</InlineCode>. Always accompany color with text or an icon so
          meaning remains clear without color vision.
        </p>

        <IntentEmphasisMatrix />

        <Subsection title="Five semantic intents">
          <ReferenceTable
            headers={["Intent & JSON path", "Solid / ink links & emitted vars", "When to use"]}
            rows={intentMeta.map((item) => [
              <div key={item.id} className="grid gap-0.5">
                <InlineCode>intent=&quot;{item.id}&quot;</InlineCode>
                <span className="font-mono text-[11px] text-muted-foreground">{item.jsonPath}</span>
              </div>,
              <div key={`${item.id}-tok`} className="grid gap-0.5 font-mono text-xs">
                <span>
                  {item.solidPath} / {item.inkPath}
                </span>
                <span className="text-[11px] opacity-80">
                  {item.solidToken} / {item.inkToken}
                </span>
              </div>,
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

        <Callout title="Omitted intent, legacy aliases & components.button.softDanger*">
          <p>
            Omitting <InlineCode>intent</InlineCode> delegates to{" "}
            <InlineCode>color.action</InlineCode>, <InlineCode>color.actionForeground</InlineCode>,{" "}
            <InlineCode>color.actionHover</InlineCode>, and{" "}
            <InlineCode>color.actionActive</InlineCode> (<InlineCode>--ui-action*</InlineCode>).
            Passing <InlineCode>intent=&quot;neutral&quot;</InlineCode> explicitly binds the control
            to <InlineCode>intent.neutral</InlineCode> (
            <InlineCode>{`{color.foreground}`}</InlineCode> /{" "}
            <InlineCode>{`{color.background}`}</InlineCode>).
          </p>
          <p>
            For shadcn ergonomics, <InlineCode>variant=&quot;default&quot;</InlineCode> maps to{" "}
            <InlineCode>solid</InlineCode>, <InlineCode>variant=&quot;secondary&quot;</InlineCode>{" "}
            maps to <InlineCode>soft</InlineCode>, and{" "}
            <InlineCode>variant=&quot;destructive&quot;</InlineCode> maps to{" "}
            <InlineCode>variant=&quot;soft&quot; intent=&quot;danger&quot;</InlineCode>.
          </p>
          <p>
            Soft danger buttons are governed explicitly in Profile JSON by{" "}
            <InlineCode>components.button.softDanger.borderColor</InlineCode>,{" "}
            <InlineCode>components.button.softDanger.shadow</InlineCode>, and{" "}
            <InlineCode>components.button.softDanger.backgroundClip</InlineCode> — with zero hidden
            CSS overrides — so every profile declares whether soft danger controls drop their border
            and shadow (<InlineCode>&quot;transparent&quot;</InlineCode> /{" "}
            <InlineCode>&quot;none&quot;</InlineCode> /{" "}
            <InlineCode>&quot;border-box&quot;</InlineCode>) or keep chrome.
          </p>
        </Callout>
      </Section>

      <Section
        id="expressions-and-isolation"
        title="OKLab expressions & local intent isolation"
        description="Every intent ramp is declared explicitly in Profile JSON using OKLab { mix } and { alpha } expressions — zero hidden CSS formulas — and resets locally at every control boundary."
      >
        <p className="text-muted-foreground">
          Under the three-part pure-JSON architecture, the Translator never invents secret hover or
          tint formulas in CSS. Instead, each of the five intents in{" "}
          <InlineCode>profile.intent</InlineCode> declares all eight states explicitly using links
          and OKLab <InlineCode>{`{ mix }`}</InlineCode> / <InlineCode>{`{ alpha }`}</InlineCode>{" "}
          expressions. Changing an intent ramp in JSON changes the emitted CSS deterministically
          across light and dark modes.
        </p>

        <CodeSnippet
          title="Explicit OKLab intent ramp in Profile JSON (neutral.json excerpt)"
          code={`"intent": {
  "danger": {
    "solid": "{color.dangerSolid}",
    "ink": "{color.destructive}",
    "onSolid": "white",
    "hover":     { "mix":   ["{intent.danger.solid}", "#000", 0.85] },
    "pressed":   { "mix":   ["{intent.danger.solid}", "#000", 0.72] },
    "tint":      { "alpha": ["{intent.danger.ink}", 0.12] },
    "highlight": { "alpha": ["{intent.danger.ink}", 0.2] },
    "border":    { "alpha": ["{intent.danger.ink}", 0.38] }
  }
}

/* Emitted by translateProfile() in @layer amenus: */
:where(.ui-button, .ui-badge, .ui-alert, .ui-toggle, .ui-tab, .ui-picker) {
  --intent: initial;
  --intent-ink: initial;
  --on-intent: initial;
  --intent-hover: initial;
  --intent-pressed: initial;
  --intent-tint: initial;
  --intent-highlight: initial;
  --intent-border: initial;
}`}
        />

        <Subsection title="Eight explicit slots in IntentDefinition">
          <ReferenceTable
            headers={["JSON field & CSS var", "Typical JSON expression", "Consumed by"]}
            rows={intentRampFields.map((row) => [
              <div key={row.field} className="grid gap-0.5">
                <InlineCode>intent.&lt;name&gt;.{row.field}</InlineCode>
                <span className="font-mono text-[11px] text-muted-foreground">{row.cssVar}</span>
              </div>,
              <code key={`${row.field}-expr`} className="font-mono text-xs">
                {row.formula}
              </code>,
              row.usage,
            ])}
          />
        </Subsection>

        <LocalIntentIsolationDemo />
      </Section>

      <Section
        id="chrome-and-states"
        title="Chrome & interactive state tokens"
        description="Dedicated profile.color.* slots separate structural borders, field states, hover plates, selection fills, overlays, and icons."
      >
        <p className="text-muted-foreground">
          The Translator emits palette chrome keys directly (<InlineCode>--border</InlineCode>,{" "}
          <InlineCode>--input</InlineCode>, <InlineCode>--ring</InlineCode>,{" "}
          <InlineCode>--control-hover</InlineCode>, <InlineCode>--selected</InlineCode>,{" "}
          <InlineCode>--icon</InlineCode>) and namespaces UI-specific chrome roles under{" "}
          <InlineCode>--ui-*</InlineCode>. Keys bridged in <InlineCode>core.css</InlineCode>{" "}
          <InlineCode>@theme inline</InlineCode> can be used as standard Tailwind utilities; the
          rest are consumed by emitted rules or Tailwind CSS 4 variable syntax (
          <InlineCode>bg-(--ui-backdrop)</InlineCode>).
        </p>

        <ReferenceTable
          headers={["Profile JSON path", "CSS var & Tailwind utility", "Component role"]}
          rows={chromeTokens.map((item) => [
            <InlineCode key={item.jsonPath}>{item.jsonPath}</InlineCode>,
            <div key={`${item.jsonPath}-var`} className="grid gap-0.5 font-mono text-xs">
              <span>{item.cssVar}</span>
              <span className="text-[11px] opacity-80">{item.tailwind}</span>
            </div>,
            item.role,
          ])}
        />

        <Callout title="Action, ghost & link ink roles">
          <p>
            Six additional <InlineCode>profile.color.*</InlineCode> tokens wire default button and
            link text when <InlineCode>intent</InlineCode> is omitted:{" "}
            <InlineCode>color.action</InlineCode> (<InlineCode>--ui-action</InlineCode>),{" "}
            <InlineCode>color.actionHover</InlineCode> (<InlineCode>--ui-action-hover</InlineCode>),{" "}
            <InlineCode>color.actionActive</InlineCode> (<InlineCode>--ui-action-active</InlineCode>
            ), <InlineCode>color.actionForeground</InlineCode> (
            <InlineCode>--ui-action-fg</InlineCode>), <InlineCode>color.ghostForeground</InlineCode>{" "}
            (<InlineCode>--ui-ghost-fg</InlineCode>), and <InlineCode>color.link</InlineCode> (
            <InlineCode>--ui-link</InlineCode>).
          </p>
        </Callout>
      </Section>
    </>
  )
}

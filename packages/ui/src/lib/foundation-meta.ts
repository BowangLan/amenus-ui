import type { controlSizes, emphasis, intents, overlayVariants } from "@amenus/ui/lib/foundation"
import type { VariantProps } from "class-variance-authority"

export type LayerNumber = 1 | 2 | 3 | 4

export interface SystemLayerMeta {
  readonly number: LayerNumber
  readonly id: "base" | "configuration" | "recipes" | "components"
  readonly title: string
  readonly cssLayer: string
  readonly sourcePaths: readonly string[]
  readonly summary: string
  readonly owns: readonly string[]
  readonly whenToEdit: string
}

export const systemLayers: readonly SystemLayerMeta[] = [
  {
    number: 1,
    id: "base",
    title: "Neutral base & core entry",
    cssLayer: "@layer base + @theme inline",
    sourcePaths: [
      "packages/ui/src/styles/neutral.json",
      "packages/ui/src/styles/base.generated.css",
      "packages/ui/src/styles/core.css",
    ],
    summary:
      "Defines the complete fallback token contract, Tailwind theme aliases, base document defaults, and reduced-motion rules.",
    owns: [
      "Semantic palette tokens and surface/foreground pairs using light-dark() and color-mix()",
      "All --ui-* geometry, typography, spacing, overlay, sidebar, and conversation roles",
      "@theme inline utility aliases (bg-*, text-*, rounded-*, shadow-*) and base body/cursor rules",
    ],
    whenToEdit:
      "Change Layer 1 when introducing a new contract role, adjusting neutral fallback defaults, or exposing a new Tailwind theme alias.",
  },
  {
    number: 2,
    id: "configuration",
    title: "Configuration & profiles",
    cssLayer: "@layer base + @layer components (scoped)",
    sourcePaths: [
      "packages/ui/src/styles/profiles/<id>/profile.json",
      "packages/ui/src/styles/profiles/<id>/spec.md",
      "scripts/profile-compiler.mts",
    ],
    summary:
      "Declares a complete visual language through typed JSON tokens and curated component presets compiled into scoped CSS.",
    owns: [
      "Token overrides across standard, dark, retina (2dppx), and retinaDark modes",
      "Typed component override presets (picker frames, menu motion, sidebar selection, button metrics)",
      "Scoped activation via data-design-system on the document root or a subtree",
    ],
    whenToEdit:
      "Change Layer 2 when creating or tuning a named design-system profile, or override tokens on unlayered :root for application branding.",
  },
  {
    number: 3,
    id: "recipes",
    title: "Shared recipes & foundation helpers",
    cssLayer: "@layer components",
    sourcePaths: [
      "packages/ui/src/lib/foundation.ts",
      "packages/ui/src/styles/recipes.css",
      "packages/ui/src/lib/utils.ts",
    ],
    summary:
      "Translates component props into semantic CSS classes and binds visual geometry, intent ramps, focus rings, and interaction states to Layer 1–2 tokens.",
    owns: [
      "CVA helpers: controlSizes, toolbarVariants, fieldVariants, pickerTriggerVariants, surfaceVariants, joinedControlEdges, actionMenuItemVariants, overlayVariants",
      "Purpose-based radius mapping, local intent isolation, leading-normal control typography, coarse-pointer touch floors, and row/composer/switch rules",
      "Custom tailwind-merge configuration in cn() so text-control, text-chat, and custom shadows merge safely",
    ],
    whenToEdit:
      "Change Layer 3 when a visual behavior, size alignment, state calculation, or interaction invariant should travel across multiple components.",
  },
  {
    number: 4,
    id: "components",
    title: "Components & blocks",
    cssLayer: "@layer utilities (caller overrides)",
    sourcePaths: [
      "packages/ui/src/components/*.tsx",
      "packages/ui/src/lib/icons.ts",
      "packages/ui/src/blocks/*.tsx",
    ],
    summary:
      "Combines React 19 and Base UI primitives with Layer 3 recipes to deliver accessible structure, keyboard behavior, slots, and composition.",
    owns: [
      "Accessibility semantics, focus management, portals, and keyboard navigation via Base UI",
      "Orthogonal component props (intent, variant, size, iconOnly, radiusRole, interactive, render)",
      "data-slot styling hooks, Hugeicons wrappers, RTL DirectionProvider, and multi-component blocks",
    ],
    whenToEdit:
      "Change Layer 4 when building new UI primitives, refining DOM structure or ARIA behavior, or composing product screens.",
  },
] as const

export type IntentKey = keyof typeof intents
export type EmphasisKey = keyof typeof emphasis
export type ControlSizeKey = keyof typeof controlSizes
export type OverlaySurfaceKey = NonNullable<VariantProps<typeof overlayVariants>["surface"]>

export interface IntentMeta {
  readonly id: IntentKey
  readonly className: (typeof intents)[IntentKey]
  readonly label: string
  readonly meaning: string
  readonly solidToken: string
  readonly inkToken: string
  readonly sampleLabel: string
}

export const intentMeta: readonly IntentMeta[] = [
  {
    id: "neutral",
    className: "ui-neutral",
    label: "Neutral",
    meaning:
      "Explicitly requests neutral foreground/background ink regardless of the surrounding action theme.",
    solidToken: "--foreground",
    inkToken: "--foreground",
    sampleLabel: "Draft",
  },
  {
    id: "accent",
    className: "ui-accent",
    label: "Accent",
    meaning: "Highlights a primary brand emphasis, featured item, or active focal point.",
    solidToken: "--primary",
    inkToken: "--ui-link",
    sampleLabel: "Featured",
  },
  {
    id: "success",
    className: "ui-success",
    label: "Success",
    meaning: "Confirms completion, healthy status, or a positive validation outcome.",
    solidToken: "--success-solid",
    inkToken: "--success",
    sampleLabel: "Published",
  },
  {
    id: "warning",
    className: "ui-warning",
    label: "Warning",
    meaning: "Signals caution, pending review, or a non-blocking condition needing attention.",
    solidToken: "--warning-solid",
    inkToken: "--warning",
    sampleLabel: "Needs review",
  },
  {
    id: "danger",
    className: "ui-danger",
    label: "Danger",
    meaning: "Marks destructive actions, irreversible operations, or critical errors.",
    solidToken: "--danger-solid",
    inkToken: "--destructive",
    sampleLabel: "Failed",
  },
] as const

export interface EmphasisMeta {
  readonly id: EmphasisKey
  readonly className: (typeof emphasis)[EmphasisKey]
  readonly legacyAlias?: string
  readonly guidance: string
  readonly surfaceFormula: string
}

export const emphasisMeta: readonly EmphasisMeta[] = [
  {
    id: "solid",
    className: "ui-solid",
    legacyAlias: "default",
    guidance: "Highest visual weight. Reserve for the primary command or focal status in a view.",
    surfaceFormula: "Fill: --intent (fallback --ui-action) · Ink: --on-intent (--ui-action-fg)",
  },
  {
    id: "soft",
    className: "ui-soft",
    legacyAlias: "secondary (and destructive → soft + danger)",
    guidance:
      "Tinted low-glare fill suited for secondary controls, repeated status badges, and soft danger actions.",
    surfaceFormula:
      "Fill: 12% --intent-ink tint (fallback --secondary) · Hover: 20% tint (--control-hover)",
  },
  {
    id: "outline",
    className: "ui-outline",
    guidance:
      "Crisp 1px stroke without a resting fill. Ideal for secondary toolbar actions and cancel buttons.",
    surfaceFormula: "Border: 38% --intent-ink (fallback --input) · Hover: --intent-tint (--accent)",
  },
  {
    id: "ghost",
    className: "ui-ghost",
    guidance:
      "Minimal chrome until hovered or pressed. Best for dense icon rows, table actions, and dismiss buttons.",
    surfaceFormula: "Resting: transparent (--ui-ghost-fg) · Hover: --intent-tint (--accent)",
  },
  {
    id: "link",
    className: "ui-link",
    guidance:
      "Inline text treatment that underlines on hover. Use an anchor element for real navigation.",
    surfaceFormula: "Ink: --intent-ink (fallback --ui-link) · Underline offset: 4px on hover",
  },
] as const

export interface SpacingStepMeta {
  readonly id: "detail" | "tight" | "inline" | "row" | "group" | "section" | "display"
  readonly token: `--ui-space-${string}`
  readonly neutralValue: string
  readonly spaciousValue: string
  readonly role: string
  readonly examples: string
}

export const spacingScaleMeta: readonly SpacingStepMeta[] = [
  {
    id: "detail",
    token: "--ui-space-detail",
    neutralValue: "4px",
    spaciousValue: "6px",
    role: "Tightly coupled text pairs",
    examples: "Card title to description, metric label to value, item title to subtitle",
  },
  {
    id: "tight",
    token: "--ui-space-tight",
    neutralValue: "6px",
    spaciousValue: "8px",
    role: "Micro adornment separation",
    examples: "Status icon to text, small attachments, inset list padding",
  },
  {
    id: "inline",
    token: "--ui-space-inline",
    neutralValue: "8px",
    spaciousValue: "10px",
    role: "Adjacent controls and labels",
    examples: "Label to field, action button rows, table cell padding, compact row inset",
  },
  {
    id: "row",
    token: "--ui-space-row",
    neutralValue: "10px",
    spaciousValue: "12px",
    role: "Row internals and popovers",
    examples: "Compact row icon to label, popover content padding, alert vertical inset",
  },
  {
    id: "group",
    token: "--ui-space-group",
    neutralValue: "12px",
    spaciousValue: "16px",
    role: "Related content clusters",
    examples: "Small card inset (--card-spacing), checkbox/radio groups, bubble padding",
  },
  {
    id: "section",
    token: "--ui-space-section",
    neutralValue: "16px",
    spaciousValue: "20px",
    role: "Primary container rhythm",
    examples: "Default card inset and gap, FieldGroup spacing, default --ui-dialog-gutter",
  },
  {
    id: "display",
    token: "--ui-space-display",
    neutralValue: "24px",
    spaciousValue: "28px",
    role: "Breathing room and focus",
    examples: "Centered card vertical padding, empty states, feature callout blocks",
  },
] as const

export interface ControlSizeMeta {
  readonly id: ControlSizeKey
  readonly className: (typeof controlSizes)[ControlSizeKey]
  readonly token: `--ui-control${string}`
  readonly neutralHeight: string
  readonly iconToken: string
  readonly guidance: string
}

export const controlSizeMeta: readonly ControlSizeMeta[] = [
  {
    id: "xs",
    className: "ui-control-xs",
    token: "--ui-control-xs",
    neutralHeight: "20px",
    iconToken: "--ui-icon-sm (12px)",
    guidance: "Inline micro-actions inside InputGroup addons, code headers, and dense chips.",
  },
  {
    id: "sm",
    className: "ui-control-sm",
    token: "--ui-control-sm",
    neutralHeight: "24px",
    iconToken: "--ui-icon (14px)",
    guidance: "Compact toolbars, filter bars, table header controls, and panel utilities.",
  },
  {
    id: "default",
    className: "ui-control-default",
    token: "--ui-control",
    neutralHeight: "28px",
    iconToken: "--ui-icon (14px)",
    guidance: "Everyday forms, settings screens, pickers, and primary action rows.",
  },
  {
    id: "lg",
    className: "ui-control-lg",
    token: "--ui-control-lg",
    neutralHeight: "32px",
    iconToken: "--ui-icon-lg (16px)",
    guidance: "Prominent hero forms, onboarding flows, and touch-friendly primary actions.",
  },
] as const

export interface RadiusFamilyMeta {
  readonly token: `--ui-${string}-radius` | "--radius"
  readonly neutralDefault: string
  readonly category: "base" | "control" | "overlay"
  readonly appliesTo: string
}

export const radiusFamilyMeta: readonly RadiusFamilyMeta[] = [
  {
    token: "--radius",
    neutralDefault: "8px",
    category: "base",
    appliesTo: "Root radius anchor, Alerts, Tooltips, rounded-lg, and default --ui-control-radius",
  },
  {
    token: "--ui-action-radius",
    neutralDefault: "var(--ui-control-radius)",
    category: "control",
    appliesTo: 'Command buttons (.ui-button) and explicit Button radiusRole="action"',
  },
  {
    token: "--ui-picker-radius",
    neutralDefault: "var(--ui-control-radius)",
    category: "control",
    appliesTo:
      'SelectTrigger, NativeSelect, standalone ComboboxTrigger, Button radiusRole="picker"',
  },
  {
    token: "--ui-field-radius",
    neutralDefault: "var(--ui-picker-radius)",
    category: "control",
    appliesTo: "Text Inputs, Textareas, search bars, InputGroups, and buttons inside a field group",
  },
  {
    token: "--ui-popup-trigger-radius",
    neutralDefault: "var(--ui-picker-radius)",
    category: "control",
    appliesTo: 'DropdownMenuTrigger, PopoverTrigger, and buttons with aria-haspopup="menu"',
  },
  {
    token: "--ui-toggle-radius",
    neutralDefault: "var(--ui-picker-radius)",
    category: "control",
    appliesTo: "Toggle, ToggleGroup, and buttons carrying aria-pressed",
  },
  {
    token: "--ui-tab-radius",
    neutralDefault: "var(--ui-picker-radius)",
    category: "control",
    appliesTo: "Default TabsTrigger items",
  },
  {
    token: "--ui-navigation-radius",
    neutralDefault: "var(--ui-picker-radius)",
    category: "control",
    appliesTo:
      "Top-level NavigationMenu links, ui-toolbar-item, Pagination, Calendar arrows, non-solid toolbar buttons",
  },
  {
    token: "--ui-button-group-radius",
    neutralDefault: "var(--ui-picker-radius)",
    category: "control",
    appliesTo: "Outer corners of joined ButtonGroup buttons and ButtonGroupText labels",
  },
  {
    token: "--ui-popup-radius",
    neutralDefault: "var(--radius)",
    category: "overlay",
    appliesTo: "Popovers, DropdownMenu, ContextMenu, Menubar, Select, and Combobox popups",
  },
  {
    token: "--ui-menu-radius",
    neutralDefault: "6px",
    category: "overlay",
    appliesTo: "Highlighted menu rows and option hover plates inside overlays",
  },
  {
    token: "--ui-dialog-radius",
    neutralDefault: "var(--ui-panel-radius) (12px)",
    category: "overlay",
    appliesTo: "Dialog and AlertDialog containers (inherits from --ui-panel-radius / rounded-xl)",
  },
] as const

export interface OverlaySurfaceMeta {
  readonly id: OverlaySurfaceKey
  readonly classes: string
  readonly consumers: string
  readonly tokens: string
  readonly notes: string
}

export const overlaySurfaceMeta: readonly OverlaySurfaceMeta[] = [
  {
    id: "menu",
    classes: "ui-menu ui-action-menu",
    consumers: "DropdownMenu, ContextMenu, Menubar",
    tokens:
      "--ui-menu-surface, --ui-menu-shadow, --ui-menu-filter, --ui-menu-padding, --ui-menu-width",
    notes:
      "Owns outer padding directly and wires full-bleed or inset row highlights, dividers, labels, and shortcuts.",
  },
  {
    id: "list",
    classes: "ui-menu",
    consumers: "SelectContent, ComboboxContent",
    tokens: "--ui-menu-surface, --ui-menu-shadow, --ui-popup-radius, --ui-popup-ring",
    notes:
      "Shares menu elevation and motion while delegating padding and scroll behavior to the inner list.",
  },
  {
    id: "popover",
    classes: "ui-popover",
    consumers: "PopoverContent, HoverCardContent",
    tokens: "--popover, --popup-shadow, --ui-popup-radius, --ui-space-row",
    notes:
      "Floating panel for rich controls, pickers, or explanatory content; supports flush mode for embedded widgets.",
  },
  {
    id: "dialog",
    classes: "ui-dialog",
    consumers: "DialogContent, AlertDialogContent",
    tokens:
      "--popover, --ui-dialog-shadow, --ui-dialog-radius, --ui-dialog-gutter, --ui-dialog-width, --ui-backdrop",
    notes:
      "Centered modal surface paired with a backdrop scrim and independent --ui-dialog-gutter padding/gap.",
  },
] as const

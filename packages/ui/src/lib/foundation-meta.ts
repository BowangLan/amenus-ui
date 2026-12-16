import type { controlSizes, emphasis, intents, overlayVariants } from "@amenus/ui/lib/foundation"
import type { VariantProps } from "class-variance-authority"

export type PartNumber = 1 | 2 | 3

export interface SystemPartMeta {
  readonly number: PartNumber
  readonly id: "profile" | "translator" | "components"
  readonly title: string
  readonly runtimeRole: string
  readonly sourcePaths: readonly string[]
  readonly summary: string
  readonly owns: readonly string[]
  readonly whenToEdit: string
}

export const systemParts: readonly SystemPartMeta[] = [
  {
    number: 1,
    id: "profile",
    title: "Profile JSON",
    runtimeRole: "Pure, complete JSON (zero extends · zero CSS)",
    sourcePaths: [
      "packages/ui/src/system/profiles/neutral.json",
      "packages/ui/src/system/profiles/linear.json",
      "packages/ui/src/system/profile.schema.json",
    ],
    summary:
      "A single self-contained JSON document declaring an entire design language — co-located light/dark and 1x/2x modes, profile-local defs, intra-profile links, expressions, and total discriminated-union component visuals.",
    owns: [
      "Every semantic color, intent ramp, typography scale, spacing step, radius family, shadow stack, motion timing, and control metric",
      "Co-located adaptive values ({ light, dark }, { '1x', '2x' }), intra-profile '{path}' links, and structured expressions (mix, alpha, calc)",
      "Total discriminated-union component visuals (button, field, picker, card, actionMenu) with zero hidden defaults or cross-profile extends",
    ],
    whenToEdit:
      "Edit or clone a Profile JSON (or call withTokens(profile, patch)) to design a new visual language or customize your application's brand.",
  },
  {
    number: 2,
    id: "translator",
    title: "Validator & Translator",
    runtimeRole: "Pure JSON → @layer base + @layer components CSS",
    sourcePaths: [
      "packages/ui/src/system/types.ts",
      "packages/ui/src/system/schema.ts",
      "packages/ui/src/system/resolve.ts",
      "packages/ui/src/system/translate.ts",
      "packages/ui/src/system/design-system.tsx",
    ],
    summary:
      "A zero-dependency TypeScript schema, 4-quadrant resolver, pure translateProfile() engine, and React 19 <DesignSystem> provider that turns any valid Profile JSON into layered CSS at runtime, during SSR, or at build time.",
    owns: [
      "Strict runtime validation (required keys, discriminated unions, cycle checks, unused defs, raw-CSS rejection) and Draft 2020-12 JSON Schema generation",
      "4-quadrant resolution across (light | dark) × (1x | 2x) emitting CSS-native light-dark() and @media (min-resolution: 2dppx) rules",
      "Root (:root) and nested @scope ([data-design-system]) emission, React 19 <style precedence='amenus'> hoisting, portal container context, and withTokens()",
    ],
    whenToEdit:
      "Change the Translator when adding a new profile schema field, a new component visual mode, or refining mechanical/a11y CSS invariants.",
  },
  {
    number: 3,
    id: "components",
    title: "Components & blocks",
    runtimeRole: "Base UI + Tailwind layout & @theme inline + .ui-* hooks",
    sourcePaths: [
      "packages/ui/src/components/*.tsx",
      "packages/ui/src/lib/foundation.ts",
      "packages/ui/src/lib/icons.ts",
      "packages/ui/src/blocks/*.tsx",
    ],
    summary:
      "React 19 and Base UI primitives paired with Tailwind layout utilities, @theme inline aliases, and .ui-*/data-slot styling hooks — completely oblivious to profile names.",
    owns: [
      "Accessibility semantics, keyboard navigation, focus management, and Base UI portals wired to useDesignSystemPortalContainer()",
      "Orthogonal semantic props (intent, variant, size, iconOnly, radiusRole, render) translated via foundation.ts CVA helpers",
      "Hugeicons wrappers, RTL DirectionProvider, shadcn copy-paste compatibility, and composed product blocks",
    ],
    whenToEdit:
      "Change Components when adding new interactive primitives, refining DOM/ARIA semantics, or composing product screens and blocks.",
  },
] as const

export type IntentKey = keyof typeof intents
export type EmphasisKey = keyof typeof emphasis
export type ControlSizeKey = keyof typeof controlSizes
export type OverlaySurfaceKey = NonNullable<VariantProps<typeof overlayVariants>["surface"]>

export interface IntentMeta {
  readonly id: IntentKey
  readonly className: (typeof intents)[IntentKey]
  readonly jsonPath: `intent.${IntentKey}`
  readonly label: string
  readonly meaning: string
  readonly solidPath: string
  readonly inkPath: string
  readonly solidToken: string
  readonly inkToken: string
  readonly sampleLabel: string
}

export const intentMeta: readonly IntentMeta[] = [
  {
    id: "neutral",
    className: "ui-neutral",
    jsonPath: "intent.neutral",
    label: "Neutral",
    meaning:
      "Explicitly requests neutral foreground/background ink regardless of the surrounding action theme.",
    solidPath: "{color.foreground}",
    inkPath: "{color.foreground}",
    solidToken: "--foreground",
    inkToken: "--foreground",
    sampleLabel: "Draft",
  },
  {
    id: "accent",
    className: "ui-accent",
    jsonPath: "intent.accent",
    label: "Accent",
    meaning: "Highlights a primary brand emphasis, featured item, or active focal point.",
    solidPath: "{color.primary}",
    inkPath: "{color.link}",
    solidToken: "--primary",
    inkToken: "--ui-link",
    sampleLabel: "Featured",
  },
  {
    id: "success",
    className: "ui-success",
    jsonPath: "intent.success",
    label: "Success",
    meaning: "Confirms completion, healthy status, or a positive validation outcome.",
    solidPath: "{color.successSolid}",
    inkPath: "{color.success}",
    solidToken: "--success-solid",
    inkToken: "--success",
    sampleLabel: "Published",
  },
  {
    id: "warning",
    className: "ui-warning",
    jsonPath: "intent.warning",
    label: "Warning",
    meaning: "Signals caution, pending review, or a non-blocking condition needing attention.",
    solidPath: "{color.warningSolid}",
    inkPath: "{color.warning}",
    solidToken: "--warning-solid",
    inkToken: "--warning",
    sampleLabel: "Needs review",
  },
  {
    id: "danger",
    className: "ui-danger",
    jsonPath: "intent.danger",
    label: "Danger",
    meaning: "Marks destructive actions, irreversible operations, or critical errors.",
    solidPath: "{color.dangerSolid}",
    inkPath: "{color.destructive}",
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
    surfaceFormula:
      "Fill: intent.solid (fallback color.action) · Ink: intent.onSolid (color.actionForeground)",
  },
  {
    id: "soft",
    className: "ui-soft",
    legacyAlias: "secondary (and destructive → soft + danger)",
    guidance:
      "Tinted low-glare fill suited for secondary controls, repeated status badges, and soft danger actions.",
    surfaceFormula:
      "Fill: intent.tint ({ alpha: [ink, 0.12] }, fallback color.secondary) · Hover: intent.highlight ({ alpha: [ink, 0.2] })",
  },
  {
    id: "outline",
    className: "ui-outline",
    guidance:
      "Crisp resting stroke without a resting fill. Supports border or inset outlineFrame modes per profile.",
    surfaceFormula:
      "Stroke: intent.border ({ alpha: [ink, 0.38] }, fallback color.input) · Hover: intent.tint (color.accent)",
  },
  {
    id: "ghost",
    className: "ui-ghost",
    guidance:
      "Minimal chrome until hovered or pressed. Best for dense icon rows, table actions, and dismiss buttons.",
    surfaceFormula:
      "Resting: transparent (color.ghostForeground) · Hover: intent.tint (color.accent) + button.ghostHoverInkFallback",
  },
  {
    id: "link",
    className: "ui-link",
    guidance:
      "Inline text treatment that underlines on hover. Use an anchor element for real navigation.",
    surfaceFormula: "Ink: intent.ink (fallback color.link) · Underline offset: 4px on hover",
  },
] as const

export interface SpacingStepMeta {
  readonly id: "detail" | "tight" | "inline" | "row" | "group" | "section" | "display"
  readonly jsonPath: `spacing.${string}`
  readonly token: `--ui-space-${string}`
  readonly neutralValue: string
  readonly spaciousValue: string
  readonly role: string
  readonly examples: string
}

export const spacingScaleMeta: readonly SpacingStepMeta[] = [
  {
    id: "detail",
    jsonPath: "spacing.detail",
    token: "--ui-space-detail",
    neutralValue: "4px",
    spaciousValue: "6px",
    role: "Tightly coupled text pairs",
    examples: "Card title to description, metric label to value, list menu outer padding",
  },
  {
    id: "tight",
    jsonPath: "spacing.tight",
    token: "--ui-space-tight",
    neutralValue: "6px",
    spaciousValue: "8px",
    role: "Micro adornment separation",
    examples: "Status icon to text, small attachments, inset list padding",
  },
  {
    id: "inline",
    jsonPath: "spacing.inline",
    token: "--ui-space-inline",
    neutralValue: "8px",
    spaciousValue: "10px",
    role: "Adjacent controls and labels",
    examples: "Label to field, action button rows, table cell padding, default list item gutter",
  },
  {
    id: "row",
    jsonPath: "spacing.row",
    token: "--ui-space-row",
    neutralValue: "10px",
    spaciousValue: "12px",
    role: "Row internals and popovers",
    examples: "Compact row icon to label, popover content padding, alert vertical inset",
  },
  {
    id: "group",
    jsonPath: "spacing.group",
    token: "--ui-space-group",
    neutralValue: "12px",
    spaciousValue: "16px",
    role: "Related content clusters",
    examples: "Small card inset (--card-spacing), checkbox/radio groups, bubble padding",
  },
  {
    id: "section",
    jsonPath: "spacing.section",
    token: "--ui-space-section",
    neutralValue: "16px",
    spaciousValue: "20px",
    role: "Primary container rhythm",
    examples: "Default card inset and gap, FieldGroup spacing, default dialog gutter",
  },
  {
    id: "display",
    jsonPath: "spacing.display",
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
  readonly jsonPath: `control.heights.${ControlSizeKey}`
  readonly token: `--ui-control${string}`
  readonly neutralHeight: string
  readonly iconPath: string
  readonly guidance: string
}

export const controlSizeMeta: readonly ControlSizeMeta[] = [
  {
    id: "xs",
    className: "ui-control-xs",
    jsonPath: "control.heights.xs",
    token: "--ui-control-xs",
    neutralHeight: "20px",
    iconPath: "control.icons.sm (12px)",
    guidance: "Inline micro-actions inside InputGroup addons, code headers, and dense chips.",
  },
  {
    id: "sm",
    className: "ui-control-sm",
    jsonPath: "control.heights.sm",
    token: "--ui-control-sm",
    neutralHeight: "24px",
    iconPath: "control.icons.default (14px)",
    guidance: "Compact toolbars, filter bars, table header controls, and panel utilities.",
  },
  {
    id: "default",
    className: "ui-control-default",
    jsonPath: "control.heights.default",
    token: "--ui-control",
    neutralHeight: "28px",
    iconPath: "control.icons.default (14px)",
    guidance: "Everyday forms, settings screens, pickers, and primary action rows.",
  },
  {
    id: "lg",
    className: "ui-control-lg",
    jsonPath: "control.heights.lg",
    token: "--ui-control-lg",
    neutralHeight: "32px",
    iconPath: "control.icons.lg (16px)",
    guidance: "Prominent hero forms, onboarding flows, and touch-friendly primary actions.",
  },
] as const

export interface RadiusFamilyMeta {
  readonly jsonPath: `radius.${string}`
  readonly token: `--ui-${string}-radius` | "--radius"
  readonly neutralValue: string
  readonly linearValue: string
  readonly category: "base" | "control" | "overlay"
  readonly appliesTo: string
}

export const radiusFamilyMeta: readonly RadiusFamilyMeta[] = [
  {
    jsonPath: "radius.base",
    token: "--radius",
    neutralValue: "8px",
    linearValue: "8px",
    category: "base",
    appliesTo:
      "Root radius anchor, Alerts, Tooltips, rounded-lg, and default {radius.control} link target",
  },
  {
    jsonPath: "radius.panel",
    token: "--ui-panel-radius",
    neutralValue: "12px",
    linearValue: "12px",
    category: "base",
    appliesTo: "Panels, rounded-xl, default card ring radius, and {radius.dialog} link target",
  },
  {
    jsonPath: "radius.action",
    token: "--ui-action-radius",
    neutralValue: "{radius.control} (8px)",
    linearValue: "9999px",
    category: "control",
    appliesTo: 'Command buttons (.ui-button) and explicit Button radiusRole="action"',
  },
  {
    jsonPath: "radius.picker",
    token: "--ui-picker-radius",
    neutralValue: "{radius.control} (8px)",
    linearValue: "{radius.control} (8px)",
    category: "control",
    appliesTo:
      'SelectTrigger, NativeSelect, standalone ComboboxTrigger, Button radiusRole="picker"',
  },
  {
    jsonPath: "radius.field",
    token: "--ui-field-radius",
    neutralValue: "{radius.picker} (8px)",
    linearValue: "{radius.picker} (8px)",
    category: "control",
    appliesTo: "Text Inputs, Textareas, search bars, InputGroups, and buttons inside a field group",
  },
  {
    jsonPath: "radius.popupTrigger",
    token: "--ui-popup-trigger-radius",
    neutralValue: "{radius.picker} (8px)",
    linearValue: "{radius.picker} (8px)",
    category: "control",
    appliesTo: 'DropdownMenuTrigger, PopoverTrigger, and buttons with aria-haspopup="menu"',
  },
  {
    jsonPath: "radius.toggle",
    token: "--ui-toggle-radius",
    neutralValue: "{radius.picker} (8px)",
    linearValue: "{radius.picker} (8px)",
    category: "control",
    appliesTo: "Toggle, ToggleGroup, and buttons carrying aria-pressed",
  },
  {
    jsonPath: "radius.tab",
    token: "--ui-tab-radius",
    neutralValue: "{radius.picker} (8px)",
    linearValue: "{radius.picker} (8px)",
    category: "control",
    appliesTo: "Default TabsTrigger items",
  },
  {
    jsonPath: "radius.navigation",
    token: "--ui-navigation-radius",
    neutralValue: "{radius.picker} (8px)",
    linearValue: "{radius.picker} (8px)",
    category: "control",
    appliesTo:
      "Top-level NavigationMenu links, ui-toolbar-item, Pagination, Calendar arrows, non-solid toolbar buttons",
  },
  {
    jsonPath: "radius.buttonGroup",
    token: "--ui-button-group-radius",
    neutralValue: "{radius.picker} (8px)",
    linearValue: "{radius.picker} (8px)",
    category: "control",
    appliesTo: "Outer corners of joined ButtonGroup buttons and ButtonGroupText labels",
  },
  {
    jsonPath: "radius.popup",
    token: "--ui-popup-radius",
    neutralValue: "{radius.base} (8px)",
    linearValue: "{radius.base} (8px)",
    category: "overlay",
    appliesTo:
      "Popovers, Select, and Combobox list popups (ActionMenu sets components.actionMenu.radius)",
  },
  {
    jsonPath: "radius.menu",
    token: "--ui-menu-radius",
    neutralValue: "6px",
    linearValue: "6px",
    category: "overlay",
    appliesTo:
      "Highlighted option plates inside list overlays (ActionMenu sets components.actionMenu.itemRadius)",
  },
  {
    jsonPath: "radius.dialog",
    token: "--ui-dialog-radius",
    neutralValue: "{radius.panel} (12px)",
    linearValue: "{radius.panel} (12px)",
    category: "overlay",
    appliesTo: "Dialog and AlertDialog containers",
  },
] as const

export interface OverlaySurfaceMeta {
  readonly id: OverlaySurfaceKey
  readonly classes: string
  readonly consumers: string
  readonly jsonPaths: string
  readonly notes: string
}

export const overlaySurfaceMeta: readonly OverlaySurfaceMeta[] = [
  {
    id: "menu",
    classes: "ui-menu ui-action-menu",
    consumers: "DropdownMenu, ContextMenu, Menubar",
    jsonPaths:
      "components.actionMenu.{surface, shadow, padding, radius, motion, submenu, label, divider, item}",
    notes:
      "Self-contained discriminated-union menu contract scoped strictly to .ui-action-menu so list pickers stay isolated.",
  },
  {
    id: "list",
    classes: "ui-menu",
    consumers: "SelectContent, ComboboxContent",
    jsonPaths:
      "color.menuSurface, shadow.menu, radius.popup, radius.menu, spacing.detail, control.heights.default",
    notes:
      "Uses base list geometry (28px row, 4px padding in Neutral/Linear) and stays unaffected by actionMenu overrides.",
  },
  {
    id: "popover",
    classes: "ui-popover",
    consumers: "PopoverContent, HoverCardContent",
    jsonPaths: "color.popover, shadow.popup, radius.popup, spacing.row",
    notes:
      "Floating panel for rich controls, pickers, or explanatory content; supports flush mode for embedded widgets.",
  },
  {
    id: "dialog",
    classes: "ui-dialog",
    consumers: "DialogContent, AlertDialogContent",
    jsonPaths: "color.popover, shadow.dialog, radius.dialog, color.backdrop, spacing.section",
    notes:
      "Centered modal surface paired with color.backdrop scrim and section-rhythm padding/gap.",
  },
] as const

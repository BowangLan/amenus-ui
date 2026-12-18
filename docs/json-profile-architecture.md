# JSON Profile Architecture & Vertical Slice Specification

**Status:** All nine profiles available in the opt-in JSON engine; visual review and cutover pending.

**Supersedes (target state):** Four-layer overwrite model (`neutral.json` + `profile.json` + `recipes.css` + `scripts/profile-recipes/*.mts`) documented in [design-systems.md](design-systems.md)

---

See the [migration status](json-profile-migration-status.md) for the build switch, browser checks and outstanding recipe review. See the [profile maintenance guide](token-audit/README.md) for implementation decisions, remaining gaps, and regression checks. The architecture below matches the current runtime schema and translator in `packages/ui/src/system/`.

## 1. Motivation & Core Principles

The legacy architecture splits a design system's visual decisions across four layers where Layer 2 ("profiles") sandwiches Layer 3 ("recipes"):

- `packages/ui/src/styles/neutral.json` supplies fallback tokens and scoped neutral component defaults.
- `packages/ui/src/styles/recipes.css` hardcodes default visual styles (card ring, field border, menu animation, incoming chat bubble).
- `scripts/profile-recipes/*.mts` acts as a second recipe engine that undoes and overwrites `recipes.css` through one-sided optional fields (`badge.outlineFrame?: "inset"`, `actionMenu.motion.preset?: "scaleFade"`).
- `profile.json` embeds raw CSS syntax (`--ui-*` keys, `light-dark()`, `color-mix()`, `var()`, `calc()`).

The runtime JSON architecture establishes a single guiding principle:

> **The profile supplies design decisions. Shared policies define their relationships. Recipes define their application. The translator converts the resolved design system into platform-specific output.**

### Three Categories of Design Rules

Every visual or layout rule belongs to one of three explicit owners:

| Category             | Example                                                                                                                                                          | Owner                                                          |
| -------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------- |
| Functional invariant | A caret cannot overlap the selected value; focus remains visible on invalid fields                                                                               | Component specification / recipes                              |
| Shared design policy | Secondary controls follow `control` or `action` radius; ActionMenu highlights are concentric unless opted out; soft status/danger surfaces use `--intent-border` | Design system (`policies.ts` + `translate.ts` / `recipes.css`) |
| Visual preference    | ActionMenu highlight corners are `8px`; primary buttons are pill-shaped; cards use raised strokes                                                                | Profile JSON (`packages/ui/src/system/profiles/*.json`)        |

Shared design policies are classified as either:

- **Mandatory policies** — enforced identically across every profile. Token, intent, alias, radius, and size-step derivations live in `packages/ui/src/system/policies.ts`; structural CSS rules (shared control heights, square icon-only controls, soft status/danger intent borders, and danger shadow suppression) are enforced in `translate.ts` and `recipes.css`.
- **Profile-selectable policies** — small, explicit union choices introduced only when legitimate visual languages require a different cross-token relationship (`radius.secondaryControls`, `components.actionMenu.corners`, `radius.compactControls`).

### Three-Part Runtime Architecture

1. **Profile (Complete, Self-Contained JSON)** — A single pure-JSON document declaring a design system's visual decisions and selectable policies. **Zero `extends`**, **zero neutral fallback**, **zero CSS custom-property/function syntax**, and **zero hidden override flags**. `neutral.json` and `linear.json` are equal peers implementing the exact same total schema.
2. **Policies, Validator & Translator (Zero-Dependency TS Engine)** — Validates the JSON, resolves intra-profile links and structured expressions across all 4 quadrants, applies centralized token/radius/intent policies (`policies.ts`), and emits tokens and visual rules in `@layer amenus` at runtime, during SSR, or at build time.
3. **Components (Base UI + Tailwind Layout & `@theme inline` + Existing Hooks)** — React 19 + Base UI primitives keeping Tailwind for layout utilities and `@theme inline` aliases, and keeping `.ui-*` semantic classes, `data-slot` hooks, and `foundation.ts` CVA helpers as the Component ↔ Translator contract.

### Architectural Invariants

- **Zero runtime validation dependencies:** `@amenus/ui/system` ships with zero external runtime dependencies, keeping it compatible with workspace installs and future registry distribution (`registry.json` currently distributes the compiled stylesheets; bundling `src/system/*` into the registry is tracked separately).
- **No cross-profile inheritance:** Changing `neutral.json` can never affect `linear.json`. Nesting `<DesignSystem profile={cursor}>` inside `<DesignSystem profile={linear} root>` never leaks tokens or rules from the ancestor.
- **Total discriminated unions:** Every structural visual mode and selectable policy branch is a required discriminated union (e.g., `field.frame.mode: "border" | "inset"`, `components.actionMenu.corners.mode: "concentric" | "independent"`). There are no optional override fields whose omission activates hidden CSS.
- **JSON-first brand customization:** Applications customize a profile by transforming the JSON object (`withTokens(linear, ...)`), while emitted semantic CSS custom properties (`--primary`, `--radius`, `--ui-space-section`, etc.) keep Tailwind `@theme inline` utilities (`bg-card`, `text-muted-foreground`, `gap-(--ui-space-section)`) working seamlessly.
- **Pure-CSS dark mode & retina switching:** `<DesignSystem>` memoizes `translateProfile(profile, { scope })` per provider by `(profile, scope)` reference (not on theme toggles) and emits CSS-native `light-dark()` + `@media (min-resolution: 2dppx)` rules.

---

## 2. Pure-JSON Value Model

All values in a Profile JSON are pure JSON data — **never** CSS variable names (`--*`), `var()`, `light-dark()`, or `color-mix()`.

### 2.1 Adaptive Values (Modes)

Values that vary across color scheme or display density co-locate their variants directly at the token:

```ts
export type DpiAdaptive<T> = {
  readonly "1x": T
  readonly "2x": T
}

export type SchemeAdaptive<T> = {
  readonly light: T | DpiAdaptive<T>
  readonly dark: T | DpiAdaptive<T>
}

export type Adaptive<T> = T | DpiAdaptive<T> | SchemeAdaptive<T>
```

The resolver evaluates every adaptive value across four deterministic quadrants:

| Quadrant      | CSS Output Target                                                                                                       |
| ------------- | ----------------------------------------------------------------------------------------------------------------------- |
| `(light, 1x)` | Base scope (`:root` or `[data-design-system="<id>"]`)                                                                   |
| `(dark, 1x)`  | `light-dark(L, D)` for colors when both are simple colors, or the nearest dark scope for non-color / complex values     |
| `(light, 2x)` | `@media (min-resolution: 2dppx)` base scope (emitted only when different from `(light, 1x)`)                            |
| `(dark, 2x)`  | `@media (min-resolution: 2dppx)` the nearest dark scope (emitted only when different from `(dark, 1x)` / `(light, 2x)`) |

> **Rule:** A plain scalar `"8px"` evaluates identically across all 4 quadrants. `{ "1x": "1px", "2x": "0.5px" }` varies by DPI in both schemes. `{ light: "#fff", dark: "#000" }` varies by scheme at both DPIs. Nesting `{ light: { "1x": ..., "2x": ... }, dark: { "1x": ..., "2x": ... } }` expresses full 4-quadrant control (e.g., Linear's hairline borders).

### 2.2 Intra-Profile Links (`Ref`)

Any token value may reference another path inside the **same** profile using curly-brace dot notation:

```ts
export type Ref = `{${string}}` // Matches /^\{[a-zA-Z][\w-]*(?:\.[a-zA-Z0-9_-]+)*\}$/
```

Examples:

- `"{color.primary}"`
- `"{radius.control}"`
- `"{defs.thinPixel}"`
- `"{defs.raisedBackground}"`

**Resolution rules:**

- Links resolve recursively per quadrant `(scheme, dpi)`.
- Dangling paths, cross-category targets (e.g. a color referencing a dimension), and reference cycles are hard validation errors.
- Links may target any compatible public schema path or any key inside `defs`.

### 2.3 Profile-Local `defs`

Profiles may include an optional top-level `defs` object holding arbitrary named primitives/composites (e.g., Linear's `thinPixel`, `raisedBackground`, `raisedBorder`, `menuBackground`, `shadowLow`, `shadowMedium`, `shadowHigh`).

- Keys inside `defs` are **only** reachable via `"{defs.<name>}"` intra-profile links; they are not emitted as public CSS variables.
- Every key declared in `defs` **must** be referenced at least once; unused `defs` fail strict validation.
- Everything outside `defs` is strictly checked against the fixed schema (unknown keys fail validation).

### 2.4 Structured Expressions (`Expr`)

A small, closed JSON expression AST handles derived colors and geometry without embedding CSS syntax:

```ts
export type ColorExpr =
  | { readonly mix: readonly [ColorValue, ColorValue, number] } // OKLab mix: weight in [0, 1] for first color
  | { readonly alpha: readonly [ColorValue, number] } // OKLab alpha: weight in [0, 1]

export type CalcOperand = string | number | Ref | CalcExpr

export type CalcExpr = {
  readonly calc: {
    readonly op: "+" | "-" | "*" | "/"
    readonly left: CalcOperand
    readonly right: CalcOperand
  }
}
```

**CSS emission:**

- `{ mix: [A, B, 0.88] }` → `color-mix(in oklab, <A> 88%, <B>)`
- `{ alpha: [A, 0.12] }` → `color-mix(in oklab, <A> 12%, transparent)`
- `{ calc: { op: "+", left: { calc: { op: "/", left: "{control.heights.default}", right: 2 } }, right: "8px" } }` → `calc((28px / 2) + 8px)` (with parentheses preserved around nested operations)
- Expressions are resolved per quadrant `(scheme, dpi)` so `{ mix: ["{color.primary}", "{color.primaryForeground}", 0.88] }` produces distinct light and dark colors cleanly.

### 2.5 Composite Value Types

```ts
export type ColorScalar = string | Ref | ColorExpr
export type ColorValue = Adaptive<ColorScalar>

export type DimensionScalar = string | Ref | CalcExpr // e.g. "8px", "0.875rem", "100%", "9999px", "0px", "max-content"
export type DimensionValue = Adaptive<DimensionScalar>

export type DurationScalar = string | Ref // e.g. "150ms", "0s", "220ms"
export type DurationValue = Adaptive<DurationScalar>

export type NumberScalar = number | string | Ref // e.g. 400, 450, "0.98", "2.25"
export type NumberValue = Adaptive<NumberScalar>

export type FontStack = readonly string[] | Ref

export type ShadowLayer = {
  readonly x: DimensionScalar
  readonly y: DimensionScalar
  readonly blur: DimensionScalar
  readonly spread?: DimensionScalar
  readonly color: ColorScalar
  readonly inset?: boolean
}

export type ShadowScalar = "none" | readonly ShadowLayer[] | Ref
export type ShadowValue = Adaptive<ShadowScalar>
```

---

## 3. Complete Profile JSON Schema (v1)

Every profile file (`neutral.json`, `linear.json`, …) implements the exact `Profile` type in `packages/ui/src/system/types.ts`. All fields are **required** unless explicitly marked optional (`$schema?`, `defs?`, `ShadowLayer.spread?`, `ShadowLayer.inset?`, `iconInset.xs?`, `iconInset.default?`).

```ts
export interface Profile {
  readonly $schema?: string
  readonly version: 1
  readonly id: string // /^[a-z][a-z0-9-]*$/
  readonly name: string // non-empty display name
  readonly fonts: readonly string[] // opt-in font IDs (e.g. ["inter"] or [])
  readonly defs?: Readonly<Record<string, unknown>>

  readonly color: {
    // Surfaces & foregrounds (Tailwind @theme inline contract).
    // cardForeground & popoverForeground follow foreground; action* follow primary*;
    // placeholder follows mutedForeground; status colors derive from intent.*;
    // selectionBg & disabled* derive from primary/muted/foreground/input.
    readonly background: ColorValue
    readonly foreground: ColorValue
    readonly card: ColorValue
    readonly popover: ColorValue
    readonly primary: ColorValue
    readonly primaryForeground: ColorValue
    readonly primaryHover: ColorValue
    readonly primaryActive: ColorValue
    readonly secondary: ColorValue
    readonly secondaryForeground: ColorValue
    readonly muted: ColorValue
    readonly mutedForeground: ColorValue
    readonly accent: ColorValue
    readonly accentForeground: ColorValue

    // Chrome & interaction
    readonly border: ColorValue
    readonly input: ColorValue
    readonly ring: ColorValue
    readonly controlHover: ColorValue
    readonly selected: ColorValue
    readonly icon: ColorValue
    readonly controlBorder: ColorValue
    readonly ghostForeground: ColorValue
    readonly link: ColorValue
    readonly field: ColorValue
    readonly backdrop: ColorValue
    readonly tooltip: ColorValue
    readonly tooltipForeground: ColorValue
    readonly contentBorder: ColorValue
    readonly rowHover: ColorValue
  }

  // neutral & accent intents derive from color.{foreground,background,primary*,link}.
  // hover, pressed, tint, highlight & border ramps derive deterministically in policies.ts.
  readonly intent: {
    readonly success: IntentDefinition
    readonly warning: IntentDefinition
    readonly danger: IntentDefinition
  }

  readonly typography: {
    readonly sans: FontStack
    readonly mono: FontStack
    readonly textXs: { readonly size: DimensionValue; readonly lineHeight: DimensionValue }
    readonly textSm: { readonly size: DimensionValue; readonly lineHeight: DimensionValue }
    readonly body: { readonly size: DimensionValue; readonly lineHeight: DimensionValue }
    readonly weights: {
      readonly normal: NumberValue
      readonly medium: NumberValue
      readonly semibold: NumberValue
    }
    readonly controlText: DimensionValue
  }

  readonly spacing: {
    readonly detail: DimensionValue
    readonly tight: DimensionValue
    readonly inline: DimensionValue
    readonly row: DimensionValue
    readonly group: DimensionValue
    readonly section: DimensionValue
    readonly display: DimensionValue
  }

  // Core corner anchors; derived radii and selectable corner relationships
  // are evaluated by policies.ts from the control and menu settings.
  readonly radius: {
    readonly sm: DimensionValue
    readonly control: DimensionValue
    readonly action: DimensionValue
    readonly secondaryControls: "control" | "action"
    // Small fields, pickers and toggles that follow control corners.
    readonly compactControls:
      | { readonly mode: "inherit" }
      | { readonly mode: "explicit"; readonly radius: DimensionValue }
    readonly panel: DimensionValue
    readonly popup: DimensionValue
  }

  // menu, dialog & tooltip shadows derive from popup.
  readonly shadow: {
    readonly control: ShadowValue
    readonly popup: ShadowValue
  }

  // overlayDuration & easeOverlay are system defaults in policies.ts.
  readonly motion: {
    readonly feedbackDuration: DurationValue
    readonly rowHoverDuration: DurationValue
    readonly easeFeedback: Adaptive<string>
  }

  readonly interaction: {
    readonly cursor: Adaptive<string>
    readonly focusWidth: DimensionValue
    readonly focusOffset: DimensionValue
    readonly contentBorderWidth: DimensionValue
  }

  readonly control: {
    readonly heights: {
      readonly xs: DimensionValue
      readonly sm: DimensionValue
      readonly default: DimensionValue
      readonly lg: DimensionValue
    }
    readonly gutter: DimensionValue
    readonly gap: DimensionValue
    readonly icons: {
      readonly sm: DimensionValue
      readonly default: DimensionValue
      readonly lg: DimensionValue
    }
  }

  readonly components: {
    // Also includes explicit toolbarHeight, avatar and sidebar presentation contracts.
    readonly button: ButtonConfig
    readonly field: FieldConfig
    readonly picker: PickerConfig
    readonly card: CardConfig
    readonly actionMenu: ActionMenuConfig
    readonly overlay: {
      readonly popupRing: DimensionValue
      readonly dialogWidth: DimensionValue
    }
    readonly choice: {
      readonly border: ColorValue
      readonly hover: ColorValue
      readonly size: DimensionValue
      readonly radioIndicator: DimensionValue
      readonly checkRadius: DimensionValue
    }
    readonly table: {
      readonly rowHeight: DimensionValue
      readonly sectionHeight: DimensionValue
    }
  }
}

export interface IntentDefinition {
  readonly solid: ColorValue
  readonly ink: ColorValue
  readonly onSolid: ColorValue
}
```

### 3.1 Component Visual Contracts (Vertical Slice)

Every structural choice uses a total discriminated union — zero optional override flags:

```ts
export interface ButtonConfig {
  /** Frame width for default-size buttons and matching badges. Other sizes use the shared 1px edge. */
  readonly borderWidth: DimensionValue
  readonly outlineFrame:
    | { readonly mode: "border" }
    | {
        readonly mode: "inset"
        readonly strokeWidth: DimensionValue
        readonly strokeFallback: ColorValue
      }
  readonly iconInset:
    | { readonly mode: "uniform" }
    | {
        readonly mode: "asymmetric"
        readonly xs?: DimensionValue
        readonly sm: DimensionValue
        readonly default?: DimensionValue
        readonly lg: DimensionValue
      }
}

export interface FieldConfig {
  readonly gutter: DimensionValue
  readonly focusRingWidth: DimensionValue
  readonly frame:
    | {
        readonly mode: "border"
        readonly borderWidth: DimensionValue
        readonly hoverBorderColor: ColorValue
        readonly focusBorderColor: ColorValue
      }
    | {
        readonly mode: "inset"
        readonly strokeWidth: DimensionValue
        readonly hoverColor: ColorValue
        readonly focusColor: ColorValue
      }
}

export interface PickerConfig {
  readonly gap: DimensionValue
  readonly largeLayout:
    | { readonly mode: "standard" }
    | { readonly mode: "inset"; readonly margin: DimensionValue }
  readonly frame:
    | {
        readonly mode: "border"
        readonly background: ColorValue
        readonly hoverBackground: ColorValue
        readonly borderWidth: DimensionValue
      }
    | {
        readonly mode: "painted"
        readonly background: ColorValue
        readonly foreground: ColorValue
        readonly strokeColor: ColorValue
        readonly strokeWidth: DimensionValue
        readonly shadow: ShadowValue
        readonly hoverBackground: ColorValue
        readonly hoverStrokeColor: ColorValue
        readonly hoverDuration: DurationValue
      }
  readonly caret:
    | { readonly layout: "inline"; readonly color: ColorValue }
    | { readonly layout: "reserved"; readonly width: DimensionValue; readonly color: ColorValue }
}

export interface CardConfig {
  readonly frame:
    | {
        readonly mode: "ring"
        readonly ringWidth: DimensionValue
        readonly shadow: ShadowValue
      }
    | {
        readonly mode: "raised"
        readonly background: ColorValue
        readonly foreground: ColorValue
        readonly strokeWidth: DimensionValue
        readonly strokeColor: ColorValue
        readonly shadow: ShadowValue
      }
}

export interface ActionMenuConfig {
  readonly corners:
    | { readonly mode: "concentric" }
    | { readonly mode: "independent"; readonly radius: DimensionValue }
  readonly filter: Adaptive<string>
  readonly gutter: DimensionValue
  readonly highlightInset: DimensionValue
  readonly rowHeight: DimensionValue
  readonly iconSize: DimensionValue
  readonly itemGutter: DimensionValue
  readonly itemPaddingBlock: DimensionValue
  readonly width: DimensionValue
  readonly maxWidth: DimensionValue
  readonly surface:
    | { readonly mode: "popover" }
    | {
        readonly mode: "custom"
        readonly background: ColorValue
        readonly shadow: ShadowValue
        readonly strokeWidth: DimensionValue
        readonly strokeColor: ColorValue
        readonly radius: DimensionValue
        readonly foreground: ColorValue
        readonly focusForeground: ColorValue
        readonly mutedForeground: ColorValue
        readonly highlight: ColorValue
        readonly openParentHighlight: ColorValue
        readonly iconColor: ColorValue
        readonly focusIconColor: ColorValue
        readonly arrowColor: ColorValue
      }
  readonly motion:
    | { readonly mode: "animate" }
    | {
        readonly mode: "scaleFade"
        readonly scaleDuration: DurationValue
        readonly scaleEasing: Adaptive<string>
        readonly fadeDuration: DurationValue
        readonly fadeEasing: Adaptive<string>
        readonly endpointScale: NumberValue
        readonly exitDuration: DurationValue
      }
  readonly submenu: {
    readonly alignment: "default" | "firstRow"
    readonly shadow: ShadowValue
    readonly overlap: DimensionValue
  }
  readonly label: {
    readonly layout: "standard" | "flushFirst"
    readonly height: DimensionValue
    readonly paddingBlock: DimensionValue
  }
  readonly divider:
    | {
        readonly layout: "line"
        readonly color: ColorValue
        readonly margin: Adaptive<string>
      }
    | {
        readonly layout: "centered"
        readonly height: DimensionValue
        readonly inset: DimensionValue
        readonly strokeColor: ColorValue
      }
}
```

### 3.2 Shared Design Policies

Token derivations live in `packages/ui/src/system/policies.ts`; structural CSS policies live in `translate.ts` (and `recipes.css` for the compiled path).

#### Mandatory policies and enforcement sites

| Policy                        | Enforcement site                                            | Rule                                                                                                                                                                                                                                                                                                                                                                       |
| ----------------------------- | ----------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Control height & size scaling | `policies.ts` (`controlSizeMetrics`) + `translate.ts`       | Controls of equivalent size (`xs`, `sm`, `default`, `lg`) share height (`--ui-control-*`); size-step gutters, gaps, and text sizes derive from base control tokens.                                                                                                                                                                                                        |
| Icon-only aspect ratio        | `translate.ts` + `recipes.css`                              | Icon-only controls are square (`width: var(--control-height); padding-inline: 0`).                                                                                                                                                                                                                                                                                         |
| Intent color derivation       | `policies.ts` (`deriveIntents`, `destructiveMenuHighlight`) | `neutral` and `accent` derive from palette roles; `success`, `warning`, and `danger` derive `hover` (92%) and `pressed` (84%) toward `#000`/`#fff` based on `onSolid` luminance (unsupported formats fall back to `#000`), plus scheme-adaptive `tint` (10%/15%), `highlight` (16%/22%), and `border` (35%/40%). Destructive menu highlights use 10% light / 20% dark ink. |
| Soft intent borders           | `translate.ts` + `recipes.css`                              | Soft neutral/default controls use `--ui-control-border`; soft status and danger controls (`.ui-success`, `.ui-warning`, `.ui-danger`) use `--intent-border`; soft danger buttons omit resting shadow (`box-shadow: none`) while retaining `padding-box` clip and `--intent-border`.                                                                                        |
| Surface & action aliases      | `policies.ts` (`resolveSurfaceAliases`)                     | `--card-foreground` and `--popover-foreground` follow `color.foreground`; `--ui-action*` follow `color.primary*`; `--ui-radio-selected`/`--ui-radio-mark` follow `primary`/`primaryForeground`; `--ui-placeholder` follows `color.mutedForeground`; `--ui-overlay-border` follows `color.input`; disabled, selection, and invalid-ring tints derive via OKLab alpha.       |
| Core radius hierarchy         | `policies.ts` (`resolveRadii`)                              | `--ui-dialog-radius` follows `radius.panel`; `--ui-radius-md` derives from `max(0px, calc(radius.control - 2px))`; default `--ui-picker-radius` and `--ui-field-radius` follow `radius.control`; base list menus (`Select`, `Combobox`) derive `--ui-menu-radius` concentrically from `max(2px, calc(radius.popup - spacing.detail))`.                                     |
| Overlay elevation             | `translate.ts`                                              | `--ui-menu-shadow`, `--ui-dialog-shadow`, and `--ui-tooltip-shadow` follow `shadow.popup` (ActionMenu may specify a custom surface shadow).                                                                                                                                                                                                                                |
| System defaults               | `policies.ts` (`systemDefaults`)                            | Fixed cross-system defaults: `overlayDuration: "100ms"`, `easeOverlay: "cubic-bezier(0.22, 1, 0.36, 1)"`, `readingWidth: "68ch"`, `iconStroke: "1.5"`, `defaultMenuWidth: "175px"`.                                                                                                                                                                                        |

#### Profile-selectable policies

Introduce a selectable policy only when a supported design needs a different relationship. In concentric mode, subtract the larger of the menu gutter and highlight inset from the outer radius, with a 2px minimum. The custom menu surface supplies the outer radius when present. Use lengths for these inputs and for `spacing.detail`.

Default-size buttons and bordered fields use their configured border widths. Smaller and larger sizes retain the shared 1px edge. Badges follow the default button width. Painted pickers use their own stroke width.

| Policy                          | Modes                                                       | Neutral                               | Linear                                                                                                                                                   |
| ------------------------------- | ----------------------------------------------------------- | ------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `radius.secondaryControls`      | `"control" \| "action"`                                     | `"control"` (`8px`)                   | `"control"` (`8px`, while `action` is `9999px`)                                                                                                          |
| `components.actionMenu.corners` | `{ mode: "concentric" } \| { mode: "independent", radius }` | `{ mode: "concentric" }` (`4px`)      | `{ mode: "independent", radius: "8px" }` (`12px` outer, `6px` inset, `8px` highlight)                                                                    |
| `radius.compactControls`        | `{ mode: "inherit" } \| { mode: "explicit", radius }`       | `{ mode: "inherit" }` (`8px` at `sm`) | `{ mode: "explicit", radius: "6px" }` (`6px` at `sm` for pickers & fields, and `.ui-toggle.ui-control-sm` when `radius.secondaryControls === "control"`) |

---

## 4. Translator & CSS Emission Specification

### 4.1 Pure Translation Function

```ts
export interface TranslateOptions {
  /**
   * "root" emits rules on `:root` with component overrides in `@layer amenus`.
   * Any non-empty string `scopeId` emits rules scoped to `[data-design-system="<scopeId>"]`.
   */
  readonly scope?: "root" | string
  /**
   * When true (default), validate the profile before emitting CSS and throw on errors.
   */
  readonly validate?: boolean
}

export function translateProfile(profile: Profile, options?: TranslateOptions): string
```

### 4.2 Emitted CSS Layer Structure

`translateProfile` resolves all 4 quadrants via `resolveProfile`, evaluates shared policies via `policies.ts`, and emits `@layer amenus` containing two sections:

1. **Semantic Token Bridge (`:root` or `[data-design-system="<scopeId>"]`):**
   - Sets `color-scheme: light` (root) / `.dark { color-scheme: dark }` / `.light { color-scheme: light }` / `.system { color-scheme: light dark }`.
   - Emits all public CSS custom properties consumed by Tailwind `@theme inline` and component layout utilities:
     - Palette/surface vars: `--background`, `--foreground`, `--card`, `--card-foreground`, `--popover`, `--popover-foreground`, `--primary`, `--primary-foreground`, `--primary-hover`, `--primary-active`, `--secondary`, `--secondary-foreground`, `--muted`, `--muted-foreground`, `--accent`, `--accent-foreground`, `--destructive`, `--danger-solid`, `--success`, `--success-solid`, `--warning`, `--warning-solid`, `--{success,warning,danger}-{foreground,hover,pressed,tint,highlight,border}`, `--border`, `--input`, `--ring`, `--control-hover`, `--selected`, `--icon`
     - UI semantic vars: `--radius`, `--ui-radius-sm`, `--ui-radius-md`, `--ui-panel-radius`, `--ui-sans`, `--ui-mono`, `--ui-text-xs`, `--ui-text-xs-leading`, `--ui-text`, `--ui-leading`, `--ui-body-text`, `--ui-body-leading`, `--ui-weight`, `--ui-medium`, `--ui-semibold`, `--ui-space-detail`..`--ui-space-display`, `--ui-control-xs`, `--ui-control-sm`, `--ui-control`, `--ui-control-lg`, `--ui-control-text`, `--ui-control-gutter`, `--ui-control-gap`, `--ui-control-radius`, `--ui-control-border`, `--ui-icon-sm`, `--ui-icon`, `--ui-icon-lg`, `--ui-icon-stroke`, `--ui-action`, `--ui-action-hover`, `--ui-action-active`, `--ui-action-fg`, `--ui-ghost-fg`, `--ui-link`, `--ui-action-radius`, `--ui-picker-radius`, `--ui-field-radius`, `--ui-popup-trigger-radius`, `--ui-toggle-radius`, `--ui-tab-radius`, `--ui-navigation-radius`, `--ui-button-group-radius`, `--ui-popup-radius`, `--ui-menu-radius`, `--ui-dialog-radius`, `--ui-field`, `--ui-field-hover`, `--ui-field-focus`, `--ui-field-gutter`, `--ui-field-gap`, `--ui-field-text`, `--ui-field-icon`, `--ui-field-ring`, `--ui-placeholder`, `--ui-picker-gutter`, `--ui-picker-gap`, `--ui-picker-text`, `--ui-picker-caret-width`, `--ui-feedback-duration`, `--ui-overlay-duration`, `--ui-row-hover-duration`, `--ui-ease-feedback`, `--ui-ease-overlay`, `--ui-focus-width`, `--ui-focus-offset`, `--ui-cursor`, `--ui-backdrop`, `--ui-menu-surface`, `--ui-menu-shadow`, `--ui-menu-filter`, `--ui-menu-width`, `--ui-menu-row`, `--ui-menu-icon`, `--ui-menu-indicator`, `--ui-menu-item-gutter`, `--ui-menu-item-gap`, `--ui-menu-padding`, `--ui-menu-divider-margin`, `--ui-popup-ring`, `--ui-overlay-border`, `--ui-dialog-width`, `--ui-choice-border`, `--ui-choice-hover`, `--ui-radio-selected`, `--ui-radio-mark`, `--ui-radio`, `--ui-radio-indicator`, `--ui-check`, `--ui-check-radius`, `--ui-row-height`, `--ui-section-height`, `--ui-tooltip`, `--ui-tooltip-fg`, `--ui-tooltip-shadow`, `--ui-content-border`, `--ui-content-border-width`, `--ui-row-hover`, `--ui-reading-width`, `--ui-selection-bg`, `--ui-disabled-bg`, `--ui-disabled-fg`, `--ui-disabled-border`, `--ui-invalid-ring`, `--control-shadow`, `--popup-shadow`, `--ui-dialog-shadow`.
   - Complex dark values follow the closest explicit scheme. A new provider ends the parent scope. Use `.system` to follow the OS when no closer light or dark boundary applies.
   - Retina tokens (`2dppx`): wrapped in `@media (min-resolution: 2dppx) { ... }` for both light and dark quadrants when values differ from `1x`.

2. **Scoped Component Visual Rules (`@scope (<selector>) to ([data-design-system])`):**
   - Layers scoped rules over the shared `core.css` recipes. The runtime still uses those recipes for layout, toggle shapes and badge surfaces.
     - **Intent isolation & derived intent ramps:** Resets `--intent`, `--intent-ink`, `--on-intent`, `--intent-hover`, `--intent-pressed`, `--intent-tint`, `--intent-highlight`, `--intent-border` on `:where(.ui-button, .ui-badge, .ui-alert, .ui-toggle, .ui-tab, .ui-picker)` and binds `.ui-neutral`, `.ui-accent`, `.ui-success`, `.ui-warning`, `.ui-danger` from `deriveIntents()`.
     - **Control geometry, size scaling & purpose-split radii:** `.ui-button`, `.ui-field`, `.ui-control-{xs,sm,default,lg}`, `.ui-control-icon`, `.ui-radius-{action,picker}`, `.ui-toolbar`, plus compact `sm` picker/field radii when `radius.compactControls.mode === "explicit"` (and `.ui-toggle.ui-control-sm` when `radius.secondaryControls === "control"`).
     - **Button:** Emphasis surfaces (`.ui-solid`, `.ui-soft` with `--intent-border` on status/danger and `box-shadow: none` on soft danger, `.ui-outline`, `.ui-ghost`, `.ui-link`), `button.outlineFrame` (`border` vs `inset`), `button.iconInset` (`uniform` vs `asymmetric`), and derived size metrics (`xs`/`sm`/`default`/`lg`).
     - **Field (`Input`):** `.ui-entry`, `.ui-field-group`, `field.frame` (`border` vs `inset`), invalid/focus/hover states, touch zoom guard, and placeholder color.
     - **Picker (`Select` / `NativeSelect`):** `.ui-picker`, `picker.frame` (`border` vs `painted` including `::after` overlay frame & transitions), `picker.caret` (`inline` vs `reserved`), and `picker.largeLayout` (`standard` vs `inset`).
     - **Card:** `.ui-card`, `card.frame` (`ring` vs `raised` — explicitly setting `box-shadow`, `outline`, `outline-offset`, `border-radius`, `background-color`, `color` so neither mode leaks legacy styling).
     - **ActionMenu (`DropdownMenu`):** `.ui-action-menu`, `.ui-menu`, `.ui-menu-item`, `.ui-menu-label`, `.ui-menu-divider`, `.ui-menu-shortcut`, `.ui-submenu`, covering `surface` (`popover` vs `custom`), `motion` (`animate` vs `scaleFade`), `submenu.alignment` (`default` vs `firstRow`), `label.layout` (`standard` vs `flushFirst`), `divider.layout` (`line` vs `centered`), disabled vs. destructive item precedence, and highlight radius governed by `components.actionMenu.corners`.
   - Each provider owns its `@scope` up to the next provider. The `amenus` layer follows shared components and precedes states and utilities in either stylesheet insertion order.

---

## 5. Runtime API, Scoping & Customization

### 5.1 `<DesignSystem>` Provider

```tsx
export interface DesignSystemProps {
  readonly profile: Profile
  /**
   * When true, targets `:root` directly (portals inherit automatically).
   * When false/omitted, renders a scoped wrapper `<div data-design-system={scopeId}>`
   * and provides a portal container context so portaled overlays inherit the profile.
   */
  readonly root?: boolean
  /**
   * Optional explicit scope identifier (`"root"` is reserved; defaults to `${profile.id}-${useId()}`).
   */
  readonly scopeId?: string
  readonly className?: string
  readonly children: React.ReactNode
}

export function DesignSystem(props: DesignSystemProps): React.ReactElement
export function useDesignSystem(): { profile: Profile; scopeId: string | "root" } | null
export function useDesignSystemPortalContainer(): HTMLElement | null | undefined
```

- Each provider renders a local style before its children. React updates the sheet in place on profile changes, so switching back to a previous profile cannot leave a newer sheet active.
- Memoizes `translateProfile(profile, { scope })` by profile reference and scope. Keep the profile reference stable between renders.
- Scoped providers mirror their ID, nearest scheme, and text direction onto a body-level portal host. This keeps viewport overlays clear of clipping and transformed ancestors. Custom layout classes stay on the provider.
- The hook returns `undefined` for ordinary document portals, `null` while the scoped host mounts, and the host element when ready. Shared portals wait for the host and honor explicit containers, including `null`.

### 5.2 JSON-First Brand Customization Helper

Use `withTokens()` before translation to recompute all references and policy derivations. References resolve to concrete values. A CSS override changes only direct CSS consumers and leaves the resolved JSON graph intact.

```ts
export type DeepPartial<T> = {
  [K in keyof T]?: T[K] extends readonly unknown[]
    ? T[K]
    : T[K] extends object
      ? DeepPartial<T[K]>
      : T[K]
}

export function withTokens(profile: Profile, overrides: DeepPartial<Profile>): Profile
```

- Performs an immutable deep merge on the JSON object: objects with the same union tag merge recursively; arrays, adaptive objects (`{ light, dark }` / `{ "1x", "2x" }`), expressions (`{ mix | alpha | calc }`), and discriminated union branches whose `mode` (or `caret`/`divider` `layout`) changes are replaced atomically; unchanged subtrees retain shared references. Returns a validated `Profile` ready for `<DesignSystem profile={custom}>`.

### 5.3 Updating an earlier version 1 draft

The v1 schema was simplified to remove redundant derived tokens and formalize shared design policies. Existing custom JSON profiles should migrate from [neutral](../packages/ui/src/system/profiles/neutral.json) or [Linear](../packages/ui/src/system/profiles/linear.json) and apply customizations with `withTokens()`:

- Remove derived token fields now computed by `policies.ts`: `color.{cardForeground,popoverForeground,destructive,dangerSolid,success,successSolid,warning,warningSolid,action*,fieldHover,fieldFocus,placeholder,menuSurface,selectionBg,disabled*}`, `intent.{neutral,accent}` and the derived 5-step intent ramp fields, `typography.readingWidth`, `radius.{base,md,picker,field,popupTrigger,toggle,tab,navigation,buttonGroup,menu,dialog}`, `shadow.{menu,dialog,tooltip}`, `motion.{overlayDuration,easeOverlay}`, and `control.iconStroke`.
- Keep `radius.secondaryControls` and add two required choices for compact controls and action menus. Use these settings for the neutral geometry.
  - Set `components.actionMenu.corners` to `{ "mode": "concentric" }`.
  - Set `radius.compactControls` to `{ "mode": "inherit" }`.
- Remove eliminated per-component override fields (`components.button.{softDanger,sizes,...}`, `components.field.sizes`, `components.picker.{compactRadius,compactFieldRadius,...}`, `components.actionMenu.{itemRadius,item,...}`) and migrate `components.actionMenu.surface` to `{ mode: "popover" }` or `{ mode: "custom", ... }`.
- Run `assertValidProfile()` on the result and verify rendered output in both schemes and densities. Compiled profile packages in `src/styles/profiles` use a separate contract.

---

## 6. Schema Validation & JSON Schema Generation

Implemented with **zero external runtime dependencies** in `packages/ui/src/system/schema.ts`:

```ts
export interface ValidationError {
  readonly path: string
  readonly message: string
}

export type ValidationResult =
  | { readonly ok: true; readonly errors: readonly [] }
  | { readonly ok: false; readonly errors: readonly ValidationError[] }

export function validateProfile(input: unknown): ValidationResult
export function assertValidProfile(input: unknown): asserts input is Profile
export function generateJsonSchema(): Record<string, unknown>
```

**Checks performed by `validateProfile`:**

1. Exact top-level and nested schema conformance (rejects missing required fields and unknown keys outside `defs`).
2. Strict discriminated union matching (`mode` / `layout` / `alignment` tags) with exact branch-specific required fields across components and `radius`.
3. Adaptive value shape validation (scalar, `{ "1x", "2x" }`, `{ light, dark }`, or nested scheme+DPI; rejects partial `{ light }` without `dark` or `{ "1x" }` without `"2x"`).
4. Intra-profile link resolution and category checking: every `"{path}"` resolves to a compatible category without cycles.
5. Expression validation: `mix`/`alpha` weights in `[0, 1]`, valid `calc` operators (`+`, `-`, `*`, `/`), valid operands.
6. Unused `defs` check: every key in `defs` must be referenced by at least one `{defs.*}` link.
7. Safety check: rejects raw CSS injection characters (`{`, `}`, `;`, `/*`, `!important`) and forbids legacy CSS syntax (`var(`, `light-dark(`, `color-mix(`, `calc(`, `url(`) inside string leaves.

`scripts/generate-json-profile-schema.mjs` writes `packages/ui/src/system/profile.schema.json` (Draft 2020-12), enabling `$schema: "../profile.schema.json"` autocomplete and diagnostics in editors.

---

## 7. File Layout & Vertical Slice Deliverables

```text
packages/ui/src/system/
├── types.ts                  # Pure TypeScript types for Profile, Adaptive, Ref, Expr, components
├── schema.ts                 # Zero-dependency validator + generateJsonSchema()
├── resolve.ts                # 4-quadrant link & expression resolver (JS inspection + CSS serialization)
├── policies.ts               # Centralized mandatory & selectable shared design policies
├── translate.ts              # Pure translateProfile(profile, options) -> CSS + withTokens()
├── design-system.tsx         # <DesignSystem>, React 19 <style>, portal container context
├── index.ts                  # Public exports
├── profile.schema.json       # Generated Draft 2020-12 JSON Schema
├── profiles/
│   ├── neutral.json          # Complete, zero-extends Neutral profile
│   └── linear.json           # Complete, zero-extends Linear profile
└── __tests__/
    ├── parity.test.mjs       # Chromium computed-style parity tests (compiled vs runtime)
    ├── portal.test.mjs       # Chromium integration tests for scoped overlays and provider updates
    └── system.test.mjs       # Node test suite (schema, resolver, policies, translator)

scripts/
└── generate-json-profile-schema.mjs

apps/studio/src/components/showcase/
└── json-parity-page.tsx      # Side-by-side /json-parity visual comparison route (Legacy vs JSON Runtime)
```

### Package Exports (`packages/ui/package.json`)

- `"./system"`: `"./src/system/index.ts"`
- `"./system/profiles/*.json"`: `"./src/system/profiles/*.json"`

### Vertical Slice Verification Criteria

1. **Schema, Policy & Parity Tests:** `validateProfile` passes on both `neutral.json` and `linear.json`, rejects missing fields, unknown keys, wrong union/policy branches, cycles, unused `defs`, and raw CSS strings; `resolveProfile` resolves all 4 quadrants accurately; `policies.ts` derives intents, aliases, and radii consistently; `translateProfile` emits valid PostCSS-parseable CSS matching compiled paths on soft intent borders, nested menu corners, and compact picker/field radii.
2. **Typecheck, Lint & Profile Validation:** `pnpm typecheck`, `pnpm lint`, `pnpm format:check`, `pnpm check:architecture`, and `pnpm check:profiles` all pass with zero regressions.
3. **Side-by-Side Parity (`/json-parity`):** Renders **Button** (all variants, intents, sizes `xs`–`lg`, `iconOnly`, `radiusRole`), **Input & Select** (all 4 sizes aligned, hover/focus/invalid states, placeholder, painted vs. bordered picker + caret), **Card** (default, small, flush, raised vs. ring), and **DropdownMenu** (labels, icons, shortcuts, checkboxes, radio items, destructive item, divider, nested submenu) side-by-side — Legacy CSS on the left, Runtime JSON `<DesignSystem>` on the right — with live switches for **Neutral / Linear**, **Light / Dark**, **Custom JSON brand tweak (`withTokens`)**, and **Live JSON inspector**.

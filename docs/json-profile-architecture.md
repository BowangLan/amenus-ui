# JSON Profile Architecture & Vertical Slice Specification

**Status:** Draft (Vertical Slice Validation)  
**Supersedes (target state):** Four-layer overwrite model (`neutral.json` + `profile.json` + `recipes.css` + `scripts/profile-recipes/*.mts`) documented in [design-systems.md](design-systems.md)

---

See the [profile maintenance guide](token-audit/README.md) for implementation decisions, remaining gaps and regression checks. The architecture below describes the target and its current runtime subset.

## 1. Motivation & Core Principles

The legacy architecture splits a design system's visual decisions across four layers where Layer 2 ("profiles") sandwiches Layer 3 ("recipes"):

- `packages/ui/src/styles/neutral.json` supplies fallback tokens and scoped neutral component defaults.
- `packages/ui/src/styles/recipes.css` hardcodes default visual styles (card ring, field border, menu animation, incoming chat bubble).
- `scripts/profile-recipes/*.mts` acts as a second recipe engine that undoes and overwrites `recipes.css` through one-sided optional fields (`badge.outlineFrame?: "inset"`, `actionMenu.motion.preset?: "scaleFade"`).
- `profile.json` embeds raw CSS syntax (`--ui-*` keys, `light-dark()`, `color-mix()`, `var()`, `calc()`).

This specification defines a clean **3-part architecture**:

1. **Profile (Complete, Self-Contained JSON)** — A single pure-JSON document describing an entire design system. **Zero `extends`**, **zero neutral fallback**, **zero CSS syntax**, and **zero hidden defaults**. `neutral.json` and `linear.json` are equal peers implementing the exact same total schema.
2. **Translator (Zero-Dependency TS Schema + Pure `JSON → CSS` Engine)** — The single translation layer between Profile JSON and rendered CSS. Validates the JSON, resolves intra-profile links and structured expressions, and emits tokens and visual rules in `@layer amenus` at runtime or optionally at build time. Owns _zero_ aesthetic defaults — only mechanical/a11y invariants.
3. **Components (Base UI + Tailwind Layout & `@theme inline` + Existing Hooks)** — React 19 + Base UI primitives keeping Tailwind for layout utilities and `@theme inline` aliases, and keeping `.ui-*` semantic classes, `data-slot` hooks, and `foundation.ts` CVA helpers as the Component ↔ Translator contract.

### Architectural Invariants

- **Dual distribution day one:** Both `@amenus/ui` (npm/workspace package) and `registry.json` (shadcn copy-paste) work identically with zero external runtime validation dependencies.
- **No cross-profile inheritance:** Changing `neutral.json` can never affect `linear.json`. Nesting `<DesignSystem profile={cursor}>` inside `<DesignSystem profile={linear} root>` never leaks tokens or rules from the ancestor.
- **Total discriminated unions:** Every structural visual mode is a required discriminated union (e.g. `field.frame.mode: "border" | "inset"`). There are no optional override fields whose omission activates hidden CSS.
- **JSON-first brand customization:** Applications customize a profile by transforming the JSON object (e.g. `withTokens(linear, ...)`), while emitted semantic CSS custom properties (`--primary`, `--radius`, `--ui-space-section`, etc.) keep Tailwind `@theme inline` utilities (`bg-card`, `text-muted-foreground`, `gap-(--ui-space-section)`) working seamlessly.
- **Pure-CSS dark mode & retina switching:** `translateProfile(profile)` runs once per profile JSON (not per render, not on theme toggle) and emits CSS-native light/dark + `@media (min-resolution: 2dppx)` rules.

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
- Dangling paths and reference cycles are hard validation errors.
- Links may target any public schema path or any key inside `defs`.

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

export type FontSpec = {
  readonly weight: NumberScalar
  readonly size: DimensionScalar
  readonly lineHeight: string | number | Ref
  readonly family: FontStack
}
```

---

## 3. Complete Profile JSON Schema (Vertical Slice v1)

Every profile file (`neutral.json`, `linear.json`, …) implements the exact `Profile` type below. All fields are **required** unless explicitly marked optional (`$schema?`, `defs?`, `ShadowLayer.spread?`, `ShadowLayer.inset?`).

```ts
export interface Profile {
  readonly $schema?: string
  readonly version: 1
  readonly id: string // /^[a-z][a-z0-9-]*$/
  readonly name: string // non-empty display name
  readonly fonts: readonly string[] // opt-in font IDs (e.g. ["inter"] or [])
  readonly defs?: Readonly<Record<string, unknown>>

  readonly color: {
    // Surfaces & foregrounds (Tailwind @theme inline contract)
    readonly background: ColorValue
    readonly foreground: ColorValue
    readonly card: ColorValue
    readonly cardForeground: ColorValue
    readonly popover: ColorValue
    readonly popoverForeground: ColorValue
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

    // Semantic status colors
    readonly destructive: ColorValue
    readonly dangerSolid: ColorValue
    readonly success: ColorValue
    readonly successSolid: ColorValue
    readonly warning: ColorValue
    readonly warningSolid: ColorValue

    // Chrome & interaction
    readonly border: ColorValue
    readonly input: ColorValue
    readonly ring: ColorValue
    readonly controlHover: ColorValue
    readonly selected: ColorValue
    readonly icon: ColorValue
    readonly controlBorder: ColorValue
    readonly action: ColorValue
    readonly actionHover: ColorValue
    readonly actionActive: ColorValue
    readonly actionForeground: ColorValue
    readonly ghostForeground: ColorValue
    readonly link: ColorValue
    readonly field: ColorValue
    readonly fieldHover: ColorValue
    readonly fieldFocus: ColorValue
    readonly placeholder: ColorValue
    readonly backdrop: ColorValue
    readonly menuSurface: ColorValue
    readonly tooltip: ColorValue
    readonly tooltipForeground: ColorValue
    readonly contentBorder: ColorValue
    readonly rowHover: ColorValue
    readonly selectionBg: ColorValue
    readonly disabledBg: ColorValue
    readonly disabledFg: ColorValue
    readonly disabledBorder: ColorValue
  }

  readonly intent: {
    readonly neutral: IntentDefinition
    readonly accent: IntentDefinition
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
    readonly readingWidth: DimensionValue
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

  readonly radius: {
    readonly sm: DimensionValue
    readonly md: DimensionValue
    readonly base: DimensionValue // --radius
    readonly panel: DimensionValue // --ui-panel-radius
    readonly control: DimensionValue // --ui-control-radius
    readonly action: DimensionValue // --ui-action-radius
    readonly picker: DimensionValue // --ui-picker-radius
    readonly field: DimensionValue // --ui-field-radius
    readonly popupTrigger: DimensionValue // --ui-popup-trigger-radius
    readonly toggle: DimensionValue // --ui-toggle-radius
    readonly tab: DimensionValue // --ui-tab-radius
    readonly navigation: DimensionValue // --ui-navigation-radius
    readonly buttonGroup: DimensionValue // --ui-button-group-radius
    readonly popup: DimensionValue // --ui-popup-radius
    readonly menu: DimensionValue // --ui-menu-radius
    readonly dialog: DimensionValue // --ui-dialog-radius
  }

  readonly shadow: {
    readonly control: ShadowValue
    readonly popup: ShadowValue
    readonly menu: ShadowValue
    readonly dialog: ShadowValue
    readonly tooltip: ShadowValue
  }

  readonly motion: {
    readonly feedbackDuration: DurationValue
    readonly overlayDuration: DurationValue
    readonly rowHoverDuration: DurationValue
    readonly easeFeedback: Adaptive<string>
    readonly easeOverlay: Adaptive<string>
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
    readonly iconStroke: NumberValue
    readonly icons: {
      readonly sm: DimensionValue
      readonly default: DimensionValue
      readonly lg: DimensionValue
    }
  }

  readonly components: {
    readonly button: ButtonConfig
    readonly field: FieldConfig
    readonly picker: PickerConfig
    readonly card: CardConfig
    readonly actionMenu: ActionMenuConfig
    readonly overlay: {
      readonly border: ColorValue
      readonly popupRing: DimensionValue
      readonly dialogWidth: DimensionValue
      readonly dialogGutter: DimensionValue
    }
    readonly choice: {
      readonly border: ColorValue
      readonly hover: ColorValue
      readonly radioSelected: ColorValue
      readonly radioMark: ColorValue
      readonly radio: DimensionValue
      readonly radioIndicator: DimensionValue
      readonly radioGap: DimensionValue
      readonly check: DimensionValue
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
  readonly hover: ColorValue
  readonly pressed: ColorValue
  readonly tint: ColorValue
  readonly highlight: ColorValue
  readonly border: ColorValue
}
```

### 3.1 Component Visual Contracts (Vertical Slice)

Every structural choice uses a total discriminated union — zero hidden defaults in CSS:

```ts
export interface ButtonSizeMetrics {
  readonly gutter: DimensionValue
  readonly gap: DimensionValue
  readonly fontSize: DimensionValue
  readonly radius: DimensionValue
  readonly labeledIconSize: DimensionValue
}

export interface ButtonConfig {
  readonly defaultBorderWidth: DimensionValue
  readonly borderWidth: DimensionValue
  readonly nonOutlineBorderWidth: DimensionValue
  readonly filledBackgroundClip: "padding-box" | "border-box"
  readonly solidShadow: ShadowValue
  readonly solidAccentShadow: ShadowValue
  readonly softShadow: ShadowValue
  readonly softDanger: {
    readonly borderColor: ColorValue
    readonly shadow: ShadowValue
    readonly backgroundClip: "padding-box" | "border-box"
  }
  readonly ghostHoverInkFallback: ColorValue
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
  readonly sizes: {
    readonly xs: ButtonSizeMetrics
    readonly sm: ButtonSizeMetrics
    readonly default: ButtonSizeMetrics
    readonly lg: ButtonSizeMetrics
  }
}

export interface FieldSizeMetrics {
  readonly radius: DimensionValue
  readonly gutter: DimensionValue
  readonly gap: DimensionValue
  readonly textSize: DimensionValue
  readonly iconSize: DimensionValue
}

export interface FieldConfig {
  readonly gutter: DimensionValue
  readonly gap: DimensionValue
  readonly textSize: DimensionValue
  readonly iconSize: DimensionValue
  readonly focusRingWidth: DimensionValue
  readonly restBorder: ColorValue
  readonly frame:
    | {
        readonly mode: "border"
        readonly borderWidth: DimensionValue
        readonly defaultBorderWidth: DimensionValue
        readonly borderColor: ColorValue
        readonly hoverBorderColor: ColorValue
        readonly focusBorderColor: ColorValue
        readonly focusRingColor: ColorValue
        readonly invalidBorderColor: ColorValue
        readonly invalidRingColor: ColorValue
      }
    | {
        readonly mode: "inset"
        readonly strokeWidth: DimensionValue
        readonly restColor: ColorValue
        readonly hoverColor: ColorValue
        readonly focusColor: ColorValue
        readonly invalidColor: ColorValue
      }
  readonly sizes: {
    readonly xs: FieldSizeMetrics
    readonly sm: FieldSizeMetrics
    readonly default: FieldSizeMetrics
    readonly lg: FieldSizeMetrics
  }
}

export interface PickerConfig {
  readonly gutter: DimensionValue
  readonly gap: DimensionValue
  readonly textSize: DimensionValue
  readonly caretWidth: DimensionValue
  readonly defaultFontWeight: NumberValue
  readonly nonDefaultFontWeight: NumberValue
  readonly alternatePaddingBlock: DimensionValue
  readonly textRendering: "auto" | "optimizeLegibility" | "optimizeSpeed" | "geometricPrecision"
  readonly placeholderColor: ColorValue
  readonly compactRadius: DimensionValue
  readonly compactFieldRadius: DimensionValue
  readonly largeLayout:
    | { readonly mode: "standard" }
    | { readonly mode: "inset"; readonly margin: DimensionValue }
  readonly frame:
    | {
        readonly mode: "border"
        readonly background: ColorValue
        readonly hoverBackground: ColorValue
        readonly foreground: ColorValue
        readonly borderColor: ColorValue
        readonly borderWidth: DimensionValue
        readonly shadow: ShadowValue
      }
    | {
        readonly mode: "painted"
        readonly background: ColorValue
        readonly foreground: ColorValue
        readonly strokeColor: ColorValue
        readonly strokeWidth: DimensionValue
        readonly shadow: ShadowValue
        readonly duration: DurationValue
        readonly hover: {
          readonly background: ColorValue
          readonly strokeColor: ColorValue
          readonly duration: DurationValue
        }
      }
  readonly caret:
    | { readonly layout: "inline"; readonly color: ColorValue }
    | { readonly layout: "reserved"; readonly width: DimensionValue; readonly color: ColorValue }
}

export interface CardConfig {
  readonly frame:
    | {
        readonly mode: "ring"
        readonly background: ColorValue
        readonly foreground: ColorValue
        readonly radius: DimensionValue
        readonly ringWidth: DimensionValue
        readonly ringColor: ColorValue
        readonly shadow: ShadowValue
      }
    | {
        readonly mode: "raised"
        readonly background: ColorValue
        readonly foreground: ColorValue
        readonly radius: DimensionValue
        readonly strokeWidth: DimensionValue
        readonly strokeColor: ColorValue
        readonly shadow: ShadowValue
      }
}

export interface ActionMenuConfig {
  readonly surface: ColorValue
  readonly shadow: ShadowValue
  readonly filter: Adaptive<string>
  readonly highlight: ColorValue
  readonly highlightInset: DimensionValue
  readonly gutter: DimensionValue
  readonly padding: Adaptive<string>
  readonly radius: DimensionValue
  readonly ringWidth: DimensionValue
  readonly strokeWidth: DimensionValue
  readonly strokeColor: ColorValue
  readonly width: DimensionValue
  readonly minWidth: DimensionValue
  readonly maxWidth: DimensionValue
  readonly scrollPaddingBlock: DimensionValue
  readonly scrollbarWidth: "auto" | "thin" | "none"
  readonly foreground: ColorValue
  readonly focusForeground: ColorValue
  readonly mutedForeground: ColorValue
  readonly rowHeight: DimensionValue
  readonly itemRadius: DimensionValue
  readonly iconSize: DimensionValue
  readonly indicatorSize: DimensionValue
  readonly itemGutter: DimensionValue
  readonly itemGap: DimensionValue
  readonly motion:
    | { readonly mode: "animate"; readonly duration: DurationValue }
    | {
        readonly mode: "scaleFade"
        readonly scaleDuration: DurationValue
        readonly scaleEasing: Adaptive<string>
        readonly fadeDuration: DurationValue
        readonly fadeEasing: Adaptive<string>
        readonly endpointScale: NumberValue
        readonly exitDuration: DurationValue
      }
  readonly submenu:
    | {
        readonly alignment: "default"
        readonly shadow: ShadowValue
        readonly overlap: DimensionValue
      }
    | {
        readonly alignment: "firstRow"
        readonly shadow: ShadowValue
        readonly overlap: DimensionValue
      }
  readonly label:
    | {
        readonly layout: "standard"
        readonly height: DimensionValue
        readonly paddingBlock: DimensionValue
        readonly font: FontSpec
      }
    | {
        readonly layout: "flushFirst"
        readonly height: DimensionValue
        readonly paddingBlock: DimensionValue
        readonly font: FontSpec
      }
  readonly divider:
    | {
        readonly layout: "line"
        readonly height: DimensionValue
        readonly color: ColorValue
        readonly margin: Adaptive<string>
      }
    | {
        readonly layout: "centered"
        readonly height: DimensionValue
        readonly inset: DimensionValue
        readonly strokeColor: ColorValue
        readonly margin: Adaptive<string>
      }
  readonly item: {
    readonly paddingBlock: DimensionValue
    readonly paddingEnd: DimensionValue
    readonly font: FontSpec
    readonly whiteSpace: "normal" | "nowrap"
    readonly disabledColor: ColorValue
    readonly iconColor: ColorValue
    readonly focusIconColor: ColorValue
    readonly arrow: { readonly color: ColorValue; readonly openColor: ColorValue }
    readonly check: { readonly strokeWidth: NumberValue; readonly marginEnd: DimensionValue }
    readonly openParentHighlight: ColorValue
    readonly destructiveColor: ColorValue
    readonly destructiveHighlight: ColorValue
  }
}
```

---

## 4. Translator & CSS Emission Specification

### 4.1 Pure Translation Function

```ts
export interface TranslateOptions {
  /**
   * "root" emits rules on `:root` / `:root.dark` (plus `@layer amenus` directly).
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

`translateProfile` emits two cleanly layered sections:

1. **`@layer amenus` (Semantic Token Bridge):**
   - Sets `color-scheme: light` (root) / `.dark { color-scheme: dark }` / `.light { color-scheme: light }` when `scope === "root"`.
   - Emits all public CSS custom properties consumed by Tailwind `@theme inline` and component layout utilities:
     - Palette/surface vars: `--background`, `--foreground`, `--card`, `--card-foreground`, `--popover`, `--popover-foreground`, `--primary`, `--primary-foreground`, `--primary-hover`, `--primary-active`, `--secondary`, `--secondary-foreground`, `--muted`, `--muted-foreground`, `--accent`, `--accent-foreground`, `--destructive`, `--danger-solid`, `--success`, `--success-solid`, `--warning`, `--warning-solid`, `--border`, `--input`, `--ring`, `--control-hover`, `--selected`, `--icon`
     - UI semantic vars: `--radius`, `--ui-radius-sm`, `--ui-radius-md`, `--ui-panel-radius`, `--ui-sans`, `--ui-mono`, `--ui-text-xs`, `--ui-text-xs-leading`, `--ui-text`, `--ui-leading`, `--ui-body-text`, `--ui-body-leading`, `--ui-weight`, `--ui-medium`, `--ui-semibold`, `--ui-space-detail`..`--ui-space-display`, `--ui-control-xs`, `--ui-control-sm`, `--ui-control`, `--ui-control-lg`, `--ui-control-text`, `--ui-control-gutter`, `--ui-control-gap`, `--ui-control-radius`, `--ui-control-border`, `--ui-icon-sm`, `--ui-icon`, `--ui-icon-lg`, `--ui-action`, `--ui-action-hover`, `--ui-action-active`, `--ui-action-fg`, `--ui-ghost-fg`, `--ui-link`, `--ui-action-radius`, `--ui-picker-radius`, `--ui-field-radius`, `--ui-popup-trigger-radius`, `--ui-toggle-radius`, `--ui-tab-radius`, `--ui-navigation-radius`, `--ui-button-group-radius`, `--ui-popup-radius`, `--ui-menu-radius`, `--ui-dialog-radius`, `--ui-field`, `--ui-field-hover`, `--ui-field-focus`, `--ui-field-gutter`, `--ui-field-gap`, `--ui-field-text`, `--ui-field-icon`, `--ui-field-ring`, `--ui-placeholder`, `--ui-picker-gutter`, `--ui-picker-gap`, `--ui-picker-text`, `--ui-picker-caret-width`, `--ui-feedback-duration`, `--ui-overlay-duration`, `--ui-row-hover-duration`, `--ui-focus-width`, `--ui-focus-offset`, `--ui-cursor`, `--ui-backdrop`, `--ui-menu-surface`, `--ui-menu-shadow`, `--ui-menu-filter`, `--ui-menu-width`, `--ui-menu-row`, `--ui-menu-icon`, `--ui-menu-indicator`, `--ui-menu-item-gutter`, `--ui-menu-item-gap`, `--ui-menu-padding`, `--ui-tooltip`, `--ui-tooltip-fg`, `--ui-tooltip-shadow`, `--ui-content-border`, `--ui-content-border-width`, `--ui-row-hover`, `--ui-reading-width`, `--control-shadow`, `--popup-shadow`, `--ui-dialog-shadow`.
   - Complex dark values follow the closest explicit scheme. A new provider ends the parent scope. Use `.system` to follow the OS when no closer light or dark boundary applies.
   - Retina tokens (`2dppx`): wrapped in `@media (min-resolution: 2dppx) { ... }` for both light and dark quadrants when values differ from `1x`.

2. **`@layer amenus` (Unified Component Visual Rules):**
   - Replaces both `recipes.css` visual defaults and `scripts/profile-recipes/*.mts` for the vertical slice:
     - **Intent isolation & intent ramps:** Resets `--intent`, `--intent-ink`, `--on-intent`, `--intent-hover`, `--intent-pressed`, `--intent-tint`, `--intent-highlight`, `--intent-border` on `:where(.ui-button, .ui-badge, .ui-alert, .ui-toggle, .ui-tab, .ui-picker)` and binds `.ui-neutral`, `.ui-accent`, `.ui-success`, `.ui-warning`, `.ui-danger` directly from `profile.intent.*`.
     - **Control geometry & purpose-split radii:** `.ui-button`, `.ui-field`, `.ui-control-{xs,sm,default,lg}`, `.ui-control-icon`, `.ui-radius-{action,picker}`, `.ui-toolbar`.
     - **Button:** Emphasis surfaces (`.ui-solid`, `.ui-soft`, `.ui-outline`, `.ui-ghost`, `.ui-link`), `button.outlineFrame` (`border` vs `inset`), `button.iconInset` (`uniform` vs `asymmetric`), per-size metrics (`xs`/`sm`/`default`/`lg`), soft-danger rules, and solid/accent shadows.
     - **Field (`Input`):** `.ui-entry`, `.ui-field-group`, `field.frame` (`border` vs `inset`), per-size metrics, invalid/focus/hover states, placeholder color.
     - **Picker (`Select` / `NativeSelect`):** `.ui-picker`, `picker.frame` (`border` vs `painted` including `::after` overlay frame & transitions), `picker.caret` (`inline` vs `reserved`), `picker.largeLayout` (`standard` vs `inset`), compact radii, alternate weights & padding.
     - **Card:** `.ui-card`, `card.frame` (`ring` vs `raised` — explicitly setting `box-shadow`, `outline`, `outline-offset`, `border-radius`, `background-color`, `color` so neither mode leaks legacy styling).
     - **ActionMenu (`DropdownMenu`):** `.ui-action-menu`, `.ui-menu`, `.ui-menu-item`, `.ui-menu-label`, `.ui-menu-divider`, `.ui-menu-shortcut`, `.ui-submenu`, covering `motion` (`animate` vs `scaleFade`), `submenu.alignment` (`default` vs `firstRow`), `label.layout` (`standard` vs `flushFirst`), `divider.layout` (`line` vs `centered`), and every item/icon/check/destructive state.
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
   * Optional explicit scope identifier (defaults to `profile.id` + unique instance suffix if needed).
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
- Scoped providers mirror their ID, nearest scheme and text direction onto a body-level portal host. This keeps viewport overlays clear of clipping and transformed ancestors. Custom layout classes stay on the provider.
- The hook returns `undefined` for ordinary document portals, `null` while the scoped host mounts and the host element when ready. Shared portals wait for the host and honor explicit containers, including `null`.

### 5.2 JSON-First Brand Customization Helper

Use `withTokens()` before translation to recompute all references. References resolve to concrete values. A CSS override changes only direct CSS consumers and leaves the resolved JSON graph intact.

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

- Performs a clean immutable merge on the JSON object (preserving discriminated union objects cleanly — replacing an adaptive object `{ light, dark }` or discriminated `{ mode: ... }` node cleanly rather than corrupting mixed shapes) and returns a new validated `Profile` object ready for `<DesignSystem profile={custom}>`.

### 5.3 Updating an earlier version 1 draft

The draft contract changed while the version number stayed at 1. Existing custom JSON profiles need to migrate before validation. Start from the updated [neutral](../packages/ui/src/system/profiles/neutral.json) or [Linear](../packages/ui/src/system/profiles/linear.json) example and apply your changes with `withTokens()`.

- Supply `color.selectionBg`, `color.disabledBg`, `color.disabledFg`, `color.disabledBorder`, `motion.easeFeedback`, `motion.easeOverlay` and `control.iconStroke`. Include complete `components.overlay`, `components.choice` and `components.table` groups.
- Move the three `components.button.softDanger*` values into `softDanger.borderColor`, `softDanger.shadow` and `softDanger.backgroundClip`. Replace `labeledNonDefaultIconOffset` with the final insets for each size under `iconInset` when using asymmetric padding.
- In `components.actionMenu.item`, move `closedArrowColor` to `arrow.color` and specify `arrow.openColor`. Move `checkStrokeWidth` and `checkEndSpacing` to `check.strokeWidth` and `check.marginEnd`.
- Remove the old keys. Run `assertValidProfile()` on the result and check the translated styles in both schemes. Compiled profile packages in `src/styles/profiles` use a separate contract.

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
2. Strict discriminated union matching (`mode` / `layout` / `alignment` tags) with exact branch-specific required fields.
3. Adaptive value shape validation (scalar, `{ "1x", "2x" }`, `{ light, dark }`, or nested scheme+DPI; rejects partial `{ light }` without `dark` or `{ "1x" }` without `"2x"`).
4. Intra-profile link resolution: every `"{path}"` resolves to a real path in the profile; cycles are rejected.
5. Expression validation: `mix`/`alpha` weights in `[0, 1]`, valid `calc` operators (`+`, `-`, `*`, `/`), valid operands.
6. Unused `defs` check: every key in `defs` must be referenced by at least one `{defs.*}` link.
7. Safety check: rejects raw CSS injection characters (`{`, `}`, `;`, `/*`, `!important`) and forbids legacy CSS syntax (`var(`, `light-dark(`, `color-mix(`) inside string leaves.

`scripts/generate-json-profile-schema.mjs` writes `packages/ui/src/system/profile.schema.json` (Draft 2020-12), enabling `$schema: "../profile.schema.json"` autocomplete and diagnostics in editors.

---

## 7. File Layout & Vertical Slice Deliverables

```text
packages/ui/src/system/
├── types.ts                  # Pure TypeScript types for Profile, Adaptive, Ref, Expr, components
├── schema.ts                 # Zero-dependency validator + generateJsonSchema()
├── resolve.ts                # 4-quadrant link & expression resolver (JS inspection + CSS serialization)
├── translate.ts              # Pure translateProfile(profile, options) -> CSS + withTokens()
├── design-system.tsx         # <DesignSystem>, React 19 <style>, portal container context
├── index.ts                  # Public exports
├── profile.schema.json       # Generated Draft 2020-12 JSON Schema
├── profiles/
│   ├── neutral.json          # Complete, zero-extends Neutral profile
│   └── linear.json           # Complete, zero-extends Linear profile
└── __tests__/
    ├── portal.test.mjs       # Chromium integration tests for scoped overlays and provider updates
    └── system.test.mjs       # Node test suite (schema, resolver, translator, profiles)

scripts/
└── generate-json-profile-schema.mjs

apps/studio/src/components/showcase/
└── json-parity-page.tsx      # Side-by-side /json-parity visual comparison route (Legacy vs JSON Runtime)
```

### Package Exports (`packages/ui/package.json`)

- `"./system"`: `"./src/system/index.ts"`
- `"./system/profiles/*.json"`: `"./src/system/profiles/*.json"`

### Vertical Slice Verification Criteria

1. **Schema & Unit Tests:** `validateProfile` passes on both `neutral.json` and `linear.json`, rejects missing fields, unknown keys, wrong union branches, cycles, unused `defs`, and raw CSS strings; `resolveProfile` resolves all 4 quadrants accurately; `translateProfile` emits valid PostCSS-parseable CSS for both root and scoped modes.
2. **Typecheck & Lint:** `pnpm typecheck`, `pnpm lint`, `pnpm format:check`, and `pnpm check:architecture` all pass with zero regressions.
3. **Side-by-Side Parity (`/json-parity`):** Renders **Button** (all variants, intents, sizes `xs`–`lg`, `iconOnly`, `radiusRole`), **Input & Select** (all 4 sizes aligned, hover/focus/invalid states, placeholder, painted vs. bordered picker + caret), **Card** (default, small, flush, raised vs. ring), and **DropdownMenu** (labels, icons, shortcuts, checkboxes, radio items, destructive item, divider, nested submenu) side-by-side — Legacy CSS on the left, Runtime JSON `<DesignSystem>` on the right — with live switches for **Neutral / Linear**, **Light / Dark**, **Custom JSON brand tweak (`withTokens`)**, and **Live JSON inspector**.

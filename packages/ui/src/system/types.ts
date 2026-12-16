export type DpiAdaptive<T> = {
  readonly "1x": T
  readonly "2x": T
}

export type SchemeAdaptive<T> = {
  readonly light: T | DpiAdaptive<T>
  readonly dark: T | DpiAdaptive<T>
}

export type Adaptive<T> = T | DpiAdaptive<T> | SchemeAdaptive<T>

export type Ref = `{${string}}` // Matches /^\{[a-zA-Z][\w-]*(?:\.[a-zA-Z0-9_-]+)*\}$/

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

export type DeepPartial<T> = {
  [K in keyof T]?: T[K] extends readonly unknown[]
    ? T[K]
    : T[K] extends object
      ? DeepPartial<T[K]>
      : T[K]
}

export interface ValidationError {
  readonly path: string
  readonly message: string
}

export type ValidationResult =
  | { readonly ok: true; readonly errors: readonly [] }
  | { readonly ok: false; readonly errors: readonly ValidationError[] }

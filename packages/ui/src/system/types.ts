import type { DetailAppearance } from "./detail-appearance.js"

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

export interface Profile {
  readonly $schema?: string
  readonly version: 1
  readonly id: string // /^[a-z][a-z0-9-]*$/
  readonly name: string // non-empty display name
  readonly fonts: readonly string[] // opt-in font IDs (e.g. ["inter"] or [])
  readonly defs?: Readonly<Record<string, unknown>>

  readonly color: {
    // Surfaces & foregrounds (Tailwind @theme inline contract).
    // cardForeground & popoverForeground follow foreground;
    // action* follow primary* unless explicitly set;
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
    readonly action?: ColorValue
    readonly actionHover?: ColorValue
    readonly actionActive?: ColorValue
    readonly actionForeground?: ColorValue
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
  // hover, pressed, tint, highlight & border ramps derive deterministically.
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

  // Enforces geometric corner consistency across controls and surfaces.
  // md derives from control; picker & field follow control; dialog follows panel;
  // base list menu inner radius derives concentrically from popup - spacing.detail.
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

  // overlayDuration & easeOverlay are system defaults for consistent overlay timing.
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
    readonly controlSizeAppearance?: Readonly<
      Partial<
        Record<
          "xs" | "sm" | "default" | "lg",
          {
            readonly radius?: DimensionValue
            readonly controlRadius?: DimensionValue
            readonly gutter?: DimensionValue
            readonly gap?: DimensionValue
            readonly controlText?: DimensionValue
            readonly button?: {
              readonly gutter?: DimensionValue
              readonly gap?: DimensionValue
              readonly text?: DimensionValue
              readonly radius?: DimensionValue
              readonly icon?: DimensionValue
            }
            readonly field?: {
              readonly gutter?: DimensionValue
              readonly gap?: DimensionValue
              readonly text?: DimensionValue
              readonly icon?: DimensionValue
              readonly radius?: DimensionValue
              readonly pickerGap?: DimensionValue
              readonly pickerText?: DimensionValue
            }
          }
        >
      >
    >
    readonly detailAppearance?: DetailAppearance
    readonly button: ButtonConfig
    readonly field: FieldConfig
    readonly picker: PickerConfig
    readonly card: CardConfig
    readonly actionMenu: ActionMenuConfig
    /** Ordinary dropdown/context/selection menus, separate from ActionMenu recipes. */
    readonly ordinaryMenu?: {
      readonly submenu: {
        readonly offset: DimensionValue
        readonly contextOffset: DimensionValue
        readonly dropdownMinWidth: DimensionValue
      }
      readonly itemPaddingBlock: DimensionValue
      readonly selectedOptionWeight: NumberValue
    }
    readonly tabsActive?: {
      readonly fill?: ColorValue
      readonly shadow?: ShadowValue
      readonly strokeColor?: ColorValue
      readonly strokeWidth?: DimensionValue
      readonly weight?: NumberValue
      readonly activeWeight?: NumberValue
    }
    readonly toggleAppearance?: {
      readonly compactRadius?: DimensionValue
      readonly defaultOutlineStroke?: DimensionValue
      readonly pressedFill?: ColorValue
      readonly pressedInk?: ColorValue
    }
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
      /** Gap between options in a radio or checkbox list. Defaults to `spacing.tight`. */
      readonly gap?: DimensionValue
    }
    readonly avatar: {
      readonly sizes: Readonly<Record<"sm" | "default" | "lg", DimensionValue>>
      readonly labelSizes: Readonly<Record<"sm" | "default" | "lg", DimensionValue>>
      readonly tints: Readonly<Record<"first" | "second" | "third", ColorValue>>
      readonly overlap: DimensionValue
      readonly ringWidth: DimensionValue
    }
    readonly chart: {
      readonly first: ColorValue
      readonly second: ColorValue
      readonly third: ColorValue
      readonly fourth: ColorValue
      readonly fifth: ColorValue
    }
    readonly combobox: {
      readonly chipHover: ColorValue
      readonly searchBorder: ColorValue
    }
    readonly slider: {
      readonly track: ColorValue
      readonly range: ColorValue
    }
    readonly switch: {
      readonly thumb: ColorValue
      readonly checkedThumb: ColorValue
    }
    readonly scrollArea: {
      readonly thumb: ColorValue
      readonly hover: ColorValue
      readonly active: ColorValue
    }
    readonly conversation: {
      /** Incoming bubble fill. Must read as a filled shape on `card`; `check:profiles` enforces it. */
      readonly incoming: ColorValue
      readonly outgoing: ColorValue
      readonly outgoingForeground: ColorValue
      readonly outgoingHover: ColorValue
      readonly composerSurface: ColorValue
      readonly composerRadius: DimensionValue
      readonly composerGutter: DimensionValue
      readonly textSize: DimensionValue
      readonly leading: DimensionValue
      readonly messageWidth: DimensionValue
    }
    readonly compact: {
      readonly rowHeight?: DimensionValue
      readonly alertGap: DimensionValue
      readonly itemIcon: DimensionValue
      readonly badgeIcon: DimensionValue
      readonly badgeHeight: DimensionValue
      readonly keyHeight: DimensionValue
    }
    readonly toolbarHeight: DimensionValue
    readonly sidebar: {
      readonly surface: ColorValue
      readonly foreground: ColorValue
      readonly accent: ColorValue
      readonly accentForeground: ColorValue
      readonly border: ColorValue
      readonly primary: ColorValue
      readonly primaryForeground: ColorValue
      readonly itemForeground: ColorValue
      readonly hover: ColorValue
      readonly icon: ColorValue
      readonly labelForeground: ColorValue
      readonly width: DimensionValue
      readonly inset: DimensionValue
      readonly borderWidth: DimensionValue
      readonly radius: DimensionValue
      readonly gutter: DimensionValue
      readonly row: DimensionValue
      readonly gap: DimensionValue
      readonly start: DimensionValue
      readonly end: DimensionValue
      readonly iconSize: DimensionValue
      readonly labelSize: DimensionValue
      readonly weight: NumberValue
      readonly shadow: ShadowValue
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

export interface ButtonAppearance {
  readonly nonOutlineBorderWidth?: DimensionValue
  readonly solidShadow?: ShadowValue
  readonly solidAccentShadow?: ShadowValue
  readonly filledClip?: "border-box" | "padding-box"
  readonly softFill?: ColorValue
  readonly softShadow?: ShadowValue
  readonly softHoverFill?: ColorValue
  readonly softHoverShadow?: ShadowValue
  readonly ghostHoverFill?: ColorValue
  readonly ghostHoverInk?: ColorValue
  readonly ghostPressedFill?: ColorValue
  readonly outlineHoverStroke?: ColorValue
  readonly outlineHoverFill?: ColorValue
  readonly outlinePressedFill?: ColorValue
  readonly pressedScale?: NumberValue
  readonly quietFocusOffset?: DimensionValue
  readonly iconOnlySize?: DimensionValue
  readonly iconOnlyXsSize?: DimensionValue
  readonly iconOnlyGhostInk?: ColorValue
}

export interface ButtonConfig {
  readonly appearance?: ButtonAppearance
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
  readonly restBorderColor?: ColorValue
  readonly focusHalo?: ShadowValue
  readonly frame:
    | {
        readonly mode: "border"
        readonly borderWidth: DimensionValue
        readonly hoverBorderColor: ColorValue
        readonly focusBorderColor: ColorValue
      }
    | {
        readonly mode: "inset" | "outer"
        readonly strokeWidth: DimensionValue
        readonly hoverColor: ColorValue
        readonly focusColor: ColorValue
      }
}

export interface PickerConfig {
  readonly appearance?: {
    readonly placeholder?: ColorValue
    readonly textRendering?: "auto" | "optimizeLegibility"
    readonly alternatePaddingBlock?: DimensionValue
    readonly alternateWeight?: NumberValue
  }
  readonly gap: DimensionValue
  readonly largeLayout:
    | { readonly mode: "standard" }
    | { readonly mode: "inset"; readonly margin: DimensionValue }
  readonly frame:
    | {
        readonly mode: "field"
        readonly background: ColorValue
        readonly hoverBackground: ColorValue
      }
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
  readonly appearance?: {
    readonly scrollPaddingBlock?: DimensionValue
    readonly scrollbarWidth?: "auto" | "thin" | "none"
    readonly itemWhiteSpace?: "normal" | "nowrap"
    readonly itemPaddingEnd?: DimensionValue
    readonly itemLineHeight?: "normal" | "1.5"
    readonly checkStrokeWidth?: NumberValue
    readonly checkEndSpacing?: DimensionValue
    readonly labelWeight?: NumberValue
    readonly labelSize?: DimensionValue
    readonly labelLineHeight?: "normal" | "1.5"
  }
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

export interface TranslateOptions {
  /**
   * "root" emits rules on `:root` with component overrides in `@layer amenus`.
   * Any non-empty string `scopeId` emits rules scoped to `[data-design-system="<scopeId>"]`.
   */
  readonly scope?: "root" | string
  /** In root mode, match only documents without an explicit design system. */
  readonly unscopedRoot?: boolean
  /** This named scope may be used on the document root by a static consumer. */
  readonly documentRoot?: boolean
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

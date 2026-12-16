import type { Profile, ValidationError, ValidationResult } from "./types.js"

// This is the subset of Draft 2020-12 used by the profile grammar. Both the
// editor schema and runtime validator consume the same tree.
interface Rule {
  type?: "object" | "array" | "string" | "number" | "boolean"
  properties?: Record<string, Rule>
  required?: string[]
  additionalProperties?: false | Rule
  items?: Rule
  prefixItems?: Rule[]
  minItems?: number
  maxItems?: number
  minimum?: number
  maximum?: number
  pattern?: string
  enum?: (string | number)[]
  anyOf?: Rule[]
  $ref?: string
}
const ref = (name: string): Rule => ({ $ref: "#/$defs/" + name })
const either = (...anyOf: Rule[]): Rule => ({ anyOf })
const choice = (...values: (string | number)[]): Rule => ({ enum: values })
const object = (properties: Record<string, Rule>, optional: string[] = []): Rule => ({
  type: "object",
  properties,
  required: Object.keys(properties).filter((k) => !optional.includes(k)),
  additionalProperties: false,
})
const fields = (names: string, rule: Rule): Record<string, Rule> =>
  Object.fromEntries(names.split(" ").map((name) => [name, rule]))
const list = (items: Rule, minItems = 1): Rule => ({ type: "array", items, minItems })
const tuple = (...prefixItems: Rule[]): Rule => ({
  type: "array",
  prefixItems,
  minItems: prefixItems.length,
  maxItems: prefixItems.length,
})
function adaptive(value: Rule) {
  const dpi = either(value, object({ "1x": value, "2x": value }))
  return either(dpi, object({ light: dpi, dark: dpi }))
}
const linkPattern = /^\{[a-zA-Z][\w-]*(?:\.[a-zA-Z0-9_-]+)*\}$/
const literal: Rule = {
  type: "string",
  pattern: String.raw`^(?!\s*$)(?!\s*--)(?!.*(?:[{};<>\\]|\/\*|!\s*[iI][mM][pP][oO][rR][tT][aA][nN][tT]|(?:[vV][aA][rR]|[lL][iI][gG][hH][tT]-[dD][aA][rR][kK]|[cC][oO][lL][oO][rR]-[mM][iI][xX]|[cC][aA][lL][cC]|[uU][rR][lL])\s*\())[^\r\n]+$`,
}
const link = ref("Ref")
const text = ref("Literal")
// Constrain literals before resolving links, including links through private defs.
// The browser contract checks property-specific grammar (e.g. allowable units).
const pattern = (source: string): Rule => ({ type: "string", pattern: "^(?:" + source + ")$" })
const decimal = String.raw`(?:\d*\.)?\d+`
const signed = "[+-]?" + decimal
const length =
  signed + "(?:px|em|rem|ch|ex|cap|ic|lh|rlh|[sld]?v[wh]|vmin|vmax|cm|mm|in|pt|pc|q|%)|0"
const sizeLiteral = pattern(length + "|auto|none|min-content|max-content|fit-content")
// CSS named/system colors are keywords. Arbitrary words (e.g. a cursor or
// shadow keyword pulled through a reference) are not interchangeable.
const colorKeywords =
  "transparent currentColor aliceblue antiquewhite aqua aquamarine azure beige bisque black blanchedalmond blue blueviolet brown burlywood cadetblue chartreuse chocolate coral cornflowerblue cornsilk crimson cyan darkblue darkcyan darkgoldenrod darkgray darkgreen darkgrey darkkhaki darkmagenta darkolivegreen darkorange darkorchid darkred darksalmon darkseagreen darkslateblue darkslategray darkslategrey darkturquoise darkviolet deeppink deepskyblue dimgray dimgrey dodgerblue firebrick floralwhite forestgreen fuchsia gainsboro ghostwhite gold goldenrod gray green greenyellow grey honeydew hotpink indianred indigo ivory khaki lavender lavenderblush lawngreen lemonchiffon lightblue lightcoral lightcyan lightgoldenrodyellow lightgray lightgreen lightgrey lightpink lightsalmon lightseagreen lightskyblue lightslategray lightslategrey lightsteelblue lightyellow lime limegreen linen magenta maroon mediumaquamarine mediumblue mediumorchid mediumpurple mediumseagreen mediumslateblue mediumspringgreen mediumturquoise mediumvioletred midnightblue mintcream mistyrose moccasin navajowhite navy oldlace olive olivedrab orange orangered orchid palegoldenrod palegreen paleturquoise palevioletred papayawhip peachpuff peru pink plum powderblue purple rebeccapurple red rosybrown royalblue saddlebrown salmon sandybrown seagreen seashell sienna silver skyblue slateblue slategray slategrey snow springgreen steelblue tan teal thistle tomato turquoise violet wheat white whitesmoke yellow yellowgreen AccentColor AccentColorText ActiveText ButtonBorder ButtonFace ButtonText Canvas CanvasText Field FieldText GrayText Highlight HighlightText LinkText Mark MarkText SelectedItem SelectedItemText VisitedText".split(
    " ",
  )
const colorLiteral = either(
  choice(...colorKeywords),
  pattern(
    String.raw`#[\da-fA-F]{3}(?:[\da-fA-F]|[\da-fA-F]{3}|[\da-fA-F]{5})?|(?:rgba?|hsla?|hwb|oklch|oklab|lab|lch|color)\([\w.,+%/ -]+\)`,
  ),
)
const unitX = String.raw`(?:0(?:\.\d+)?|\.\d+|1(?:\.0+)?)`
const bezier = [unitX, signed, unitX, signed].join(String.raw`\s*,\s*`)
const easing = adaptive(
  either(
    pattern(
      String.raw`linear|ease(?:-in|-out|-in-out)?|step-(?:start|end)|cubic-bezier\(\s*${bezier}\s*\)|steps\(\s*[1-9]\d*(?:\s*,\s*(?:start|end|jump-(?:start|end|none|both)))?\s*\)`,
    ),
    link,
  ),
)
const numeric: Rule = { type: "number" }
const weight: Rule = { ...numeric, minimum: 0, maximum: 1 }
const dim = ref("DimensionValue")
const color = ref("ColorValue")
const shadow = ref("ShadowValue")
const numberValue = ref("NumberValue")
const duration = ref("DurationValue")
const insets = adaptive(either(pattern(`(?:${length})(?: +(?:${length})){0,3}`), link))
const font = ref("FontSpec")
const stack = ref("FontStack")
const clip = choice("border-box", "padding-box")
const sizes = (name: string) => object(fields("xs sm default lg", ref(name)))
const typeSize = object({ size: dim, lineHeight: dim })
const dimensions = (names: string) => fields(names, dim)
const colors = (names: string) => fields(names, color)

const definitions: Record<string, Rule> = {
  Literal: literal,
  Ref: { type: "string", pattern: linkPattern.source },
  ColorExpr: either(
    object({ mix: tuple(color, color, weight) }),
    object({ alpha: tuple(color, weight) }),
  ),
  ColorScalar: either(colorLiteral, link, ref("ColorExpr")),
  ColorValue: adaptive(ref("ColorScalar")),
  CalcOperand: either(pattern(length + "|" + signed), numeric, link, ref("CalcExpr")),
  CalcExpr: object({
    calc: object({
      op: choice("+", "-", "*", "/"),
      left: ref("CalcOperand"),
      right: ref("CalcOperand"),
    }),
  }),
  DimensionScalar: either(sizeLiteral, link, ref("CalcExpr")),
  DimensionValue: adaptive(ref("DimensionScalar")),
  NumberScalar: either(pattern(signed), link, numeric),
  NumberValue: adaptive(ref("NumberScalar")),
  DurationValue: adaptive(either(pattern(decimal + "m?s"), link)),
  EasingValue: easing,
  InsetValue: insets,
  ShadowLayer: object(
    {
      ...fields("x y blur spread", ref("DimensionScalar")),
      color: ref("ColorScalar"),
      inset: { type: "boolean" },
    },
    ["spread", "inset"],
  ),
  ShadowScalar: either(choice("none"), list(ref("ShadowLayer")), link),
  ShadowValue: adaptive(ref("ShadowScalar")),
  FontStack: either(list(text), link),
  FontSpec: object({
    weight: ref("NumberScalar"),
    size: ref("DimensionScalar"),
    lineHeight: either(choice("normal"), pattern(length + "|" + decimal), numeric, link),
    family: stack,
  }),
  IntentDefinition: object(colors("solid ink onSolid hover pressed tint highlight border")),
  ButtonSizeMetrics: object(dimensions("gutter gap fontSize radius labeledIconSize")),
  FieldSizeMetrics: object(dimensions("radius gutter gap textSize iconSize")),
  ButtonConfig: object({
    ...dimensions("defaultBorderWidth borderWidth nonOutlineBorderWidth"),
    filledBackgroundClip: clip,
    softDanger: object({ borderColor: color, shadow, backgroundClip: clip }),
    ...fields("solidShadow solidAccentShadow softShadow", shadow),
    ...colors("ghostHoverInkFallback"),
    outlineFrame: either(
      object({ mode: choice("border") }),
      object({ mode: choice("inset"), strokeWidth: dim, strokeFallback: color }),
    ),
    iconInset: either(
      object({ mode: choice("uniform") }),
      object({ mode: choice("asymmetric"), ...dimensions("xs sm default lg") }, ["xs", "default"]),
    ),
    sizes: sizes("ButtonSizeMetrics"),
  }),
  FieldConfig: object({
    ...dimensions("gutter gap textSize iconSize focusRingWidth"),
    restBorder: color,
    frame: either(
      object({
        mode: choice("border"),
        borderWidth: dim,
        defaultBorderWidth: dim,
        ...colors(
          "borderColor hoverBorderColor focusBorderColor focusRingColor invalidBorderColor invalidRingColor",
        ),
      }),
      object({
        mode: choice("inset"),
        strokeWidth: dim,
        ...colors("restColor hoverColor focusColor invalidColor"),
      }),
    ),
    sizes: sizes("FieldSizeMetrics"),
  }),
  PickerConfig: object({
    ...dimensions(
      "gutter gap textSize caretWidth alternatePaddingBlock compactRadius compactFieldRadius",
    ),
    defaultFontWeight: numberValue,
    nonDefaultFontWeight: numberValue,
    textRendering: choice("auto", "optimizeLegibility", "optimizeSpeed", "geometricPrecision"),
    placeholderColor: color,
    largeLayout: either(
      object({ mode: choice("standard") }),
      object({ mode: choice("inset"), margin: dim }),
    ),
    frame: either(
      object({
        mode: choice("border"),
        ...colors("background hoverBackground foreground borderColor"),
        borderWidth: dim,
        shadow,
      }),
      object({
        mode: choice("painted"),
        ...colors("background foreground strokeColor"),
        strokeWidth: dim,
        shadow,
        duration,
        hover: object({ background: color, strokeColor: color, duration }),
      }),
    ),
    caret: either(
      object({ layout: choice("inline"), color }),
      object({ layout: choice("reserved"), width: dim, color }),
    ),
  }),
  CardConfig: object({
    frame: either(
      object({
        mode: choice("ring"),
        background: color,
        foreground: color,
        radius: dim,
        ringWidth: dim,
        ringColor: color,
        shadow,
      }),
      object({
        mode: choice("raised"),
        background: color,
        foreground: color,
        radius: dim,
        strokeWidth: dim,
        strokeColor: color,
        shadow,
      }),
    ),
  }),
  ActionMenuConfig: object({
    ...colors("surface highlight strokeColor foreground focusForeground mutedForeground"),
    ...dimensions(
      "highlightInset gutter radius ringWidth strokeWidth width minWidth maxWidth scrollPaddingBlock rowHeight itemRadius iconSize indicatorSize itemGutter itemGap",
    ),
    shadow,
    filter: adaptive(
      either(
        choice("none"),
        pattern(
          String.raw`(?:blur|brightness|contrast|opacity|saturate|grayscale|invert|sepia|hue-rotate)\([\d.]+(?:%|px|deg|rem)?\)`,
        ),
        link,
      ),
    ),
    padding: ref("InsetValue"),
    scrollbarWidth: choice("auto", "thin", "none"),
    motion: either(
      object({ mode: choice("animate"), duration }),
      object({
        mode: choice("scaleFade"),
        scaleDuration: duration,
        scaleEasing: ref("EasingValue"),
        fadeDuration: duration,
        fadeEasing: ref("EasingValue"),
        endpointScale: numberValue,
        exitDuration: duration,
      }),
    ),
    submenu: object({ alignment: choice("default", "firstRow"), shadow, overlap: dim }),
    label: object({
      layout: choice("standard", "flushFirst"),
      height: dim,
      paddingBlock: dim,
      font,
    }),
    divider: either(
      object({ layout: choice("line"), height: dim, color, margin: ref("InsetValue") }),
      object({
        layout: choice("centered"),
        height: dim,
        inset: dim,
        strokeColor: color,
        margin: ref("InsetValue"),
      }),
    ),
    item: object({
      paddingBlock: dim,
      paddingEnd: dim,
      font,
      whiteSpace: choice("normal", "nowrap"),
      ...colors(
        "disabledColor iconColor focusIconColor openParentHighlight destructiveColor destructiveHighlight",
      ),
      arrow: object(colors("color openColor")),
      check: object({ strokeWidth: numberValue, marginEnd: dim }),
    }),
  }),
  Definition: either(text, link, numeric, { type: "boolean" }, list(ref("Definition"), 0), {
    type: "object",
    additionalProperties: ref("Definition"),
  }),
}
const profileRule = object(
  {
    $schema: text,
    version: choice(1),
    id: { type: "string", pattern: "^[a-z][a-z0-9-]*$" },
    name: text,
    fonts: list(text, 0),
    defs: { type: "object", additionalProperties: ref("Definition") },
    color: object(
      colors(
        "background foreground card cardForeground popover popoverForeground primary primaryForeground primaryHover primaryActive secondary secondaryForeground muted mutedForeground accent accentForeground destructive dangerSolid success successSolid warning warningSolid border input ring controlHover selected icon controlBorder action actionHover actionActive actionForeground ghostForeground link field fieldHover fieldFocus placeholder backdrop menuSurface tooltip tooltipForeground contentBorder rowHover selectionBg disabledBg disabledFg disabledBorder",
      ),
    ),
    intent: object(fields("neutral accent success warning danger", ref("IntentDefinition"))),
    typography: object({
      sans: stack,
      mono: stack,
      textXs: typeSize,
      textSm: typeSize,
      body: typeSize,
      weights: object(fields("normal medium semibold", numberValue)),
      controlText: dim,
      readingWidth: dim,
    }),
    spacing: object(dimensions("detail tight inline row group section display")),
    radius: object(
      dimensions(
        "sm md base panel control action picker field popupTrigger toggle tab navigation buttonGroup popup menu dialog",
      ),
    ),
    shadow: object(fields("control popup menu dialog tooltip", shadow)),
    motion: object({
      ...fields("feedbackDuration overlayDuration rowHoverDuration", duration),
      ...fields("easeFeedback easeOverlay", ref("EasingValue")),
    }),
    interaction: object({
      cursor: adaptive(either(choice("auto", "default", "pointer"), link)),
      ...dimensions("focusWidth focusOffset contentBorderWidth"),
    }),
    control: object({
      heights: object(dimensions("xs sm default lg")),
      gutter: dim,
      gap: dim,
      iconStroke: numberValue,
      icons: object(dimensions("sm default lg")),
    }),
    components: object({
      button: ref("ButtonConfig"),
      field: ref("FieldConfig"),
      picker: ref("PickerConfig"),
      card: ref("CardConfig"),
      actionMenu: ref("ActionMenuConfig"),
      overlay: object({ border: color, ...dimensions("popupRing dialogWidth dialogGutter") }),
      choice: object({
        ...colors("border hover radioSelected radioMark"),
        ...dimensions("radio radioIndicator radioGap check checkRadius"),
      }),
      table: object(dimensions("rowHeight sectionHeight")),
    }),
  },
  ["$schema", "defs"],
)

export function generateJsonSchema(): Record<string, unknown> {
  return structuredClone({
    $schema: "https://json-schema.org/draft/2020-12/schema",
    title: "Amenus UI Profile",
    $defs: definitions,
    ...profileRule,
  })
}

function record(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === "object" && !Array.isArray(value)
}
function child(path: string, key: string | number) {
  return path ? path + "." + key : String(key)
}

function check(
  rule: Rule,
  value: unknown,
  path: string,
  errors: ValidationError[],
  targets: Map<string, unknown>,
): void {
  const fail = (message: string) => {
    errors.push({ path, message })
  }
  if (rule.$ref) {
    check(definitions[rule.$ref.slice(8)]!, value, path, errors, targets)
    return
  }
  if (rule.enum) {
    if (!rule.enum.some((option) => option === value)) fail("Expected " + rule.enum.join(" or "))
    return
  }
  if (rule.anyOf) {
    // A scalar link can itself point to a scheme or density variant.
    if (
      typeof value === "string" &&
      targets.has(value) &&
      rule.anyOf.includes(link) &&
      rule !== definitions.Definition
    ) {
      const target = targets.get(value)
      const leaf = rule === definitions.FontStack ? rule : adaptive(rule)
      check(leaf, target, path + " → " + value, errors, targets)
      return
    }
    let closest: ValidationError[] | undefined
    for (const branch of rule.anyOf) {
      const issues: ValidationError[] = []
      check(branch, value, path, issues, targets)
      if (!issues.length) return
      if (
        record(value) &&
        branch.properties &&
        Object.keys(branch.properties).some((key) => {
          const tag = branch.properties![key]?.enum
          return tag
            ? tag.some((t) => t === value[key])
            : Object.hasOwn(value, key) && !("mode" in value || "layout" in value)
        })
      ) {
        errors.push(...issues)
        return
      }
      if (!closest || issues[0]!.path.length > closest[0]!.path.length) closest = issues
    }
    if (closest && closest[0]!.path !== path) errors.push(...closest)
    else fail("Invalid value or union branch")
    return
  }
  switch (rule.type) {
    case "object": {
      if (!record(value)) {
        fail("Expected object")
        return
      }
      for (const key of rule.required ?? [])
        if (!Object.hasOwn(value, key))
          errors.push({ path: child(path, key), message: "Missing required property" })
      for (const [key, item] of Object.entries(value)) {
        const sub =
          rule.properties && Object.hasOwn(rule.properties, key)
            ? rule.properties[key]
            : rule.additionalProperties
        if (sub) check(sub, item, child(path, key), errors, targets)
        else errors.push({ path: child(path, key), message: "Unknown property" })
      }
      break
    }
    case "array":
      if (
        !Array.isArray(value) ||
        value.length < (rule.minItems ?? 0) ||
        value.length > (rule.maxItems ?? Infinity)
      ) {
        fail("Invalid array or tuple length")
        return
      }
      value.forEach((item, index) =>
        check(
          (rule.items ?? rule.prefixItems?.[index])!,
          item,
          child(path, index),
          errors,
          targets,
        ),
      )
      break
    case "number":
      if (
        typeof value !== "number" ||
        !Number.isFinite(value) ||
        value < (rule.minimum ?? -Infinity) ||
        value > (rule.maximum ?? Infinity)
      )
        fail("Invalid number or out of range")
      break
    case "string":
      if (typeof value !== "string" || !new RegExp(rule.pattern!).test(value))
        fail("Invalid string or unsafe CSS literal")
      break
    case "boolean":
      if (typeof value !== "boolean") fail("Expected boolean")
  }
}

export function validateProfile(input: unknown): ValidationResult {
  const errors: ValidationError[] = []
  const used = new Set<string>()
  const targets = new Map<string, unknown>()
  const visiting = new Set<unknown>()
  const visited = new Set<unknown>()
  function visit(value: unknown, path: string) {
    const isLink = typeof value === "string" && linkPattern.test(value)
    if (!isLink && (!value || typeof value !== "object")) return
    if (visiting.has(value)) {
      errors.push({ path, message: "Reference cycle" })
      return
    }
    if (visited.has(value)) return
    visiting.add(value)
    if (isLink) {
      const targetPath = value.slice(1, -1)
      const keys = targetPath.split(".")
      if (keys[0] === "defs" && keys[1]) used.add(keys[1])
      let target = input
      for (const key of keys) {
        if (
          !(record(target) || Array.isArray(target)) ||
          !Object.hasOwn(target, key) ||
          (Array.isArray(target) && !/^\d+$/.test(key))
        ) {
          errors.push({ path, message: "Dangling reference " + value })
          break
        }
        target = (target as Record<string, unknown>)[key]
      }
      targets.set(value, target)
      visit(target, targetPath)
    } else {
      for (const [key, item] of Object.entries(value as object)) visit(item, child(path, key))
    }
    visiting.delete(value)
    visited.add(value)
  }
  visit(input, "")
  if (!errors.length) check(profileRule, input, "", errors, targets)
  if (record(input) && record(input.defs)) {
    for (const key of Object.keys(input.defs))
      if (!used.has(key)) errors.push({ path: "defs." + key, message: "Unused definition" })
  }
  return errors.length ? { ok: false, errors } : { ok: true, errors: [] }
}

export function assertValidProfile(input: unknown): asserts input is Profile {
  const result = validateProfile(input)
  if (!result.ok)
    throw new TypeError(result.errors.map(({ path, message }) => path + ": " + message).join("\n"))
}

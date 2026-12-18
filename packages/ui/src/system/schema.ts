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
const lengthLiteral = pattern(length)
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
const len = ref("LengthValue")
const color = ref("ColorValue")
const shadow = ref("ShadowValue")
const numberValue = ref("NumberValue")
const duration = ref("DurationValue")
const insets = adaptive(either(pattern(`(?:${length})(?: +(?:${length})){0,3}`), link))
const stack = ref("FontStack")
const typeSize = object({ size: dim, lineHeight: dim })
const dimensions = (names: string) => fields(names, dim)
const colors = (names: string) => fields(names, color)
const partial = (properties: Record<string, Rule>) => object(properties, Object.keys(properties))
const paint = object(colors("background foreground"))
const detailMotion = object({ duration, easing, delay: duration })
const detailAppearance = partial({
  switch: partial({
    default: partial(dimensions("trackHeight inset")),
    sm: object(dimensions("inset")),
    uncheckedTrack: color,
    thumbShadow: shadow,
    trackMotion: detailMotion,
    thumbMotion: detailMotion,
    disabled: object({
      opacity: numberValue,
      ...colors("uncheckedTrack checkedTrack thumb"),
      thumbShadow: shadow,
    }),
  }),
  badge: partial({
    ...dimensions(
      "radius paddingInline gap fontSize borderWidth nonOutlineBorderWidth outlineInsetWidth",
    ),
    fontWeight: numberValue,
    soft: object(fields("default accent success warning danger", paint)),
  }),
  tooltip: object({
    ...dimensions(
      "paddingBlock paddingInline fontSize lineHeight letterSpacing radius strokeWidth",
    ),
    fontWeight: numberValue,
    strokeColor: color,
  }),
  alert: object(dimensions("padding radius")),
  composer: partial({
    button: object({ ...dimensions("iconSize radius"), ...colors("ghostInk ghostIconInk") }),
    iconButton: object({ ...dimensions("radius borderWidth"), ghost: paint, ghostHover: paint }),
  }),
  message: partial({
    incoming: object({ mode: choice("prose", "flush") }),
    bubble: object(dimensions("radius borderWidth")),
    outgoing: object(dimensions("radius borderWidth")),
    footerButton: object({ ...dimensions("size iconSize radius"), ...colors("ink hoverInk") }),
  }),
  sidebar: partial({
    button: partial({
      ...dimensions("paddingBlock fontSize insetFocusWidth"),
      iconAlignment: object({ mode: choice("centerInSlot") }),
      selected: object({ weight: numberValue, fill: color }),
    }),
    leadingIcon: object({ ...dimensions("marginStart marginEnd"), strokeWidth: numberValue }, [
      "marginStart",
      "marginEnd",
    ]),
    item: object({
      ...colors("idleInk pressedFill"),
      selectedFeedback: object({ mode: choice("layered") }),
    }),
    insetEdge: object({ width: dim, color }),
  }),
  table: object({
    header: object({ ...colors("background foreground"), weight: numberValue, radius: dim }),
    grid: object({ width: dim, color }),
    paddingInline: dim,
  }),
  choices: object({
    ...colors("checkedHoverBorder questionnaireUncheckedBorder"),
    ...fields("uncheckedHoverTint uncheckedActiveTint", numberValue),
  }),
  intentBorders: object(colors("neutral accent success warning danger")),
  selection: object(colors("idleForeground selectedHoverFallback")),
  dropdown: partial({
    group: object(dimensions("gap")),
    label: object(dimensions("paddingBlock marginBlockStart marginBlockEnd")),
  }),
  secondaryPress: object({ tintMultiplier: numberValue, background: color, duration }),
  row: object(colors("pressedBackground")),
  controlFrame: partial({
    ...dimensions("defaultStroke navigationStroke"),
    plainToggleEdge: color,
  }),
  toolbar: partial({ iconGlyphSize: dim, pressedAccent: color }),
})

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
  LengthScalar: either(lengthLiteral, link, ref("CalcExpr")),
  LengthValue: adaptive(ref("LengthScalar")),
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
  IntentDefinition: object(colors("solid ink onSolid")),
  ButtonAppearance: object(
    {
      nonOutlineBorderWidth: dim,
      solidShadow: shadow,
      solidAccentShadow: shadow,
      filledClip: choice("border-box", "padding-box"),
      ...colors(
        "softFill softHoverFill ghostHoverFill ghostHoverInk ghostPressedFill outlineHoverStroke outlineHoverFill outlinePressedFill iconOnlyGhostInk",
      ),
      softShadow: shadow,
      softHoverShadow: shadow,
      pressedScale: numberValue,
      quietFocusOffset: dim,
      iconOnlySize: dim,
      iconOnlyXsSize: dim,
    },
    "nonOutlineBorderWidth solidShadow solidAccentShadow filledClip softFill softShadow softHoverFill softHoverShadow ghostHoverFill ghostHoverInk ghostPressedFill outlineHoverStroke outlineHoverFill outlinePressedFill pressedScale quietFocusOffset iconOnlySize iconOnlyXsSize iconOnlyGhostInk".split(
      " ",
    ),
  ),
  ButtonConfig: object(
    {
      appearance: ref("ButtonAppearance"),
      borderWidth: dim,
      outlineFrame: either(
        object({ mode: choice("border") }),
        object({ mode: choice("inset"), strokeWidth: dim, strokeFallback: color }),
      ),
      iconInset: either(
        object({ mode: choice("uniform") }),
        object({ mode: choice("asymmetric"), ...dimensions("xs sm default lg") }, [
          "xs",
          "default",
        ]),
      ),
    },
    ["appearance"],
  ),
  FieldConfig: object(
    {
      gutter: dim,
      focusRingWidth: dim,
      restBorderColor: color,
      focusHalo: shadow,
      frame: either(
        object({
          mode: choice("border"),
          borderWidth: dim,
          ...colors("hoverBorderColor focusBorderColor"),
        }),
        object({
          mode: choice("inset", "outer"),
          strokeWidth: dim,
          ...colors("hoverColor focusColor"),
        }),
      ),
    },
    ["restBorderColor", "focusHalo"],
  ),
  PickerConfig: object(
    {
      appearance: object(
        {
          placeholder: color,
          textRendering: choice("auto", "optimizeLegibility"),
          alternatePaddingBlock: dim,
          alternateWeight: numberValue,
        },
        ["placeholder", "textRendering", "alternatePaddingBlock", "alternateWeight"],
      ),
      gap: dim,
      largeLayout: either(
        object({ mode: choice("standard") }),
        object({ mode: choice("inset"), margin: dim }),
      ),
      frame: either(
        object({
          mode: choice("field"),
          ...colors("background hoverBackground"),
        }),
        object({
          mode: choice("border"),
          ...colors("background hoverBackground"),
          borderWidth: dim,
        }),
        object({
          mode: choice("painted"),
          ...colors("background foreground strokeColor hoverBackground hoverStrokeColor"),
          strokeWidth: dim,
          shadow,
          hoverDuration: duration,
        }),
      ),
      caret: either(
        object({ layout: choice("inline"), color }),
        object({ layout: choice("reserved"), width: dim, color }),
      ),
    },
    ["appearance"],
  ),
  CardConfig: object({
    frame: either(
      object({
        mode: choice("ring"),
        ringWidth: dim,
        shadow,
      }),
      object({
        mode: choice("raised"),
        background: color,
        foreground: color,
        strokeWidth: dim,
        strokeColor: color,
        shadow,
      }),
    ),
  }),
  ActionMenuConfig: object(
    {
      appearance: object(
        {
          scrollPaddingBlock: dim,
          scrollbarWidth: choice("auto", "thin", "none"),
          itemWhiteSpace: choice("normal", "nowrap"),
          itemPaddingEnd: dim,
          itemLineHeight: choice("normal", "1.5"),
          checkStrokeWidth: numberValue,
          checkEndSpacing: dim,
          labelWeight: numberValue,
          labelSize: dim,
          labelLineHeight: choice("normal", "1.5"),
        },
        "scrollPaddingBlock scrollbarWidth itemWhiteSpace itemPaddingEnd itemLineHeight checkStrokeWidth checkEndSpacing labelWeight labelSize labelLineHeight".split(
          " ",
        ),
      ),
      filter: adaptive(
        either(
          choice("none"),
          pattern(
            String.raw`(?:blur|brightness|contrast|opacity|saturate|grayscale|invert|sepia|hue-rotate)\([\d.]+(?:%|px|deg|rem)?\)`,
          ),
          link,
        ),
      ),
      corners: either(
        object({ mode: choice("concentric") }),
        object({ mode: choice("independent"), radius: len }),
      ),
      gutter: len,
      highlightInset: len,
      ...dimensions("rowHeight iconSize itemGutter itemPaddingBlock width maxWidth"),
      surface: either(
        object({ mode: choice("popover") }),
        object({
          mode: choice("custom"),
          ...colors(
            "background strokeColor foreground focusForeground mutedForeground highlight openParentHighlight iconColor focusIconColor arrowColor",
          ),
          shadow,
          strokeWidth: dim,
          radius: len,
        }),
      ),
      motion: either(
        object({ mode: choice("animate") }),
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
      }),
      divider: either(
        object({ layout: choice("line"), color, margin: ref("InsetValue") }),
        object({
          layout: choice("centered"),
          height: dim,
          inset: dim,
          strokeColor: color,
        }),
      ),
    },
    ["appearance"],
  ),
  Definition: either(text, link, numeric, { type: "boolean" }, list(ref("Definition"), 0), {
    type: "object",
    additionalProperties: ref("Definition"),
  }),
}

const controlSizeAppearance = object(
  {
    ...dimensions("radius controlRadius gutter gap controlText"),
    button: object(dimensions("gutter gap text radius icon"), [
      "gutter",
      "gap",
      "text",
      "radius",
      "icon",
    ]),
    field: object(dimensions("gutter gap text icon radius pickerGap pickerText"), [
      "gutter",
      "gap",
      "text",
      "icon",
      "radius",
      "pickerGap",
      "pickerText",
    ]),
  },
  ["radius", "controlRadius", "gutter", "gap", "controlText", "button", "field"],
)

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
        "background foreground card popover primary primaryForeground primaryHover primaryActive action actionHover actionActive actionForeground secondary secondaryForeground muted mutedForeground accent accentForeground border input ring controlHover selected icon controlBorder ghostForeground link field backdrop tooltip tooltipForeground contentBorder rowHover",
      ),
      ["action", "actionHover", "actionActive", "actionForeground"],
    ),
    intent: object(fields("success warning danger", ref("IntentDefinition"))),
    typography: object({
      sans: stack,
      mono: stack,
      textXs: typeSize,
      textSm: typeSize,
      body: typeSize,
      weights: object(fields("normal medium semibold", numberValue)),
      controlText: dim,
    }),
    spacing: object({ detail: len, ...dimensions("tight inline row group section display") }),
    radius: object({
      ...fields("sm control action panel popup", len),
      secondaryControls: choice("control", "action"),
      compactControls: either(
        object({ mode: choice("inherit") }),
        object({ mode: choice("explicit"), radius: len }),
      ),
    }),
    shadow: object(fields("control popup", shadow)),
    motion: object({
      ...fields("feedbackDuration rowHoverDuration", duration),
      easeFeedback: ref("EasingValue"),
    }),
    interaction: object({
      cursor: adaptive(either(choice("auto", "default", "pointer"), link)),
      ...dimensions("focusWidth focusOffset contentBorderWidth"),
    }),
    control: object({
      heights: object(dimensions("xs sm default lg")),
      gutter: dim,
      gap: dim,
      icons: object(dimensions("sm default lg")),
    }),
    components: object(
      {
        controlSizeAppearance: object(fields("xs sm default lg", controlSizeAppearance), [
          "xs",
          "sm",
          "default",
          "lg",
        ]),
        button: ref("ButtonConfig"),
        field: ref("FieldConfig"),
        picker: ref("PickerConfig"),
        card: ref("CardConfig"),
        actionMenu: ref("ActionMenuConfig"),
        ordinaryMenu: object({
          submenu: object(dimensions("offset contextOffset dropdownMinWidth")),
          itemPaddingBlock: dim,
          selectedOptionWeight: numberValue,
        }),
        tabsActive: object(
          {
            fill: color,
            shadow,
            strokeColor: color,
            strokeWidth: dim,
            weight: numberValue,
            activeWeight: numberValue,
          },
          ["fill", "shadow", "strokeColor", "strokeWidth", "weight", "activeWeight"],
        ),
        toggleAppearance: object(
          {
            compactRadius: dim,
            defaultOutlineStroke: dim,
            pressedFill: color,
            pressedInk: color,
          },
          ["compactRadius", "defaultOutlineStroke", "pressedFill", "pressedInk"],
        ),
        overlay: object(dimensions("popupRing dialogWidth")),
        choice: object({
          ...colors("border hover"),
          ...dimensions("size radioIndicator checkRadius"),
        }),
        avatar: object({
          sizes: object(dimensions("sm default lg")),
          labelSizes: object(dimensions("sm default lg")),
          tints: object(colors("first second third")),
          ...dimensions("overlap ringWidth"),
        }),
        chart: object({ ...colors("first second third fourth fifth") }),
        combobox: object({ ...colors("chipHover searchBorder") }),
        slider: object({ ...colors("track range") }),
        switch: object({ ...colors("thumb checkedThumb") }),
        scrollArea: object({ ...colors("thumb hover active") }),
        conversation: object({
          ...colors("outgoing outgoingForeground outgoingHover composerSurface"),
          ...dimensions("composerRadius composerGutter textSize leading messageWidth"),
        }),
        compact: object(dimensions("alertGap itemIcon badgeIcon badgeHeight keyHeight rowHeight"), [
          "rowHeight",
        ]),
        toolbarHeight: dim,
        sidebar: object({
          ...colors(
            "surface foreground accent accentForeground border primary primaryForeground itemForeground hover icon labelForeground",
          ),
          ...dimensions(
            "width inset borderWidth radius gutter row gap start end iconSize labelSize",
          ),
          weight: numberValue,
          shadow,
        }),
        table: object(dimensions("rowHeight sectionHeight")),
        detailAppearance,
      },
      [
        "tabsActive",
        "toggleAppearance",
        "detailAppearance",
        "controlSizeAppearance",
        "ordinaryMenu",
      ],
    ),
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

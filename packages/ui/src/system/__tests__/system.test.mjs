import assert from "node:assert/strict"
import { test } from "node:test"
import { existsSync, readFileSync } from "node:fs"
import { createRequire } from "node:module"
import { validateProfile, assertValidProfile, generateJsonSchema } from "../schema.ts"
import { resolveProfile } from "../resolve.ts"
import { translateProfile, withTokens } from "../translate.ts"

// Use Studio's declared dev dependency, keeping the UI runtime dependency-free.
const { parse } = createRequire(
  new URL("../../../../../apps/studio/package.json", import.meta.url),
)("postcss")
const read = (url) => JSON.parse(readFileSync(url, "utf8"))
const repeat = (keys, value) => Object.fromEntries(keys.split(" ").map((k) => [k, value]))
const sizes = (value) => repeat("xs sm default lg", value)
const font = { weight: 450, size: "14px", lineHeight: 1.5, family: "{typography.sans}" }
const fixture = {
  version: 1,
  id: "test",
  name: "Test",
  fonts: [],
  defs: {
    pixel: { light: { "1x": "1px", "2x": "0.5px" }, dark: { "1x": "2px", "2x": "1.5px" } },
    border: "{defs.pixel}",
  },
  color: {
    ...repeat(
      "background foreground card cardForeground popover popoverForeground primaryForeground primaryActive secondary secondaryForeground muted mutedForeground accent accentForeground destructive dangerSolid success successSolid warning warningSolid border input ring controlHover icon controlBorder action actionHover actionActive actionForeground ghostForeground link field fieldHover fieldFocus placeholder backdrop menuSurface tooltip tooltipForeground contentBorder rowHover selectionBg disabledBg disabledFg disabledBorder",
      "#fff",
    ),
    primary: { light: "#abc", dark: "#def" },
    primaryHover: { mix: ["{color.primary}", "#fff", 0.88] },
    selected: { alpha: ["{color.primary}", 0.12] },
  },
  intent: repeat(
    "neutral accent success warning danger",
    repeat("solid ink onSolid hover pressed tint highlight border", "{color.primary}"),
  ),
  typography: {
    sans: ["Example Sans", "sans-serif"],
    mono: ["monospace"],
    ...repeat("textXs textSm body", { size: "12px", lineHeight: "16px" }),
    weights: { normal: 400, medium: 500, semibold: 600 },
    controlText: "12px",
    readingWidth: "68ch",
  },
  spacing: {
    ...repeat("detail tight inline row group section", "4px"),
    display: {
      calc: {
        left: { calc: { left: "{control.heights.default}", op: "/", right: 2 } },
        op: "+",
        right: "8px",
      },
    },
  },
  radius: repeat(
    "sm md base panel control action picker field popupTrigger toggle tab navigation buttonGroup popup menu dialog",
    "8px",
  ),
  shadow: {
    ...repeat("popup menu dialog tooltip", "none"),
    control: [
      {
        inset: true,
        x: "0",
        y: "0",
        blur: "2px",
        spread: "{defs.pixel}",
        color: "{color.selected}",
      },
    ],
  },
  motion: {
    ...repeat("feedbackDuration overlayDuration rowHoverDuration", "150ms"),
    easeFeedback: "ease-out",
    easeOverlay: "cubic-bezier(0.22, 1, 0.36, 1)",
  },
  interaction: {
    cursor: "pointer",
    focusWidth: "1px",
    focusOffset: "1px",
    contentBorderWidth: "{defs.border}",
  },
  control: {
    heights: sizes("28px"),
    iconStroke: 1.5,
    icons: repeat("sm default lg", "16px"),
    gutter: "8px",
    gap: "4px",
  },
  components: {
    overlay: { border: "{color.input}", ...repeat("popupRing dialogWidth dialogGutter", "4px") },
    choice: {
      ...repeat("border hover radioSelected radioMark", "red"),
      ...repeat("radio radioIndicator radioGap check checkRadius", "8px"),
    },
    table: { rowHeight: "44px", sectionHeight: "36px" },
    button: {
      ...repeat("defaultBorderWidth borderWidth nonOutlineBorderWidth", "1px"),
      filledBackgroundClip: "padding-box",
      softDanger: { borderColor: "red", shadow: "none", backgroundClip: "border-box" },
      ...repeat("solidShadow solidAccentShadow softShadow", "none"),
      ghostHoverInkFallback: "blue",
      outlineFrame: { mode: "border" },
      iconInset: { mode: "uniform" },
      sizes: sizes(repeat("gutter gap fontSize radius labeledIconSize", "8px")),
    },
    field: {
      ...repeat("gutter gap textSize iconSize focusRingWidth", "4px"),
      restBorder: "gray",
      frame: {
        mode: "inset",
        strokeWidth: "{defs.pixel}",
        ...repeat("restColor hoverColor focusColor invalidColor", "red"),
      },
      sizes: sizes(repeat("radius gutter gap textSize iconSize", "4px")),
    },
    picker: {
      ...repeat(
        "gutter gap textSize caretWidth alternatePaddingBlock compactRadius compactFieldRadius",
        "4px",
      ),
      defaultFontWeight: 500,
      nonDefaultFontWeight: 400,
      textRendering: "auto",
      placeholderColor: "gray",
      largeLayout: { mode: "standard" },
      frame: {
        mode: "border",
        background: "white",
        hoverBackground: "gray",
        foreground: "black",
        borderColor: "black",
        borderWidth: "1px",
        shadow: "none",
      },
      caret: { layout: "inline", color: "black" },
    },
    card: {
      frame: {
        mode: "ring",
        background: "white",
        foreground: "black",
        radius: "8px",
        ringWidth: "1px",
        ringColor: "gray",
        shadow: "none",
      },
    },
    actionMenu: {
      ...repeat(
        "surface highlight strokeColor foreground focusForeground mutedForeground",
        "white",
      ),
      ...repeat(
        "highlightInset gutter padding radius ringWidth strokeWidth width minWidth maxWidth scrollPaddingBlock rowHeight itemRadius iconSize indicatorSize itemGutter itemGap",
        "8px",
      ),
      shadow: "none",
      filter: "none",
      scrollbarWidth: "auto",
      motion: { mode: "animate", duration: "150ms" },
      submenu: { alignment: "default", shadow: "none", overlap: "0px" },
      label: { layout: "standard", height: "auto", paddingBlock: "4px", font },
      divider: { layout: "line", height: "1px", color: "gray", margin: "4px" },
      item: {
        paddingBlock: "4px",
        paddingEnd: "8px",
        font,
        whiteSpace: "nowrap",
        arrow: { color: "black", openColor: "white" },
        check: { strokeWidth: 2, marginEnd: "2px" },
        ...repeat(
          "disabledColor iconColor focusIconColor openParentHighlight destructiveColor destructiveHighlight",
          "black",
        ),
      },
    },
  },
}
test("complete profile and checked-in editor schema", () => {
  assert.deepEqual(validateProfile(fixture), { ok: true, errors: [] })
  assert.deepEqual(generateJsonSchema(), read(new URL("../profile.schema.json", import.meta.url)))
})
for (const [description, change] of Object.entries({
  missing: (p) => delete p.color.card,
  unknown: (p) => (p.components.field.sizes.lg.extra = true),
  unused: (p) => (p.defs.extra = "red"),
  dangling: (p) => (p.color.card = "{color.missing}"),
  inherited: (p) => (p.color.card = "{color.constructor}"),
  cycle: (p) => (p.color.card = { alpha: ["{color.card}", 0.5] }),
  indirect: (p) => (p.defs.pixel = "{defs.border}"),
  mixed: (p) => (p.components.field.frame.borderColor = "red"),
  layout: (p) => (p.components.picker.caret.layout = "reserved"),
  alignment: (p) => (p.components.actionMenu.submenu.alignment = "bad"),
  partialScheme: (p) => (p.color.card = { light: "white" }),
  partialDpi: (p) => (p.radius.sm = { "1x": "1px" }),
  weight: (p) => (p.color.card = { mix: ["red", "black", 1.1] }),
  alpha: (p) => (p.color.card = { alpha: ["red", -1] }),
  operator: (p) => (p.spacing.display.calc.op = "%"),
  colorPointsToLength: (p) => (p.color.primary = "{radius.base}"),
  colorPointsToCursor: (p) => (p.color.primary = "{interaction.cursor}"),
  colorFromDef: (p) => (p.color.primary = "{defs.border}"),
  colorIsLength: (p) => (p.color.primary = "12px"),
  colorInShadow: (p) => (p.shadow.control[0].color = "{radius.base}"),
  dimensionIsDuration: (p) => (p.spacing.row = "{motion.feedbackDuration}"),
  invalidAdaptiveBranch: (p) => (p.color.primary.dark = { "1x": "#000", "2x": "1px" }),
  colorAsNumber: (p) => (p.typography.weights.normal = "{color.primary}"),
  durationIsColor: (p) => (p.motion.feedbackDuration = "{color.primary}"),
  badTimingFunction: (p) => (p.motion.easeFeedback = "cubic-bezier(1.2, 0, 0.5, 1)"),
  timingFunctionList: (p) => (p.motion.easeOverlay = "ease, linear"),
  wrongTarget: (p) => (p.color.card = "{components}"),
  badShadow: (p) => (p.shadow.control[0].inset = 1),
  badDef: (p) => (p.defs.pixel = { light: "1px" }),
  ...Object.fromEntries(
    [
      "var(--x)",
      "light-dark(a,b)",
      "color-mix(x)",
      "red;",
      "a{",
      "b}",
      "/*",
      "!important",
      "</style>",
      "calc(1px + 2px)",
    ].map((s) => [s, (p) => (p.color.card = s)]),
  ),
})) {
  test("rejects " + description, () => {
    const input = structuredClone(fixture)
    change(input)
    assert.equal(validateProfile(input).ok, false)
    assert.throws(() => assertValidProfile(input), TypeError)
    assert.throws(() => translateProfile(input), TypeError)
  })
}
test("quadrants resolve links, expressions, stacks, fonts and shadows", () => {
  const r = resolveProfile(fixture)
  for (const [scheme, dpi, width] of [
    ["light", "1x", "1px"],
    ["light", "2x", "0.5px"],
    ["dark", "1x", "2px"],
    ["dark", "2x", "1.5px"],
  ]) {
    const q = r[scheme][dpi]
    const primary = scheme === "light" ? "#abc" : "#def"
    assert.equal(q.interaction.contentBorderWidth, width)
    assert.equal(q.color.primaryHover, `color-mix(in oklab, ${primary} 88%, #fff)`)
    assert.equal(
      q.shadow.control,
      `inset 0 0 2px ${width} color-mix(in oklab, ${primary} 12%, transparent)`,
    )
    assert.equal(q.spacing.display, "calc((28px / 2) + 8px)")
    assert.equal(q.components.actionMenu.item.font, '450 14px/1.5 "Example Sans", sans-serif')
  }
})
test("immutable override replaces expressions, arrays, adaptive and tagged branches", () => {
  const original = structuredClone(fixture)
  const patch = withTokens(fixture, {
    color: { primary: { "1x": "blue", "2x": "red" }, selected: { mix: ["black", "white", 0.4] } },
    typography: { sans: ["Arial"] },
    components: {
      actionMenu: {
        divider: {
          layout: "centered",
          height: "4px",
          inset: "2px",
          strokeColor: "red",
          margin: "0px",
        },
      },
      button: { outlineFrame: { mode: "inset", strokeWidth: "1px", strokeFallback: "red" } },
    },
  })
  assert.deepEqual(fixture, original)
  assert.deepEqual(patch.typography.sans, ["Arial"])
  assert.deepEqual(patch.color.primary, { "1x": "blue", "2x": "red" })
  assert.equal("alpha" in patch.color.selected, false)
  assert.equal("color" in patch.components.actionMenu.divider, false)
  assert.match(translateProfile(patch), /var\(--outline-color\)/)
  assert.throws(() => withTokens(fixture, { color: { primary: { light: "bad" } } }))
})
test("reports source and target for a cross-category reference", () => {
  const input = structuredClone(fixture)
  input.color.primary = "{defs.border}"
  assert.match(validateProfile(input).errors[0].path, /color.primary.*defs.border.*defs.pixel/)
})
test("JSON overrides propagate through public links and component slots", () => {
  const profile = withTokens(fixture, {
    color: { primary: "#123456", input: "#123456" },
    motion: { easeFeedback: "linear" },
    components: { choice: { radioSelected: "{color.primary}" }, table: { rowHeight: "51px" } },
  })
  const css = translateProfile(profile)
  assert.match(css, /--_intent-success-solid: #123456;/)
  assert.match(css, /--ui-overlay-border: #123456;/)
  assert.match(css, /--ui-radio-selected: #123456;/)
  assert.match(css, /--ui-row-height: 51px;/)
  assert.match(css, /--ui-ease-feedback: linear;/)
  assert.match(css, /--ui-ease-overlay: cubic-bezier/)
  assert.match(css, /@media \(prefers-reduced-motion: reduce\)[\s\S]+--ui-feedback-duration: 0ms;/)
  assert.match(css, /:is\(input, textarea\).ui-field-text:read-write/)
  assert.match(css, /data-starting-style/)
  assert.doesNotMatch(css, /animation: (enter|exit)/)
})
function checkCss(profile) {
  const root = translateProfile(profile)
  const scoped = translateProfile(profile, { scope: "sample" })
  for (const css of [root, scoped]) {
    assert.deepEqual(
      parse(css).nodes.map((n) => n.params),
      ["theme, base, components, amenus, states, utilities", "amenus"],
    )
    assert.doesNotMatch(css, /undefined|\{defs\.|--defs-/)
    for (const hook of [
      "ui-card",
      "ui-button",
      "ui-entry",
      "ui-picker",
      "ui-action-menu",
      "ui-menu-check",
    ])
      assert.ok(css.includes("." + hook))
  }
  assert.match(root, /:root \{/)
  assert.ok(
    scoped.includes(
      '@scope (.dark:not(.light)) to (.light, :is(.system, [data-color-scheme="system"]))',
    ),
  )
  assert.ok(
    scoped.includes(':where(:scope)[data-design-system="sample"], [data-design-system="sample"]'),
  )
  assert.ok(scoped.includes("@media (prefers-color-scheme: dark)"))
  assert.ok(scoped.includes(":scope.light, .light"))
  assert.ok(scoped.includes(':scope[data-design-system="sample"] {'))
  assert.doesNotMatch(scoped, /:root/)
  return scoped
}
test("CSS is scoped, layered and uses scheme and retina variants", () => {
  const css = checkCss(fixture)
  assert.match(css, /--primary: light-dark\(#abc, #def\)/)
  assert.match(css, /@media \(min-resolution: 2dppx\)/)
  assert.match(css, /--ui-content-border-width: 1.5px/)
  assert.match(css, /outline: none;\s*outline-offset: 0;/)
  assert.doesNotMatch(css, /--picker-edge/)
  assert.throws(() => translateProfile(fixture, { scope: "" }))
})
for (const id of ["neutral", "linear"]) {
  const file = new URL("../profiles/" + id + ".json", import.meta.url)
  if (existsSync(file))
    test(id + " profile", () => {
      const profile = read(file)
      assertValidProfile(profile)
      const css = checkCss(profile)
      if (id === "linear") {
        assert.match(css, /--picker-edge/)
        assert.match(css, /outline-offset: calc\(-1 \* var\(--_ui-card-frame-stroke-width\)/)
        assert.match(css, /data-starting-style/)
        // Action menu list spacing must stay scoped to .ui-action-menu so Select lists keep 28px/4px roles.
        assert.match(css, /--ui-menu-row: 28px;/)
        assert.match(css, /--ui-menu-padding: 4px;/)
        assert.match(
          css,
          /\.ui-action-menu\s*\{[\s\S]*--ui-menu-row: var\(--_ui-action-menu-row-height\);/,
        )
        // Painted picker invalid state keeps transparent border (only box-shadow ring).
        assert.doesNotMatch(
          css,
          /\.ui-picker\s*\{\s*&:focus-visible[\s\S]*&\[aria-invalid="true"\][^}]*border-color:/,
        )
      }
      if (id === "neutral") {
        // Labeled button gap and fontSize overrides stay scoped to :not(.ui-control-icon).
        assert.match(
          css,
          /\.ui-button\.ui-control-sm\s*\{\s*--ui-control-gutter:[^}]*&:not\(\.ui-control-icon\)\s*\{\s*--ui-control-gap:/,
        )
      }
    })
}

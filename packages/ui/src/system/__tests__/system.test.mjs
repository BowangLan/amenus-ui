import assert from "node:assert/strict"
import { test } from "node:test"
import { existsSync, readFileSync } from "node:fs"
import { createRequire } from "node:module"
import { validateProfile, assertValidProfile, generateJsonSchema } from "../schema.ts"
import { resolveProfile } from "../resolve.ts"
import { resolveRadii } from "../policies.ts"
import { translateProfile, withTokens } from "../translate.ts"

// Use Studio's declared dev dependency, keeping the UI runtime dependency-free.
const { parse } = createRequire(
  new URL("../../../../../apps/studio/package.json", import.meta.url),
)("postcss")
const read = (url) => JSON.parse(readFileSync(url, "utf8"))
const repeat = (keys, value) => Object.fromEntries(keys.split(" ").map((k) => [k, value]))
const sizes = (value) => repeat("xs sm default lg", value)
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
      "background foreground card popover primaryForeground primaryActive secondary secondaryForeground muted mutedForeground accent accentForeground border input ring controlHover icon controlBorder ghostForeground link field backdrop tooltip tooltipForeground contentBorder rowHover",
      "#fff",
    ),
    primary: { light: "#abc", dark: "#def" },
    primaryHover: { mix: ["{color.primary}", "#fff", 0.88] },
    selected: { alpha: ["{color.primary}", 0.12] },
  },
  intent: {
    success: { solid: "{color.primary}", ink: "{color.primary}", onSolid: "#001609" },
    warning: { solid: "{color.primary}", ink: "{color.primary}", onSolid: "#171000" },
    danger: { solid: "{color.primary}", ink: "{color.primary}", onSolid: "white" },
  },
  typography: {
    sans: ["Example Sans", "sans-serif"],
    mono: ["monospace"],
    ...repeat("textXs textSm body", { size: "12px", lineHeight: "16px" }),
    weights: { normal: 400, medium: 500, semibold: 600 },
    controlText: "12px",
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
  radius: {
    ...repeat("sm control action panel popup", "8px"),
    secondaryControls: "control",
    compactControls: { mode: "inherit" },
  },
  shadow: {
    popup: "none",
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
    ...repeat("feedbackDuration rowHoverDuration", "150ms"),
    easeFeedback: "ease-out",
  },
  interaction: {
    cursor: "pointer",
    focusWidth: "1px",
    focusOffset: "1px",
    contentBorderWidth: "{defs.border}",
  },
  control: {
    heights: sizes("28px"),
    icons: repeat("sm default lg", "16px"),
    gutter: "8px",
    gap: "4px",
  },
  components: {
    overlay: { popupRing: "1px", dialogWidth: "384px" },
    choice: {
      ...repeat("border hover", "red"),
      ...repeat("size radioIndicator checkRadius", "8px"),
    },
    avatar: {
      sizes: repeat("sm default lg", "24px"),
      labelSizes: repeat("sm default lg", "12px"),
      tints: repeat("first second third", "#fff"),
      overlap: "6px",
      ringWidth: "2px",
    },
    chart: { ...repeat("first second third fourth fifth", "black") },
    combobox: { ...repeat("chipHover searchBorder", "black") },
    slider: { ...repeat("track range", "black") },
    switch: { ...repeat("thumb checkedThumb", "black") },
    scrollArea: { ...repeat("thumb hover active", "black") },
    conversation: {
      ...repeat("outgoing outgoingForeground outgoingHover composerSurface", "black"),
      ...repeat("composerRadius composerGutter textSize leading messageWidth", "12px"),
    },
    compact: { ...repeat("alertGap itemIcon badgeIcon badgeHeight keyHeight", "12px") },
    toolbarHeight: "44px",
    sidebar: {
      ...repeat(
        "surface foreground accent accentForeground border primary primaryForeground itemForeground hover icon labelForeground",
        "black",
      ),
      ...repeat(
        "width inset borderWidth radius gutter row gap start end iconSize labelSize",
        "12px",
      ),
      weight: 500,
      shadow: "none",
    },
    table: { rowHeight: "44px", sectionHeight: "36px" },
    button: {
      borderWidth: "1px",
      outlineFrame: { mode: "border" },
      iconInset: { mode: "uniform" },
    },
    field: {
      gutter: "8px",
      focusRingWidth: "1px",
      frame: {
        mode: "inset",
        strokeWidth: "{defs.pixel}",
        ...repeat("hoverColor focusColor", "red"),
      },
    },
    picker: {
      gap: "8px",
      largeLayout: { mode: "standard" },
      frame: {
        mode: "border",
        background: "white",
        hoverBackground: "gray",
        borderWidth: "1px",
      },
      caret: { layout: "inline", color: "black" },
    },
    card: {
      frame: {
        mode: "ring",
        ringWidth: "1px",
        shadow: "none",
      },
    },
    actionMenu: {
      corners: { mode: "concentric" },
      filter: "none",
      ...repeat(
        "gutter highlightInset rowHeight iconSize itemGutter itemPaddingBlock width maxWidth",
        "8px",
      ),
      surface: { mode: "popover" },
      motion: { mode: "animate" },
      submenu: { alignment: "default", shadow: "none", overlap: "0px" },
      label: { layout: "standard", height: "auto", paddingBlock: "4px" },
      divider: { layout: "line", color: "gray", margin: "4px" },
    },
  },
}
test("complete profile and checked-in editor schema", () => {
  assert.deepEqual(validateProfile(fixture), { ok: true, errors: [] })
  assert.deepEqual(generateJsonSchema(), read(new URL("../profile.schema.json", import.meta.url)))
})
for (const [description, change] of Object.entries({
  missing: (p) => delete p.color.card,
  unknown: (p) => (p.components.field.extra = true),
  unused: (p) => (p.defs.extra = "red"),
  dangling: (p) => (p.color.card = "{color.missing}"),
  inherited: (p) => (p.color.card = "{color.constructor}"),
  cycle: (p) => (p.color.card = { alpha: ["{color.card}", 0.5] }),
  indirect: (p) => (p.defs.pixel = "{defs.border}"),
  mixed: (p) => (p.components.field.frame.hoverBorderColor = "red"),
  layout: (p) => (p.components.picker.caret.layout = "reserved"),
  alignment: (p) => (p.components.actionMenu.submenu.alignment = "bad"),
  gutterKeyword: (p) => (p.components.actionMenu.gutter = "auto"),
  insetKeyword: (p) => (p.components.actionMenu.highlightInset = "none"),
  detailKeyword: (p) => (p.spacing.detail = "fit-content"),
  secondaryControls: (p) => (p.radius.secondaryControls = "panel"),
  actionMenuCornersMissingRadius: (p) =>
    (p.components.actionMenu.corners = { mode: "independent" }),
  actionMenuCornersExtraField: (p) =>
    (p.components.actionMenu.corners = { mode: "concentric", radius: "8px" }),
  actionMenuCornersKeywordRadius: (p) =>
    (p.components.actionMenu.corners = { mode: "independent", radius: "none" }),
  compactControlsMissing: (p) => (p.radius.compactControls = { mode: "explicit" }),
  compactControlsExtra: (p) => (p.radius.compactControls = { mode: "inherit", radius: "6px" }),
  compactControlsKeyword: (p) => (p.radius.compactControls = { mode: "explicit", radius: "auto" }),
  radiusKeyword: (p) => (p.radius.control = "max-content"),
  partialScheme: (p) => (p.color.card = { light: "white" }),
  partialDpi: (p) => (p.radius.sm = { "1x": "1px" }),
  weight: (p) => (p.color.card = { mix: ["red", "black", 1.1] }),
  alpha: (p) => (p.color.card = { alpha: ["red", -1] }),
  operator: (p) => (p.spacing.display.calc.op = "%"),
  colorPointsToLength: (p) => (p.color.primary = "{radius.control}"),
  colorPointsToCursor: (p) => (p.color.primary = "{interaction.cursor}"),
  colorFromDef: (p) => (p.color.primary = "{defs.border}"),
  colorIsLength: (p) => (p.color.primary = "12px"),
  colorInShadow: (p) => (p.shadow.control[0].color = "{radius.control}"),
  dimensionIsDuration: (p) => (p.spacing.row = "{motion.feedbackDuration}"),
  invalidAdaptiveBranch: (p) => (p.color.primary.dark = { "1x": "#000", "2x": "1px" }),
  colorAsNumber: (p) => (p.typography.weights.normal = "{color.primary}"),
  durationIsColor: (p) => (p.motion.feedbackDuration = "{color.primary}"),
  badTimingFunction: (p) => (p.motion.easeFeedback = "cubic-bezier(1.2, 0, 0.5, 1)"),
  timingFunctionList: (p) => (p.motion.easeFeedback = "ease, linear"),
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
test("quadrants resolve links, expressions, stacks and shadows", () => {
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
    assert.equal(q.typography.sans, '"Example Sans", sans-serif')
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
test("withTokens switches policies in both directions and merges non-union tags", () => {
  const linearProfile = read(new URL("../profiles/linear.json", import.meta.url))
  assert.throws(
    () =>
      withTokens(linearProfile, { components: { actionMenu: { surface: { radius: "auto" } } } }),
    /radius/,
  )
  const neutralLike = withTokens(linearProfile, {
    radius: {
      compactControls: { mode: "inherit" },
    },
    components: {
      actionMenu: {
        corners: { mode: "concentric" },
        label: { layout: "standard" },
        submenu: { alignment: "default" },
      },
    },
  })
  assert.deepEqual(neutralLike.components.actionMenu.corners, { mode: "concentric" })
  assert.deepEqual(neutralLike.radius.compactControls, { mode: "inherit" })
  assert.equal(neutralLike.components.actionMenu.label.layout, "standard")
  assert.equal(neutralLike.components.actionMenu.label.height, "30px")
  assert.equal(neutralLike.components.actionMenu.label.paddingBlock, "8px")
  assert.equal(neutralLike.components.actionMenu.submenu.alignment, "default")
  assert.equal(neutralLike.components.actionMenu.submenu.overlap, "2px")
  assert.equal(linearProfile.components.actionMenu.corners.mode, "independent")

  const adaptive = withTokens(fixture, {
    components: {
      actionMenu: {
        corners: {
          mode: "independent",
          radius: { light: "7px", dark: { "1x": "8px", "2x": "6px" } },
        },
      },
    },
    radius: { compactControls: { mode: "explicit", radius: { "1x": "6px", "2x": "5px" } } },
  })
  const resolved = resolveProfile(adaptive)
  assert.equal(resolveRadii(resolved.light["1x"]).actionMenuItem, "7px")
  assert.equal(resolveRadii(resolved.dark["1x"]).actionMenuItem, "8px")
  assert.equal(resolveRadii(resolved.dark["2x"]).actionMenuItem, "6px")
  assert.equal(resolveRadii(resolved.light["1x"]).compactField, "6px")
  assert.equal(resolveRadii(resolved.light["2x"]).compactField, "5px")
  assert.equal(resolveRadii(resolved.light["1x"]).compactToggle, "6px")

  // Unequal gutter and highlightInset clamp concentric subtraction to max(gutter, highlightInset).
  const unequal = withTokens(fixture, {
    radius: { popup: "12px" },
    components: { actionMenu: { gutter: "6px", highlightInset: "4px" } },
  })
  assert.equal(
    resolveRadii(resolveProfile(unequal).light["1x"]).actionMenuItem,
    "max(2px, calc(12px - max(6px, 4px)))",
  )
})

test("JSON overrides propagate through derived intents, radii and component slots", () => {
  const profile = withTokens(fixture, {
    color: { primary: "#123456", input: "#123456" },
    radius: {
      action: "9999px",
      secondaryControls: "action",
      compactControls: { mode: "explicit", radius: "6px" },
    },
    motion: { easeFeedback: "linear" },
    components: {
      actionMenu: { corners: { mode: "independent", radius: "7px" } },
      choice: { size: "16px" },
      table: { rowHeight: "51px" },
    },
  })
  const css = translateProfile(profile)
  assert.match(css, /--_intent-success-solid: #123456;/)
  assert.match(css, /--success-hover: color-mix\(in oklab, #123456 92%, #fff\);/)
  assert.match(css, /--danger-hover: color-mix\(in oklab, #123456 92%, #000\);/)
  assert.match(css, /--ui-toggle-radius: 9999px;/)
  assert.match(css, /--ui-tab-radius: 9999px;/)
  assert.match(css, /--_menu-item-radius: 7px;/)
  assert.match(css, /--_compact-field-radius: 6px;/)
  // Compact toggles stay unset when secondaryControls === "action".
  assert.doesNotMatch(css, /--_compact-toggle-radius:/)
  assert.doesNotMatch(css, /\.ui-toggle\.ui-control-sm/)
  assert.match(css, /--ui-overlay-border: #123456;/)
  assert.match(css, /--ui-radio-selected: #123456;/)
  assert.match(css, /--ui-radio: 16px;/)
  assert.match(css, /--ui-check: 16px;/)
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
    // Guard against CSS custom property self-cycles (--foo: var(--foo)).
    assert.doesNotMatch(css, /(--[\w-]+)\s*:\s*var\(\s*\1\s*\)/)
    for (const hook of [
      "ui-card",
      "ui-button",
      "ui-entry",
      "ui-picker",
      "ui-action-menu",
      "ui-menu-item",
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
function findDecls(css, selectorChain) {
  const decls = new Map()
  const root = parse(css)
  const chain = (node) => {
    const selectors = []
    for (let cur = node; cur; cur = cur.parent) {
      if (cur.type === "rule") selectors.unshift(cur.selector.replace(/\s+/g, " ").trim())
    }
    return selectors
  }
  root.walkRules((rule) => {
    const selectors = chain(rule)
    const offset = selectors.length - selectorChain.length
    if (offset < 0) return
    if (selectorChain.every((sel, i) => selectors[offset + i] === sel)) {
      for (const child of rule.nodes ?? []) {
        if (child.type === "decl") decls.set(child.prop, child.value.trim())
      }
    }
  })
  return decls
}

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
        assert.equal(findDecls(css, ['[data-design-system="sample"]']).get("--ui-menu-row"), "28px")
        assert.equal(
          findDecls(css, ['[data-design-system="sample"]']).get("--ui-menu-padding"),
          "4px",
        )
        assert.equal(
          findDecls(css, [".ui-action-menu"]).get("--ui-menu-row"),
          "var(--_ui-action-menu-row-height)",
        )
        // Painted picker invalid state keeps transparent border (only box-shadow ring).
        assert.equal(
          findDecls(css, [
            ".ui-picker",
            '&[aria-invalid="true"], &:has(> [aria-invalid="true"])',
          ]).has("border-color"),
          false,
        )
      }
      if (id === "neutral") {
        // Labeled button gap and fontSize overrides stay scoped to :not(.ui-control-icon).
        const labeledSm = findDecls(css, [".ui-button.ui-control-sm", "&:not(.ui-control-icon)"])
        assert.ok(labeledSm.has("--ui-control-gap"))
        assert.ok(labeledSm.has("--ui-control-text"))
      }
    })
}

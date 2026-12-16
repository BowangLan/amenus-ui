import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import { test } from "node:test"
import { compileProfile, darkScope, systemScope } from "./profile-compiler.mts"
import { fieldsFile, fieldTypes } from "./profile-types.mjs"

const sample = { id: "sample", name: "Sample", tokens: { standard: { "--ui-icon": "1rem" } } }

test("the TypeScript fields and preset choices match the shared recipes", () => {
  assert.equal(readFileSync(fieldsFile, "utf8"), fieldTypes(), "Run pnpm profiles:types")
})

test("each density and scheme is scoped independently", () => {
  const css = compileProfile({
    ...sample,
    tokens: {
      standard: { "--surface": "light-dark(white, black)" },
      dark: { "--edge": "var(--surface)" },
      retina: { "--edge": "0.5px" },
      retinaDark: { "--edge": "1px" },
    },
  })
  assert.match(css, /\[data-design-system="sample"\] \{\s*--surface: light-dark\(white, black\)/)
  assert.ok(css.includes(`@scope ${darkScope}`))
  assert.ok(css.includes(`@scope ${systemScope}`))
  assert.match(
    css,
    /:where\(:scope\)\[data-design-system="sample"\], \[data-design-system="sample"\] \{\s*--edge: var\(--surface\)/,
  )
  const sections = css
    .split('@scope ([data-design-system="sample"])')[0]
    .split("@media (min-resolution: 2dppx)")
  assert.equal(sections.length, 3)
  assert.match(sections[1], /\] \{\s*--edge: 0.5px/)
  assert.ok(sections[2].includes(`@scope ${darkScope}`))
  assert.match(sections[2], /\] \{\s*--edge: 1px/)
  assert.doesNotMatch(css, /@layer components/)
})

test("component presets compose across arbitrary profile IDs without global effects", () => {
  const components = {
    picker: {
      frame: "painted",
      background: "white",
      strokeColor: "black",
      strokeWidth: "2px",
      shadow: "none",
      duration: "75ms",
    },
    sidebar: { item: { selectedFeedback: "layered" } },
    button: { labeled: { sizes: { sm: { iconSize: "11px" } } } },
    actionMenu: { strokeWidth: "2px", strokeColor: "black", submenu: { alignment: "firstRow" } },
  }
  const css = compileProfile({ ...sample, components })
  assert.match(css, /@scope \(\[data-design-system="sample"\]\) to \(\[data-design-system\]\)/)
  assert.match(css, /@layer components \{\s*:scope/)
  assert.match(css, /native-select-wrapper.*::after.*inset: 2px/)
  assert.match(css, /linear-gradient\(var\(--accent\), var\(--accent\)\)/)
  assert.match(css, /--control-icon: 11px/)
  assert.match(css, /top: calc\(-1 \* \(var\(--ui-menu-gutter\) \+ 2px\)\)/)
  assert.doesNotMatch(css, /--ui-control-gap|\$|undefined/)
  const neutral = compileProfile({ ...sample, id: "neutral", components })
  assert.ok(
    neutral.includes(
      '@scope (:root:not([data-design-system]), [data-design-system="neutral"]) to ([data-design-system])',
    ),
  )
  assert.match(neutral, /:where\(:root, \[data-design-system\]\)/)
})

test("invalid fields, incomplete presets and raw CSS fail at compilation", () => {
  for (const patch of [
    { tokens: { standard: { "--ui-control-leading": "normal" } } },
    { tokens: { dark: { "--leading-normal": "1" } } },
    { tokens: { retina: { "--ui-field-leading": "20px" } } },
    { components: { badge: { lineHeight: "1.2" } } },
    { rawCss: "body {}" },
    { tokens: { high: {} } },
    { tokens: { standard: { "--edge": "0; color: red" } } },
    { components: { button: { unknown: "a" } } },
    { components: { picker: { frame: "other" } } },
    { components: { picker: { frame: "painted" } } },
    { components: { field: { strokeWidth: "1px" } } },
    { components: { ".ui-button": { width: "1px" } } },
  ])
    assert.throws(() => compileProfile({ ...sample, ...patch }))
})

test("scoped controls expose one icon stroke, inset and outer field recipe", () => {
  const css = compileProfile({
    ...sample,
    components: {
      field: { frame: "outer", strokeWidth: "1px", focusHalo: "0 0 0 4px var(--ring)" },
      controlFrame: { iconInset: { xs: "4px", sm: "6px", default: "8px", lg: "10px" } },
      actionMenu: { item: { checkStrokeWidth: "2.25" } },
      sidebar: { leadingIcon: { strokeWidth: "1.75" } },
      switch: { thumbTransition: "150ms ease-out" },
    },
  })
  assert.match(css, /0 0 0 1px var\(--ui-field-focus\), 0 0 0 4px var\(--ring\)/)
  assert.match(css, /--ui-icon-stroke: 1.75/)
  assert.match(css, /--ui-icon-stroke: 2.25/)
  assert.match(css, /transition: translate 150ms ease-out/)
  assert.equal((css.match(/padding-inline-(?:start|end):/g) ?? []).length, 8)
  assert.throws(
    () =>
      compileProfile({ ...sample, components: { field: { frame: "outer", strokeWidth: "1px" } } }),
    /focusHalo/,
  )
})

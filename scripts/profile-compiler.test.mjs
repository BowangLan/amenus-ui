import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import { test } from "node:test"
import { compileProfile } from "./profile-compiler.mts"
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
  assert.match(css, /\]\.dark \{\s*--edge: var\(--surface\)/)
  const sections = css.split("@media (min-resolution: 2dppx)")
  assert.equal(sections.length, 3)
  assert.match(sections[1], /\] \{\s*--edge: 0.5px/)
  assert.match(sections[2], /\]\.dark \{\s*--edge: 1px/)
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
  assert.match(css, /@layer components \{\s*\[data-design-system="sample"\]/)
  assert.match(css, /native-select-wrapper.*::after.*inset: 2px/)
  assert.match(css, /linear-gradient\(var\(--accent\), var\(--accent\)\)/)
  assert.match(css, /--control-icon: 11px/)
  assert.match(css, /top: calc\(-1 \* \(var\(--ui-menu-gutter\) \+ 2px\)\)/)
  assert.doesNotMatch(css, /--ui-control-gap|\$|undefined/)
  const neutral = compileProfile({ ...sample, id: "neutral", components })
  assert.match(neutral, /:not\(\[data-design-system\]:not\(\[data-design-system="neutral"\]\) \*\)/)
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

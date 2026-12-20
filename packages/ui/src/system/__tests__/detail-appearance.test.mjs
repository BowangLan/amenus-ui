import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import test from "node:test"
import { validateProfile } from "../schema.ts"
import { translateProfile, withTokens } from "../translate.ts"

const profile = (id) =>
  JSON.parse(readFileSync(new URL(`../profiles/${id}.json`, import.meta.url), "utf8"))

test("detail styles select known component parts and states inside the active profile", () => {
  const css = translateProfile(profile("chatgpt"), { scope: "account-a" })
  assert.match(css, /@scope \(\[data-design-system="account-a"\]\) to \(\[data-design-system\]\)/)
  assert.match(css, /--_detail-switch-default-track-height: 19px;/)
  assert.match(
    css,
    /\.ui-switch\[data-size="default"\] \{ --_switch-track: var\(--_detail-switch-default-track-height\);/,
  )
  assert.match(
    css,
    /\.ui-switch\[data-disabled\]\[data-checked\] \{ background-color: var\(--_detail-switch-disabled-checked-track\);/,
  )
  assert.match(
    css,
    /@media \(prefers-reduced-motion: no-preference\) \{\s*\.ui-switch \{ transition: background-color/,
  )
  assert.match(css, /--_detail-message-bubble-radius: 22px;/)
  assert.match(
    css,
    /\.ui-bubble-content \{\s*--ui-bubble-radius: var\(--_detail-message-bubble-radius\);/,
  )
  assert.doesNotMatch(css, /\.ui-incoming[^{]*\{[^}]*background: transparent/)
  assert.match(
    css,
    /\.ui-badge\.ui-outline \{ box-shadow: inset 0 0 0 var\(--_detail-badge-outline-inset-width\)/,
  )
})

test("choice, table, badge, and message styles can vary independently without profile-name rules", () => {
  const notion = profile("notion")
  const css = translateProfile(
    withTokens(notion, {
      id: "acme",
      components: {
        detailAppearance: {
          table: { grid: { color: { light: "#abc", dark: { "1x": "#123", "2x": "#456" } } } },
        },
      },
    }),
    { scope: "renamed" },
  )
  assert.match(css, /--_detail-table-grid-color: light-dark\(#abc, #123\);/)
  assert.match(css, /--_detail-table-grid-color: light-dark\(#abc, #456\);/)
  assert.match(css, /border-inline-end-width: var\(--_detail-table-grid-width\)/)
  assert.match(
    css,
    /\.ui-choice-indicator \{ border-color: var\(--_detail-choices-questionnaire-unchecked-border\);/,
  )
  assert.match(css, /\.ui-badge\.ui-soft\.ui-danger \{/)
  assert.doesNotMatch(css, /\.ui-incoming[^{]*\{[^}]*background: transparent/)
  assert.doesNotMatch(css, /data-design-system="notion"/)
})

test("component styles reject arbitrary selectors and malformed state values", () => {
  const p = profile("chatgpt")
  p.components.detailAppearance.switch.trackMotion.easing = "url(https://example.com)"
  assert.equal(validateProfile(p).ok, false)
  p.components.detailAppearance.switch.trackMotion.easing = "linear"
  p.components.detailAppearance.badge.selector = ".arbitrary-selector"
  assert.equal(validateProfile(p).ok, false)
})

test("named compact rows keep their legacy height independently of buttons and ActionMenu", () => {
  for (const [id, row] of Object.entries({
    chatgpt: 36,
    cult: 32,
    luma: 32,
    notion: 30,
    vercel: 32,
  })) {
    const profile = JSON.parse(readFileSync(new URL(`../profiles/${id}.json`, import.meta.url)))
    assert.match(translateProfile(profile), new RegExp(`--ui-menu-row: ${row}px;`), id)
  }
})

test("table rows and shared section headers retain their profile heights", () => {
  for (const [id, row, section] of [
    ["chatgpt", 52, 40],
    ["luma", 52, 40],
    ["notion", 37, 36],
    ["neutral", 44, 36],
  ]) {
    const css = translateProfile(profile(id), { scope: id })
    assert.ok(css.includes(`--ui-row-height: ${row}px;`), id + " table rows")
    assert.ok(css.includes(`--ui-section-height: ${section}px;`), id + " section headers")
  }
})

test("Notion selection and dropdown group / label treatments are scoped to their parts", () => {
  const notion = profile("notion")
  assert.equal(validateProfile(notion).ok, true)
  const css = translateProfile(notion, { scope: "custom" })
  assert.match(
    css,
    /:is\(\.ui-tab, \.ui-toggle\):not\(\[data-active\], \[aria-pressed="true"\]\) \{ color: var\(--_detail-selection-idle-foreground\);/,
  )
  assert.match(
    css,
    /:is\(\.ui-tab\[data-active\], \.ui-toggle\[aria-pressed="true"\]\):hover \{ background-color: var\(--intent-highlight, var\(--_detail-selection-selected-hover-fallback\)\);/,
  )
  assert.match(
    css,
    /\[data-slot="dropdown-menu-group"\] \{ display: flex; flex-direction: column; row-gap: var\(--_detail-dropdown-group-gap\);/,
  )
  assert.match(
    css,
    /\[data-slot="dropdown-menu-label"\] \{ padding-block: var\(--_detail-dropdown-label-padding-block\); margin-block-start: var\(--_detail-dropdown-label-margin-block-start\); margin-block-end: var\(--_detail-dropdown-label-margin-block-end\);/,
  )
  assert.doesNotMatch(translateProfile(profile("neutral")), /--_detail-(selection|dropdown)-/)
  notion.components.detailAppearance.dropdown.label.marginBlockEnd = "8px; color: red"
  assert.equal(validateProfile(notion).ok, false)
})

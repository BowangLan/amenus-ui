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
  assert.match(css, /\.ui-incoming > \.ui-bubble-content \{ width: 100%; padding: 0;/)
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
  assert.match(
    css,
    /\.ui-incoming > \.ui-bubble-content \{ padding-inline: 0; background: transparent;/,
  )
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

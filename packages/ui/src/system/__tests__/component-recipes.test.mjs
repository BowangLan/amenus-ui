import assert from "node:assert/strict"
import test from "node:test"
import { renderRecipeStyles } from "../recipes/index.ts"
import { statusBadgeRecipe } from "../recipes/status-badge.ts"

test("Status Badge emits the same tones exposed by its recipe contract", () => {
  const css = renderRecipeStyles()
  assert.equal(statusBadgeRecipe.defaults.tone, "neutral")
  for (const tone of Object.keys(statusBadgeRecipe.variants.tone.options)) {
    assert.ok(css.includes(`[data-slot="status-badge"][data-tone="${tone}"]`))
  }
  assert.match(css, /background-color: var\(--success-tint\)/)
  assert.match(css, /\[data-slot="table-cell"\] \[data-slot="status-badge"\]/)
  assert.match(css, /data-slot="status-badge-dot"/)
})

test("Table headers match table rows with no extra border radius", () => {
  const css = renderRecipeStyles()
  assert.doesNotMatch(css, /\[data-slot="table-head"\]:(first|last)-child\s*\{[^}]*radius/)
})

import assert from "node:assert/strict"
import test from "node:test"

import notion from "../profiles/notion.json" with { type: "json" }
import { translateProfile } from "../translate.ts"
import { launch } from "../../../../../apps/studio/tests/docs-page.mjs"

test("the Notion small button keeps legacy text and gap without changing fields or default buttons", async (t) => {
  const browser = await launch(1)
  t.after(() => browser.close())
  const page = await browser.newPage()
  const css = translateProfile(notion, { scope: "notion" })
  await page.setContent(`<style>${css}</style><div data-design-system="notion">
    <button class="ui-button ui-control-sm">Rebuild</button>
    <button class="ui-button ui-control-default">A default button</button>
    <input class="ui-field ui-entry ui-control-sm" aria-label="Small field">
  </div>`)
  const sizes = await page.locator("button, input").evaluateAll((elements) =>
    elements.map((element) => {
      const style = getComputedStyle(element)
      return [style.fontSize, style.columnGap]
    }),
  )
  assert.deepEqual(sizes[0], ["14px", "4px"])
  assert.equal(sizes[1][0], "14px")
  assert.notEqual(sizes[2][1], "4px")
})

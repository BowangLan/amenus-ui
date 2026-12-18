import assert from "node:assert/strict"
import test from "node:test"

import neutral from "../profiles/neutral.json" with { type: "json" }
import { translateProfile } from "../translate.ts"
import { launch } from "../../../../../apps/studio/tests/docs-page.mjs"

test("static bare Neutral follows explicit and system schemes without a named profile", async (t) => {
  const browser = await launch(1)
  t.after(() => browser.close())
  const page = await browser.newPage({ colorScheme: "dark" })
  const css = translateProfile(neutral, { unscopedRoot: true })
  await page.setContent(`<!doctype html><html><head><style>${css}</style></head>
    <body style="background:var(--background)"><section class="light">Light boundary</section></body></html>`)
  const read = () =>
    page.evaluate(() => [
      getComputedStyle(document.documentElement).colorScheme,
      getComputedStyle(document.body).backgroundColor,
      getComputedStyle(document.querySelector("section")).colorScheme,
    ])
  assert.deepEqual(await read(), ["light", "rgb(255, 255, 255)", "light"])
  await page.evaluate(() => (document.documentElement.className = "dark"))
  assert.deepEqual(await read(), ["dark", "rgb(9, 9, 11)", "light"])
  await page.evaluate(() => (document.documentElement.className = "system"))
  assert.deepEqual(await read(), ["light dark", "rgb(9, 9, 11)", "light"])
  await page.emulateMedia({ colorScheme: "light" })
  assert.deepEqual(await read(), ["light dark", "rgb(255, 255, 255)", "light"])
})

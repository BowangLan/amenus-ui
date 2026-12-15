import assert from "node:assert/strict"
import { readdirSync } from "node:fs"

export async function checkSystemMap(page, origin) {
  const button = (name) => page.getByRole("button", { name, exact: true })
  const node = (key) => page.locator(`[data-node="${key}"]`)
  const active = async (key) =>
    assert.equal(await node(key).getAttribute("aria-pressed"), "true", key)
  await page.setViewportSize({ width: 1280, height: 800 })
  await page.goto(origin)
  await page.getByLabel("Design system", { exact: true }).selectOption("linear")
  await button("System map").click()
  await active("button")
  const ids = await page
    .locator('[aria-label="Components"] [data-node]')
    .evaluateAll((nodes) => nodes.map((node) => node.dataset.node))
  const files = readdirSync(
    new URL("../../../packages/ui/src/components/", import.meta.url),
  ).filter((name) => name.endsWith(".tsx"))
  assert.deepEqual(ids.map((id) => id + ".tsx").sort(), files.sort())
  await active(".ui-solid")
  await node("--ui-action").click()
  await active("--primary")
  assert.equal(
    (await page.locator(".map-wires path").last().getAttribute("d")).split("M").length,
    4,
  )
  await page.getByLabel("Design system", { exact: true }).selectOption("notion")
  await active("--primary")
  assert.match(await node("--primary").innerText(), /#2783de/i)
  await page.getByLabel("Design system", { exact: true }).selectOption("chatgpt")
  await active("--solid")
  const color = () => node("--solid").innerText()
  const before = await color()
  await button("Switch to light mode").click()
  assert.notEqual(await color(), before)
  await page.locator(".map-inspector").getByRole("button", { name: "Badge", exact: true }).click()
  await active("badge")
  await active("--solid")
  const search = page.getByRole("searchbox")
  await search.fill("--ui-field-gutter")
  await node("input").click()
  await active("--ui-field-gutter")
  await node(".ui-control-sm").click()
  await active("--ui-control-sm")
  assert.match(await node("--ui-control-sm").innerText(), /32px/)
  await page.setViewportSize({ width: 375, height: 812 })
  await node("direction").click()
  assert.equal(await page.locator('[aria-label="Recipes"] [data-node]').count(), 0)
  await node("status-badge").click()
  await active("Direct tokens")
  await node("--muted").click()
  await active("--muted")
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), 375)
  await button("Preview").click()
  await page.waitForURL(origin + "/components/status-badge")
  await page.goBack()
  await active("status-badge")
  await button("Back to components").click()
  await page.waitForURL(origin + "/")
  await page.setViewportSize({ width: 1280, height: 800 })
}

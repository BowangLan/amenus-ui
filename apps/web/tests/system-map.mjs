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
  await search.fill("--ui-space-section")
  await node("card").click()
  await active("--ui-space-section")
  assert.match(await node("--ui-space-section").innerText(), /20px/)
  await search.fill("--ui-field-gutter")
  await node("input").click()
  await active("--ui-field-gutter")
  await node(".ui-control-sm").click()
  await active("--ui-control-sm")
  assert.match(await node("--ui-control-sm").innerText(), /32px/)

  // Parity assertions for slot, :where(...), transitive helper, and compound-selector indexing.
  await search.fill("--ui-button-group-radius")
  await node("button-group").click()
  await active("button-group")
  await active("--ui-button-group-radius")

  await page.getByLabel("Design system", { exact: true }).selectOption("chatgpt")
  await node("sidebar").click()
  await active("sidebar")
  assert.equal(await node("Profile styles").count(), 1)
  await node("Profile styles").click()
  await active("Profile styles")

  await node("toggle-group").click()
  await active("toggle-group")
  assert.equal(await node(".ui-toggle").count(), 1)
  await node(".ui-toggle").click()
  await active(".ui-toggle")

  await page.getByLabel("Design system", { exact: true }).selectOption("luma")
  await node("button").click()
  await active("button")
  const buttonRecipes = page.locator('[aria-label="Recipes"] [data-node]')
  const recipeCount = await buttonRecipes.count()
  assert.ok(recipeCount > 0)
  for (let i = 0; i < recipeCount; i++) {
    await buttonRecipes.nth(i).click()
    assert.equal(await node("--tag-brand").count(), 0)
    assert.equal(await node("--tag-green").count(), 0)
  }
  await search.fill("--tag-brand")
  assert.equal(await node("button").count(), 0)
  await search.fill("")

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
  await button("Back to blocks").click()
  await page.waitForURL(origin + "/")
  await page.setViewportSize({ width: 1280, height: 800 })
}

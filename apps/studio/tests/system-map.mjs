import assert from "node:assert/strict"
import { readdirSync } from "node:fs"
import { indexSources } from "../index-system-map.ts"

export async function checkSystemMap(page, origin, profiles) {
  const button = (name) => page.getByRole("button", { name, exact: true })
  const node = (key) => page.locator(`[data-node=${JSON.stringify(key)}]`)
  const active = async (key) => {
    await page.locator(`[data-node="${key}"][aria-pressed="true"]`).waitFor()
  }
  await page.setViewportSize({ width: 1280, height: 800 })
  await page.goto(origin)
  const data = indexSources()
  const picker = page.getByLabel("Design system", { exact: true })
  await picker.selectOption("neutral")
  const displayed = async (name) => {
    const value = await page.evaluate(
      (name) => getComputedStyle(document.documentElement).getPropertyValue(name).trim(),
      name,
    )
    assert.ok(
      value &&
        (await node(name).innerText()).replace(/\s+/g, " ").includes(value.replace(/\s+/g, " ")),
      name + " displays " + value,
    )
  }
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
  for (const profile of profiles) {
    await picker.selectOption(profile)
    await active("--ui-action")
    await displayed("--ui-action")
    const token = await node("--ui-action").getAttribute("data-targets")
    if (token) {
      const first = token.split(" ")[0]
      await active(first)
      await displayed(first)
    }
    await button("Switch to light mode").click()
    await displayed("--ui-action")
    await button("Switch to dark mode").click()
  }
  await picker.selectOption("neutral")
  await active("--primary")
  await page.locator(".map-inspector").getByRole("button", { name: "Badge", exact: true }).click()
  await active("badge")
  await active("--primary")
  const search = page.getByRole("searchbox")
  await search.fill("--ui-space-section")
  await node("card").click()
  await active("--ui-space-section")
  await displayed("--ui-space-section")
  await search.fill("--ui-field-gutter")
  await node("input").click()
  await active("--ui-field-gutter")
  await node(".ui-control-sm").click()
  await active("--ui-control-sm")
  await displayed("--ui-control-sm")

  // Parity assertions for slot, :where(...), transitive helper, and compound-selector indexing.
  await search.fill("--ui-button-group-radius")
  await node("button-group").click()
  await active("button-group")
  await active("--ui-button-group-radius")

  await node("sidebar").click()
  await active("sidebar")
  for (const profile of profiles) {
    await picker.selectOption(profile)
    const scoped = Boolean(data.components.sidebar.overrides[profile]?.length)
    assert.equal(await node("Profile styles").count(), Number(scoped))
    if (scoped) {
      await node("Profile styles").click()
      await active("Profile styles")
    }
  }

  await node("toggle-group").click()
  await active("toggle-group")
  assert.equal(await node(".ui-toggle").count(), 1)
  await node(".ui-toggle").click()
  await active(".ui-toggle")

  // Compound variant selectors must not leak unrelated component roles.
  await picker.selectOption("neutral")
  await node("button").click()
  await active("button")
  const buttonRecipes = page.locator('[aria-label="Recipes"] [data-node]')
  const recipeCount = await buttonRecipes.count()
  assert.ok(recipeCount > 0)
  for (let i = 0; i < recipeCount; i++) {
    await buttonRecipes.nth(i).click()
    assert.equal(await node("--ui-badge").count(), 0)
  }
  await search.fill("--ui-badge")
  assert.equal(await node("button").count(), 0)
  assert.equal(await node("badge").count(), 1)
  await search.fill("")

  await page.setViewportSize({ width: 375, height: 812 })
  await node("direction").click()
  await active("direction")
  assert.equal(await page.locator('[aria-label="Recipes"] [data-node]').count(), 0)
  await node("status-badge").click()
  const statusBadgeRecipe = '[data-slot="status-badge"]'
  await node(statusBadgeRecipe).click()
  await node("--success").click()
  await active("--success")
  await node("status-badge").click()
  await node(statusBadgeRecipe).click()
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

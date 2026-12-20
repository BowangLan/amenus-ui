import assert from "node:assert/strict"
import { randomUUID } from "node:crypto"
import { indexSources } from "../index-system-map.ts"
import { traceImpact, impactUrl, inventory } from "../src/lib/impact.ts"

export async function checkImpact(page, origin, profiles) {
  const data = indexSources()
  const trace = (name, profile = "neutral") => traceImpact(data, name, profile, true)
  const path = (items, id) => items.find((entry) => entry.id === id)?.path
  assert.deepEqual(Object.keys(data.impact.previews).sort(), Object.keys(data.components).sort())
  for (const profile of profiles) {
    for (const dark of [false, true]) {
      const action = traceImpact(data, "--ui-action", profile, dark)
      assert.deepEqual(path(action.components, "button"), ["--ui-action", ".ui-solid", "button"])
      for (const ref of action.declared.match(/--[\w-]+/g) ?? []) {
        assert.deepEqual(path(action.sources, ref), [ref, "--ui-action"])
        assert.ok(traceImpact(data, ref, profile, dark).dependencies.includes("--ui-action"))
      }
      const overrides = {
        ...data.impact.retina[profile],
        ...(dark && data.impact.retinaDark[profile]),
      }
      for (const [name, value] of Object.entries(overrides)) {
        assert.equal(traceImpact(data, name, profile, dark, 2).declared, value)
      }
    }
  }
  assert.deepEqual(path(trace("--ui-space-section").blocks, "savings-goal"), [
    "--ui-space-section",
    "savings-goal",
  ])
  assert.deepEqual(path(trace("--ui-menu-row").blocks, "notification-settings"), [
    "--ui-menu-row",
    ".ui-compact-row",
    "label",
    "notification-settings",
  ])
  const commandHeight = trace("--ui-command-input-height")
  const commandSearch = '[data-slot="command-input-wrapper"] > [data-slot="input-group"]'
  assert.deepEqual(path(commandHeight.components, "command"), [
    "--ui-command-input-height",
    commandSearch,
    "command",
  ])
  assert.equal(path(commandHeight.components, "input-group"), undefined)
  assert.equal(path(commandHeight.blocks, "savings-goal"), undefined)
  assert.deepEqual(path(commandHeight.sources, "--ui-menu-row"), [
    "--ui-menu-row",
    "--ui-command-input-height",
  ])

  // Confirm the dependency against real markup, independent of the source index.
  await page.goto(origin + impactUrl("--ui-command-input-height", "neutral", false, "components"))
  const search = page.locator('[data-impact-preview="command"] ' + commandSearch)
  const measure = (locator, property) =>
    locator.first().evaluate((element, key) => parseFloat(getComputedStyle(element)[key]), property)
  // Match the impact editor's scoped override, including nested menu surfaces.
  const overrideMenuRow = () =>
    page.addStyleTag({ content: ":root, body * { --ui-menu-row: 61px !important; }" })
  const previousSearchHeight = await measure(search, "height")
  await overrideMenuRow()
  assert.notEqual(previousSearchHeight, 65)
  assert.equal(await measure(search, "height"), 65)

  await page.goto(origin + "/blocks/savings-goal?profile=neutral")
  const amount = page.locator('[data-slot="input-group"]')
  const previousAmountHeight = await measure(amount, "height")
  await overrideMenuRow()
  assert.equal(await measure(amount, "height"), previousAmountHeight)

  await page.goto(origin + "/blocks/notification-settings?profile=neutral")
  const compactLabel = page.locator("label.ui-compact-row")
  const previousLabelMinHeight = await measure(compactLabel, "minHeight")
  await overrideMenuRow()
  assert.notEqual(previousLabelMinHeight, 61)
  assert.equal(await measure(compactLabel, "minHeight"), 61)
  assert.deepEqual(path(trace("controlSizes").components, "button"), [
    "controlSizes",
    "controlLayout",
    "button",
  ])
  assert.deepEqual(path(trace("--ui-reading-width").components, "message"), [
    "--ui-reading-width",
    "message preview",
  ])
  assert.equal(trace("--ui-reading-width").blocks.length, 0)
  assert.equal(trace(".ui-toolbar").docs.length, 2)
  assert.equal(trace("--ui-body-text").blocks.length, Object.keys(data.impact.blocks).length)
  assert.deepEqual(path(trace("--primary").components, "button"), [
    "--primary",
    ".ui-accent",
    "button",
  ])
  const role = trace("--ui-control-radius")
  assert.deepEqual(path(role.sources, "--radius"), ["--radius", "--ui-control-radius"])
  assert.deepEqual(path(role.derived, "--ui-button-group-radius"), [
    "--ui-control-radius",
    "--ui-picker-radius",
    "--ui-button-group-radius",
  ])
  // A limited configuration can redirect a role and add a scoped alias.
  const unknown = "test-" + randomUUID()
  const custom = structuredClone(data)
  custom.impact.values[unknown] = { "--ui-action": "var(--custom-action)" }
  custom.impact.scopedValues[unknown] = { "--custom-highlight": ["var(--ui-menu-item-gutter)"] }
  const customTrace = (name) => traceImpact(custom, name, unknown, false)
  assert(!customTrace("--primary").dependencies.includes("--ui-action"))
  assert.deepEqual(path(customTrace("--custom-action").components, "button"), [
    "--custom-action",
    "--ui-action",
    ".ui-solid",
    "button",
  ])
  assert.deepEqual(path(customTrace("--custom-highlight").sources, "--ui-menu-item-gutter"), [
    "--ui-menu-item-gutter",
    "--custom-highlight",
  ])
  const url = impactUrl("--ui-sidebar-gap", profiles.at(-1), false)
  await page.goto(origin + url)
  const nav = page.getByRole("navigation", { name: "Design system items" })
  await nav.waitFor()
  assert.equal(
    await nav.getByRole("link").count(),
    Object.values(inventory(data)).flat().length + 1,
  )
  const previews = page.locator("[data-impact-preview]")
  assert.equal(await previews.count(), 1)
  await page
    .locator('[data-impact-preview="workspace-sidebar"] [data-sidebar="menu-button"]')
    .first()
    .waitFor()
  await page.getByRole("button", { name: "Components · 1" }).click()
  await page.locator('[data-impact-preview="sidebar"]').waitFor()
  await page.getByLabel("Design system", { exact: true }).selectOption("neutral")
  await page.getByRole("button", { name: "Switch to dark mode" }).click()
  await page.waitForURL(origin + impactUrl("--ui-sidebar-gap", "neutral", true, "components"))
  await page.reload()
  await nav.waitFor()
  assert.equal(await page.locator("html").getAttribute("data-design-system"), "neutral")
  await page.goto(origin + impactUrl("--ui-space-section", "neutral", false))
  const results = page.locator("[data-impact-view]")
  const detail = page.getByRole("region", { name: "Item detail" })
  const heading = detail.getByRole("heading", { name: "--ui-space-section", exact: true })
  await heading.waitFor()
  await page.waitForFunction(
    () => getComputedStyle(document.querySelector(".impact-results")).overflow === "auto",
  )
  const top = (await heading.boundingBox()).y
  assert.equal(await page.evaluate(() => scrollY), 0)
  assert.equal(await results.evaluate((el) => el.scrollTop), 0)
  await results.evaluate((el) => (el.scrollTop = 400))
  assert.ok(await results.evaluate((el) => el.scrollTop > 0))
  assert.equal((await heading.boundingBox()).y, top)
  const length = detail.getByRole("spinbutton", { name: "Length", exact: true })
  const gap = () =>
    page
      .locator('[data-impact-preview="savings-goal"] form')
      .evaluate((el) => getComputedStyle(el).gap)
  const initialGap = await gap()
  await length.fill("27")
  assert.equal(await gap(), "27px")
  await detail.getByRole("button", { name: "Reset", exact: true }).first().click()
  assert.equal(await gap(), initialGap)
  const city = page.locator('[data-impact-preview="city-picker"] input')
  await city.click()
  await city.press("ArrowDown")
  assert.match(
    await page
      .locator('[data-impact-preview="city-picker"] [aria-selected=true]')
      .first()
      .innerText(),
    /Kyoto/,
  )
  await length.fill("29")
  const documentId = await page.evaluate(() => performance.timeOrigin)
  const selectItem = async (name) => {
    await nav.getByRole("searchbox").fill(name)
    await nav.getByRole("link", { name, exact: true }).click()
    await detail.getByRole("heading", { name, exact: true }).waitFor()
    assert.equal(await page.evaluate(() => performance.timeOrigin), documentId)
    assert.equal(await nav.getByRole("searchbox").inputValue(), name)
    assert.equal(await results.evaluate((el) => el.scrollTop), 0)
    assert.equal(await page.evaluate(() => scrollY), 0)
  }
  await selectItem("--ui-control-radius")
  assert.equal(
    await page.evaluate(() =>
      getComputedStyle(document.documentElement).getPropertyValue("--ui-space-section").trim(),
    ),
    initialGap,
  )
  await detail.getByRole("button", { name: /^Values ·/ }).click()
  await results
    .getByRole("link", { name: /--ui-button-group-radius/ })
    .first()
    .click()
  await detail.getByRole("heading", { name: "--ui-button-group-radius", exact: true }).waitFor()
  await page.goBack()
  await page.locator('[data-impact-view="values"]').waitFor()
  assert.equal(await page.evaluate(() => performance.timeOrigin), documentId)
  await selectItem("--primary")
  const color = detail.getByLabel("color value", { exact: true })
  const originalColor = await color.inputValue()
  await color.fill("#123456")
  const action = () =>
    page.evaluate(() =>
      getComputedStyle(document.documentElement).getPropertyValue("--ui-action").trim(),
    )
  assert.equal(await action(), "#123456")
  const trigger = detail.getByRole("button", { name: "Pick color" })
  const picker = page.getByLabel("Color picker", { exact: true })
  await trigger.click()
  await picker.waitFor()
  assert.equal(await picker.locator("code").innerText(), "#123456ff")
  for (const channel of ["saturation", "hue", "alpha"]) {
    const control = picker.locator(".react-colorful__" + channel)
    await control.waitFor()
    const { x, y, width, height } = await control.boundingBox()
    await page.mouse.move(x + width * 0.2, y + height * 0.4)
    await page.mouse.down()
    try {
      for (const fraction of [0.45, 0.75]) {
        const previous = await action()
        await page.mouse.move(x + width * fraction, y + height * 0.4, { steps: 3 })
        await page.waitForFunction(
          (last) =>
            getComputedStyle(document.documentElement).getPropertyValue("--ui-action").trim() !==
            last,
          previous,
        )
        assert.equal(await picker.isVisible(), true)
      }
    } finally {
      await page.mouse.up()
    }
    assert.equal(await picker.isVisible(), true)
  }
  await page.keyboard.press("Escape")
  await picker.waitFor({ state: "hidden" })
  assert.match(await action(), /^#[0-9a-f]{8}$/i)
  await detail
    .getByRole("group", { name: "Preview value" })
    .getByRole("button", { name: "Reset" })
    .click()
  assert.equal(await color.inputValue(), originalColor)
  await color.fill("#123456")
  await color.fill("invalid")
  assert.equal(await color.getAttribute("aria-invalid"), "true")
  assert.equal(await action(), "#123456")
  await selectItem("--ui-feedback-duration")
  await detail.getByLabel("Unit", { exact: true }).selectOption("s")
  await detail.getByRole("spinbutton", { name: "Duration" }).fill("0.3")
  assert.equal(
    await page.evaluate(() =>
      getComputedStyle(document.documentElement).getPropertyValue("--ui-feedback-duration").trim(),
    ),
    "0.3s",
  )
  await selectItem("--ui-cursor")
  await detail.getByLabel("Cursor", { exact: true }).selectOption("grab")
  await selectItem("--ui-menu-shadow")
  await detail.getByLabel("box shadow preset").selectOption("none")
  await page.setViewportSize({ width: 375, height: 812 })
  await nav.getByRole("searchbox").fill("reading-width")
  await nav.getByRole("link", { name: "--ui-reading-width", exact: true }).click()
  await page.locator('[data-impact-preview="message"]').waitFor()
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), 375)
  await page.setViewportSize({ width: 1280, height: 800 })
  await page.goto(origin + "/system-map/button")
  await page
    .getByRole("navigation", { name: "Inspect impact" })
    .getByRole("link", { name: ".ui-solid", exact: true })
    .click()
  await page.locator('[data-impact-preview="savings-goal"]').waitFor()
}

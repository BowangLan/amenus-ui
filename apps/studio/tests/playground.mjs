import assert from "node:assert/strict"

async function checkPaneScrolling(page, width) {
  await page.setViewportSize({ width, height: 800 })
  // Button has enough examples to overflow the preview at either width.
  await page.getByLabel("Preview", { exact: true }).selectOption("button")
  await page.locator("main .ui-button").first().waitFor()
  const result = await page.evaluate(() => {
    const preview = document.querySelector('main[aria-label="Live preview"]')
    const list = document.querySelector(".pg-editor .overflow-y-auto")
    preview.scrollTop = preview.scrollHeight
    const previewTop = preview.scrollTop
    const independent = list.scrollTop === 0
    list.scrollTop = list.scrollHeight
    window.scrollTo(0, document.documentElement.scrollHeight)
    return {
      preview: previewTop > 0 && preview.scrollTop === previewTop,
      editor: independent && list.scrollTop > 0,
      toolbarTop: document.querySelector("header").getBoundingClientRect().top,
      documentTop: window.scrollY,
    }
  })
  assert.deepEqual(result, { preview: true, editor: true, toolbarTop: 0, documentTop: 0 })
}

export async function checkPlayground(page, origin) {
  const field = (name) => page.getByLabel(name, { exact: true })
  const value = (name) =>
    page.evaluate(
      (key) => getComputedStyle(document.documentElement).getPropertyValue(key).trim(),
      name,
    )
  await page.goto(origin + "/playground?scheme=light")
  await field("--primary").waitFor()
  const original = await value("--primary")
  await field("Pick color for --primary").click()
  await field("Color picker").waitFor()
  await page.keyboard.press("Escape")
  await field("--primary").fill("#123456")
  assert.equal(await value("--ui-action"), "#123456")
  await field("--primary").fill("invalid")
  assert.equal(await value("--primary"), "#123456")
  await field("Search tokens").fill("control radius")
  await field("--ui-control-radius").fill("17px")
  await field("Preview").selectOption("button")
  const button = page.locator("main .ui-button.ui-solid").first()
  await button.waitFor()
  await page.waitForFunction(
    () =>
      getComputedStyle(document.querySelector("main .ui-button.ui-solid")).borderTopLeftRadius ===
      "17px",
  )
  await field("Switch to dark mode").click()
  assert.notEqual(await value("--primary"), "#123456")
  await field("Switch to light mode").click()
  assert.equal(await value("--primary"), "#123456")
  const picker = field("Design system")
  const other = await picker.locator('option:not([value="neutral"])').first().getAttribute("value")
  await picker.selectOption(other)
  assert.notEqual(await value("--primary"), "#123456")
  await picker.selectOption("neutral")
  assert.equal(await value("--primary"), "#123456")
  await field("Back to catalog").click()
  await field("Playground").waitFor()
  assert.equal(await value("--ui-control-radius"), "17px")
  await field("Playground").click()
  await field("--primary").waitFor()
  await page.reload()
  await field("Search tokens").waitFor()
  if (await field("Switch to light mode").count()) await field("Switch to light mode").click()
  assert.equal(await field("--primary").inputValue(), "#123456")
  await field("Reset --primary").click()
  assert.equal(await value("--primary"), original)
  await field("Reset edits").click()
  assert.notEqual(await value("--ui-control-radius"), "17px")
  await checkPaneScrolling(page, 1440)
  await field("Token group").selectOption("Radius")
  await checkPaneScrolling(page, 375)
  assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
}

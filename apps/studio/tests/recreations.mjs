import assert from "node:assert/strict"

export async function checkRecreations(page, origin) {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto(origin)
  await page.getByLabel("Design system", { exact: true }).selectOption("notion")
  await page.getByRole("link", { name: "Recreations", exact: true }).click()
  await page.getByRole("heading", { name: "Recreations" }).waitFor()
  const entries = page.getByRole("link", { name: /^Open .* recreation$/ })
  assert.equal(await entries.count(), 2)

  await page.getByRole("link", { name: "Open YouTube recreation" }).click()
  const stage = page.locator(".recreation-stage")
  await page.getByRole("searchbox", { name: "Search videos" }).waitFor()
  assert.match(await stage.getAttribute("class"), /\blight\b/)
  assert.equal(await page.getByLabel("Design system", { exact: true }).count(), 0)

  for (const name of ["Search with your voice", "Create", "Notifications", "YouTube account"]) {
    await page.getByRole("button", { name, exact: true }).waitFor()
  }
  const navigation = page.getByRole("navigation", { name: "YouTube navigation" })
  for (const name of ["History", "Playlists", "Watch later", "Downloads"]) {
    await navigation.getByRole("button", { name, exact: true }).waitFor()
  }

  const cards = page.locator(".yt-card")
  await cards.first().waitFor()
  const firstRow = await cards.evaluateAll((items) => {
    const top = items[0].getBoundingClientRect().top
    return items.filter((item) => Math.abs(item.getBoundingClientRect().top - top) < 1).length
  })
  assert.equal(firstRow, 3, "YouTube shows three cards in the reference desktop layout")

  const videoSearch = page.getByRole("searchbox", { name: "Search videos" })
  await videoSearch.fill("Saturn")
  await videoSearch.press("Enter")
  const saturn = page.getByRole("button", { name: /^Preview How we know/ })
  await saturn.waitFor()
  assert.equal(await page.locator(".yt-card").count(), 1)
  await saturn.click()
  await page.getByText("This sample shows artwork", { exact: false }).waitFor()
  await page.getByRole("button", { name: "Back to videos" }).click()
  await saturn.waitFor()
  await page.getByRole("button", { name: /^More actions for How we know/ }).click()
  await page.getByRole("menuitem", { name: "Save to Watch later" }).click()
  await navigation.getByRole("button", { name: "Watch later", exact: true }).click()
  await saturn.waitFor()
  assert.equal(await cards.count(), 1)

  const surface = () => stage.evaluate((el) => getComputedStyle(el).backgroundColor)
  const neutralSurface = await surface()
  await page.getByRole("menuitem", { name: /^Design profile: Neutral/ }).click()
  await page.getByRole("menuitemradio", { name: "ChatGPT", exact: true }).click()
  await page.waitForURL(/\/recreations\/youtube\?profile=chatgpt$/)
  assert.equal(await page.locator("html").getAttribute("data-design-system"), "notion")
  assert.notEqual(await surface(), neutralSurface, "Profile swap changes rendered tokens")
  assert.equal(await page.evaluate(() => localStorage.getItem("amenus.designSystem")), "notion")

  await page.getByRole("menuitem", { name: "Switch recreation: YouTube" }).click()
  await page
    .getByRole("menu", { name: "Switch recreation: YouTube" })
    .getByRole("menuitemradio", { name: "Linear", exact: true })
    .click()
  await page.waitForURL(/\/recreations\/linear\?profile=chatgpt$/)
  await page.getByRole("main", { name: "Linear issue workspace" }).waitFor()
  assert.match(await stage.getAttribute("class"), /\bdark\b/)
  await page.getByRole("menuitem", { name: "Design profile: ChatGPT" }).waitFor()

  await page.getByRole("tab", { name: "Backlog", exact: true }).click()
  await page.getByRole("region", { name: "Backlog" }).waitFor()
  assert.equal(await page.getByRole("region", { name: "In Progress" }).count(), 0)
  await page.getByRole("tab", { name: "All Issues", exact: true }).click()
  const inProgress = page.getByRole("region", { name: "In Progress" })
  const toggle = inProgress.getByRole("button", { name: "Toggle In Progress" })
  const issueRow = inProgress.getByRole("button", { name: /DES-128/ })
  await toggle.click()
  await issueRow.waitFor({ state: "hidden" })
  await toggle.click()
  await issueRow.waitFor()

  await page.getByRole("button", { name: "Workspace Search" }).click()
  const issueSearch = page.getByRole("dialog")
  await issueSearch.getByRole("searchbox", { name: "Search issues" }).fill("DES-128")
  await issueSearch.getByText("Refine the command menu and keyboard shortcuts").click()
  await page
    .getByRole("heading", { name: "Refine the command menu and keyboard shortcuts" })
    .waitFor()
  await page.getByRole("heading", { name: "Activity" }).waitFor()
  await page.getByLabel("Issue status").selectOption("Done")
  await page.getByRole("button", { name: "Back to issues" }).click()
  await page
    .getByRole("region", { name: "Done" })
    .getByRole("button", { name: /DES-128/ })
    .waitFor()

  await page.reload()
  await page.getByRole("menuitem", { name: "Design profile: ChatGPT" }).waitFor()
  assert.equal(await page.locator("html").getAttribute("data-design-system"), "notion")

  for (const id of ["youtube", "linear"]) {
    await page.setViewportSize({ width: 375, height: 800 })
    await page.goto(origin + "/recreations/" + id)
    await page
      .getByRole("main", {
        name: id === "youtube" ? "YouTube recreation" : "Linear issue workspace",
      })
      .waitFor()
    await page.getByRole("menubar", { name: "Recreation pages" }).waitFor()
    assert.equal(
      await page.evaluate(() => document.documentElement.scrollWidth),
      375,
      id + " does not create page-level horizontal overflow",
    )
  }

  await page.getByRole("link", { name: "Back to Studio" }).click()
  await page.waitForURL(origin + "/")
  assert.equal(await page.getByLabel("Design system", { exact: true }).inputValue(), "notion")
}

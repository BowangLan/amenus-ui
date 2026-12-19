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
  await page.waitForURL(/\/recreations\/youtube\?v=4$/)
  const watchTitle = page.getByRole("heading", { name: /^How we know/, level: 1 })
  await watchTitle.waitFor()
  assert.equal(await navigation.isVisible(), false, "The watch page is not inset by the Home rail")
  const player = page.getByRole("region", { name: "Video player" })
  const related = page.getByRole("complementary", { name: "Recommended videos" })
  const playerBox = await player.boundingBox()
  const relatedBox = await related.boundingBox()
  assert.ok(playerBox && relatedBox && playerBox.x + playerBox.width < relatedBox.x)
  const watchChrome = async () => {
    const main = await page.getByRole("main", { name: "YouTube recreation" }).boundingBox()
    const toolbar = await page.locator(".recreation-toolbar").boundingBox()
    assert.ok(
      main && toolbar && main.y + main.height <= toolbar.y + 1,
      "Studio tools never overlay the watch content",
    )
  }
  await watchChrome()
  assert.equal(await player.getByText("Silent demo", { exact: true }).count(), 0)
  assert.doesNotMatch(
    decodeURIComponent(await player.locator("video").getAttribute("poster")),
    /<text\b/,
    "The watch poster does not bake a title under playback controls",
  )
  const pills = [
    ["Subscribed", "borderTopLeftRadius"],
    ["Share", "borderTopLeftRadius"],
    ["Save", "borderTopLeftRadius"],
    ["More video actions", "borderTopLeftRadius"],
    ["Like video", "borderTopLeftRadius"],
    ["Dislike video", "borderTopRightRadius"],
  ]
  for (const [name, edge] of pills) {
    assert.equal(
      await page
        .getByRole("button", { name, exact: true })
        .evaluate((button, key) => getComputedStyle(button)[key], edge),
      "999px",
      `${name} uses the watch action radius`,
    )
  }
  await page.getByRole("button", { name: "Play demo clip" }).click()
  await player.getByRole("button", { name: "Pause", exact: true }).waitFor()
  await page.waitForFunction(() => document.querySelector(".yt-player video").currentTime > 0)
  await player.getByRole("button", { name: "Pause", exact: true }).click()
  await player.getByRole("slider", { name: "Seek video" }).press("End")
  await page.waitForFunction(() => {
    const video = document.querySelector(".yt-player video")
    return video.duration - video.currentTime < 0.2
  })
  await page.getByRole("button", { name: "Theater mode" }).click()
  assert.equal(await page.locator(".yt-watch").getAttribute("data-theater"), "true")
  await page.getByRole("button", { name: "Theater mode" }).click()
  await page.getByRole("button", { name: "…more" }).click()
  await page.getByText("The titles, channels, counts, and comments", { exact: false }).waitFor()
  const like = page.getByRole("button", { name: "Like video", exact: true })
  const dislike = page.getByRole("button", { name: "Dislike video", exact: true })
  await like.click()
  assert.equal(await like.getAttribute("aria-pressed"), "true")
  await dislike.click()
  assert.equal(await like.getAttribute("aria-pressed"), "false")
  assert.equal(await dislike.getAttribute("aria-pressed"), "true")
  await page.getByRole("button", { name: "Share", exact: true }).click()
  assert.equal(
    new URL(await page.getByRole("textbox", { name: "Watch link" }).inputValue()).searchParams.get(
      "v",
    ),
    "4",
  )
  await page.keyboard.press("Escape")
  await page
    .getByRole("textbox", { name: "Add a comment" })
    .fill("A comment from the recreation test")
  await page.getByRole("button", { name: "Comment", exact: true }).click()
  await page.getByText("A comment from the recreation test", { exact: true }).waitFor()
  await related
    .getByRole("button", { name: /^Watch / })
    .first()
    .click()
  await page.waitForURL((url) => url.searchParams.get("v") !== "4")
  await page.goBack()
  await watchTitle.waitFor()
  await page.getByText("A comment from the recreation test", { exact: true }).waitFor()
  await page.goBack()
  await saturn.waitFor()
  await page.getByRole("button", { name: /^More actions for How we know/ }).click()
  await page.getByRole("menuitem", { name: "Save to Watch later" }).click()
  await navigation.getByRole("button", { name: "Watch later", exact: true }).click()
  await saturn.waitFor()
  assert.equal(await cards.count(), 1)

  const surface = () => stage.evaluate((el) => getComputedStyle(el).backgroundColor)
  const youtubeSurface = await surface()
  await page.getByRole("menuitem", { name: "Design profile: YouTube", exact: true }).waitFor()
  assert.match(await stage.evaluate((el) => getComputedStyle(el).fontFamily), /Roboto/)
  await page.evaluate(() => document.fonts.load("14px Roboto"))
  assert.equal(
    await page.evaluate(() =>
      [...document.fonts].some((face) => face.family === "Roboto" && face.status === "loaded"),
    ),
    true,
  )
  const searchbox = page.getByRole("searchbox", { name: "Search videos" })
  assert.deepEqual(
    await searchbox.evaluate((el) => {
      const css = getComputedStyle(el)
      return [css.height, css.borderTopLeftRadius, css.borderTopRightRadius]
    }),
    ["40px", "999px", "0px"],
  )
  await page.getByRole("menuitem", { name: "Design profile: YouTube", exact: true }).click()
  await page.getByRole("menuitemradio", { name: "ChatGPT", exact: true }).click()
  await page.waitForURL(/\/recreations\/youtube\?profile=chatgpt$/)
  assert.equal(await page.locator("html").getAttribute("data-design-system"), "notion")
  assert.notEqual(await surface(), youtubeSurface, "Profile swap changes rendered tokens")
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
  const issueRow = inProgress.getByRole("button", { name: /^Open DES-128/ })
  await toggle.click()
  await issueRow.waitFor({ state: "hidden" })
  await toggle.click()
  await issueRow.waitFor()

  await page.getByRole("button", { name: "Workspace Search" }).click()
  const issueSearch = page.getByRole("dialog")
  await issueSearch.getByRole("searchbox", { name: "Search issues" }).fill("DES-128")
  await issueSearch.getByRole("button", { name: /^Open DES-128/ }).click()
  await page
    .getByRole("heading", { name: "Refine the command menu and keyboard shortcuts" })
    .waitFor()
  await page.getByRole("heading", { name: "Activity" }).waitFor()
  await page.getByRole("button", { name: "Change status for DES-128" }).click()
  await page.getByRole("option", { name: "Done", exact: true }).click()
  await page.getByRole("button", { name: "Back to issues" }).click()
  await page
    .getByRole("region", { name: "Done" })
    .getByRole("button", { name: /^Open DES-128/ })
    .waitFor()

  await page.reload()
  await page.getByRole("menuitem", { name: "Design profile: ChatGPT" }).waitFor()
  assert.equal(await page.locator("html").getAttribute("data-design-system"), "notion")

  await page.goto(origin + "/recreations/linear")
  await page.locator('[data-issues-ready="true"]').waitFor()
  const sidebar = page.locator(".lr-sidebar")
  const nested = sidebar.getByRole("button", { name: "Studio issues", exact: true })
  const link = sidebar.getByRole("button", { name: "My issues", exact: true })
  await page.waitForFunction(() => {
    const sidebar = document.querySelector('[data-lr-profile="linear"]')
    return (
      sidebar &&
      [...sidebar.querySelectorAll("button")].some(
        (button) =>
          button.getAttribute("aria-label") === "Studio issues" &&
          button.getBoundingClientRect().width > 100,
      )
    )
  })
  await nested.waitFor()
  await link.waitFor()
  const [nestedBox, linkBox] = await Promise.all([nested.boundingBox(), link.boundingBox()])
  assert.ok(nestedBox && linkBox)
  assert.ok(Math.abs(nestedBox.x - linkBox.x) < 1, "Nested item uses the same row start")
  assert.ok(
    Math.abs(nestedBox.x + nestedBox.width - linkBox.x - linkBox.width) < 1,
    "Nested row fills the sidebar",
  )

  const seededRow = page
    .getByRole("button", { name: /^Open DES-128/ })
    .locator("xpath=ancestor::li[1]")
  assert.deepEqual(
    await seededRow.locator(".lr-title").evaluate((el) => {
      const css = getComputedStyle(el)
      return [css.fontSize, css.lineHeight]
    }),
    ["13px", "normal"],
  )
  assert.equal(
    await seededRow
      .getByRole("button", { name: "Change labels for DES-128" })
      .evaluate((el) => getComputedStyle(el).fontSize),
    "12px",
  )
  assert.equal(await seededRow.locator("button button").count(), 0)

  const titleHit = seededRow.getByRole("button", { name: /^Open DES-128/ })
  assert.deepEqual(
    await seededRow.evaluate((row) => {
      const css = getComputedStyle(row)
      const inset =
        row.getBoundingClientRect().left - row.parentElement.getBoundingClientRect().left
      return [css.borderBlockEndWidth, css.backgroundColor, inset]
    }),
    ["0px", "rgba(0, 0, 0, 0)", 4],
  )
  await titleHit.hover()
  assert.equal(
    await titleHit.evaluate((el) => getComputedStyle(el).backgroundColor),
    "rgba(0, 0, 0, 0)",
  )
  assert.notEqual(
    await seededRow.evaluate((el) => getComputedStyle(el).backgroundColor),
    "rgba(0, 0, 0, 0)",
  )
  const linearPills = seededRow.locator('.lr-property-button[data-pill="true"]')
  assert.deepEqual(
    await linearPills.evaluateAll((els) =>
      els.map((el) => {
        const css = getComputedStyle(el)
        return [css.height, css.borderTopLeftRadius]
      }),
    ),
    [
      ["24px", "999px"],
      ["24px", "999px"],
    ],
  )
  await titleHit.press("l")
  const labelsMenu = page.getByRole("dialog", { name: "Change labels for DES-128" })
  const labelSearch = labelsMenu.getByRole("combobox", { name: "Search labels" })
  await labelSearch.waitFor()
  assert.equal(await labelSearch.getAttribute("placeholder"), "Change or add labels…")
  await labelsMenu.getByText("Suggestions", { exact: true }).waitFor()
  await labelsMenu.getByText("Team labels", { exact: true }).waitFor()
  await labelsMenu.locator('.lr-label-selection[data-checked="true"]').waitFor()
  assert.equal(
    await labelsMenu
      .locator('[data-slot="command-item"][data-selected="true"]')
      .evaluate((el) => getComputedStyle(el, "::before").content),
    "none",
  )
  const checked = labelsMenu.getByRole("option", { name: "Design, selected", exact: true })
  const unchecked = labelsMenu.getByRole("option", { name: "Improvement", exact: true })
  const boxColors = (item) =>
    item.locator(".lr-label-selection").evaluate((el) => {
      const css = getComputedStyle(el)
      const mark = el.querySelector("svg")
      return [css.backgroundColor, css.borderTopColor, mark && getComputedStyle(mark).color]
    })
  const checkedAtRest = await boxColors(checked)
  const uncheckedAtRest = await boxColors(unchecked)
  assert.notEqual(checkedAtRest[0], "rgba(0, 0, 0, 0)")
  assert.notEqual(checkedAtRest[2], null)
  assert.equal(uncheckedAtRest[1], "rgba(0, 0, 0, 0)")
  await unchecked.hover()
  assert.notEqual((await boxColors(unchecked))[1], uncheckedAtRest[1])
  assert.deepEqual(await boxColors(checked), checkedAtRest)
  await checked.hover()
  assert.deepEqual(await boxColors(checked), checkedAtRest)
  await labelSearch.press("ArrowDown")
  assert.equal(
    await labelsMenu.locator('[data-slot="command"]').getAttribute("data-keyboard"),
    "true",
  )
  await labelSearch.press("Escape")
  await labelsMenu.waitFor({ state: "hidden" })

  await page.getByRole("button", { name: "Create issue", exact: true }).click()
  const newIssue = page.getByRole("dialog", { name: "New issue" })
  await newIssue.getByLabel("Issue title").fill("Verify local issue storage")
  await newIssue
    .getByLabel("Issue description")
    .fill("Confirm edits survive reloading the workspace.")
  await newIssue.getByRole("button", { name: "Create issue" }).click()
  await page.getByRole("heading", { name: "Verify local issue storage" }).waitFor()
  const id = (await page.locator(".lr-header .lr-id").textContent()).trim()
  await page.getByRole("button", { name: "Back to issues" }).click()

  async function choose(field, option) {
    await page.getByRole("button", { name: `Change ${field} for ${id}` }).click()
    const input = page.getByRole("combobox", { name: `Search ${field}` })
    await input.fill(option)
    await page.getByRole("option", { name: option, exact: true }).click()
  }
  await choose("priority", "Urgent")
  await choose("assignee", "Priya Shah")
  await choose("project", "Mobile Preview")
  await choose("labels", "Bug")
  await page.getByRole("combobox", { name: "Search labels" }).fill("Accessibility")
  await page.getByRole("option", { name: "Accessibility", exact: true }).click()
  await page.keyboard.press("Escape")
  await choose("status", "In Review")

  const title = page.getByRole("button", { name: `Open ${id}: Verify local issue storage` })
  await title.click({ button: "right" })
  await page.getByRole("menuitem", { name: "Edit issue" }).click()
  const edit = page.getByRole("dialog", { name: "Edit issue" })
  await edit.getByLabel("Issue title").fill("Locally persisted issue")
  await edit.getByRole("button", { name: "Save changes" }).click()
  await page.reload()
  const persisted = page.getByRole("button", { name: `Open ${id}: Locally persisted issue` })
  await page.locator('[data-issues-ready="true"]').waitFor()
  await persisted.waitFor()
  for (const [field, value] of [
    ["priority", "Urgent"],
    ["assignee", "Priya Shah"],
    ["project", "Mobile Preview"],
    ["labels", "Bug, Accessibility"],
  ]) {
    const fieldButton = page.getByRole("button", { name: `Change ${field} for ${id}` })
    const describedBy = await fieldButton.getAttribute("aria-describedby")
    assert.match(await page.locator(`[id="${describedBy}"]`).textContent(), new RegExp(value))
  }
  await persisted.click({ button: "right" })
  await page.getByRole("menuitem", { name: "Duplicate issue" }).click()
  await page.getByRole("heading", { name: "Locally persisted issue (copy)" }).waitFor()
  await page.getByRole("button", { name: "Back to issues" }).click()
  await persisted.click({ button: "right" })
  await page.getByRole("menuitem", { name: "Delete issue" }).click()
  await page.getByRole("alertdialog").getByRole("button", { name: "Delete issue" }).click()
  await persisted.waitFor({ state: "hidden" })
  await page.reload()
  await page
    .getByRole("button", { name: /^Open DES-.*Locally persisted issue \(copy\)$/ })
    .waitFor()
  assert.equal(await persisted.count(), 0)

  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto(origin + "/recreations/youtube?v=4&scheme=dark")
  await watchTitle.waitFor()
  assert.match(await stage.getAttribute("class"), /\bdark\b/)
  await watchChrome()
  await videoSearch.waitFor({ state: "hidden" })
  const openSearch = page.getByRole("button", { name: "Open search" })
  await openSearch.click()
  await videoSearch.waitFor()
  assert.equal(await videoSearch.evaluate((input) => document.activeElement === input), true)
  await videoSearch.press("Escape")
  await videoSearch.waitFor({ state: "hidden" })
  assert.equal(await openSearch.evaluate((button) => document.activeElement === button), true)
  const compactPlayer = await player.boundingBox()
  const compactRelated = await related.boundingBox()
  assert.ok(
    compactPlayer && compactRelated && compactPlayer.y + compactPlayer.height < compactRelated.y,
  )
  assert.equal(
    await page.locator(".yt-main").evaluate((el) => el.scrollWidth > el.clientWidth),
    false,
  )
  await page.getByRole("button", { name: "Comments · 2", exact: true }).click()
  assert.equal(
    await page
      .locator("#yt-comments-heading")
      .evaluate((heading) => heading === document.activeElement),
    true,
  )
  await page.getByRole("button", { name: "Toggle YouTube sidebar" }).click()
  await navigation.getByRole("button", { name: "Home", exact: true }).waitFor()
  await page.getByRole("button", { name: "Close YouTube sidebar" }).click()
  await navigation.waitFor({ state: "hidden" })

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

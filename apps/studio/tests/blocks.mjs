import assert from "node:assert/strict"
import { readdirSync, readFileSync } from "node:fs"

import { lengths, expectStyle } from "./styles.mjs"

const root = new URL("../../../packages/ui/src/", import.meta.url)
const ids = (dir) =>
  readdirSync(new URL(dir, root))
    .filter((name) => name.endsWith(".tsx"))
    .map((name) => name.slice(0, -4))
    .sort()
const linkIds = (locator) =>
  locator.evaluateAll((links) => links.map((link) => link.pathname.split("/").at(-1)).sort())

export async function checkRebuild(page) {
  const button =
    'article:has(> a[href="/blocks/build-monitor"]) [data-slot="card-footer"] .ui-button'
  await expectStyle(
    button,
    {
      height: "--ui-control-sm",
      fontSize: "--ui-control-text",
      gap: "--ui-control-gap",
      paddingInline: "--ui-control-gutter",
    },
    page,
  )
  await expectStyle(button + " svg", { width: "--control-icon", height: "--control-icon" }, page)
}

export async function checkBlocks(page, origin, profiles) {
  await page.goto(origin + "/?profile=neutral")
  const links = page.locator('article > a[href^="/blocks/"]')
  await links.first().waitFor()
  const blocks = ids("blocks")
  const components = ids("components")
  assert.deepEqual(await linkIds(links), blocks)
  const nav = page.getByRole("navigation", { name: "Components", exact: true })
  assert.deepEqual(await linkIds(nav.getByRole("link")), components)
  const savings = page.getByRole("article", { name: "Savings goal" })
  const editor = page.getByRole("article", { name: "Note editor" })
  const note = editor.getByRole("textbox")
  const picker = page.getByLabel("Design system", { exact: true })
  for (const system of profiles) {
    await page.setViewportSize({ width: 1280, height: 800 })
    await picker.selectOption(system)
    assert.equal(await page.locator("html").getAttribute("data-design-system"), system)
    if (system === "neutral") await checkRebuild(page)
    const form = 'article[aria-label="Savings goal"]'
    await expectStyle(form + " form", { gap: "--ui-space-section" }, page)
    await expectStyle(form + " [data-slot=field]", { gap: "--ui-space-inline" }, page)
    await expectStyle(
      form + " [data-slot=card-content]",
      { paddingInline: "--ui-space-section" },
      page,
    )
    await expectStyle(
      'article[aria-label="Launch checklist"] [data-slot=item]',
      {
        gap: "--ui-space-row",
        paddingInline: "--ui-space-inline",
      },
      page,
    )
    const workspace = page.getByRole("article", { name: "Workspace sidebar" })
    const notifications = page.getByRole("article", { name: "Notification settings" })
    const checklist = page.getByRole("article", { name: "Launch checklist" })
    for (const icons of [
      checklist.getByRole("checkbox"),
      page.getByRole("button", { name: "Rebuild", exact: true }).locator("svg"),
      page.getByRole("button", { name: "View full report", exact: true }).locator("svg"),
      page.getByRole("button", { name: "Continue", exact: true }).locator("svg"),
      notifications.locator("label:has([data-slot=switch]) > svg"),
      workspace.locator('[data-sidebar="menu-button"] > svg:first-child'),
      workspace.locator('[data-slot="collapsible-trigger"] > svg'),
    ]) {
      const boxes = await icons.evaluateAll((nodes) =>
        nodes.map((icon) => {
          const { width, height } = icon.getBoundingClientRect()
          return [width, height]
        }),
      )
      assert.ok(boxes.length > 0)
      for (const [width, height] of boxes) {
        assert.ok(width > 0)
        assert.equal(width, height, "Square control icons")
      }
    }
    for (const name of ["Team access", "Team chat"]) {
      await expectStyle(
        `article[aria-label="${name}"] [data-slot=avatar-fallback]`,
        {
          width: "--ui-avatar-lg",
          height: "--ui-avatar-lg",
          fontSize: "--ui-avatar-text-lg",
        },
        page,
      )
    }
    for (const mode of ["dark", "light"]) {
      if (
        (await page.locator("html").evaluate((root) => root.classList.contains("dark"))) !==
        (mode === "dark")
      ) {
        await page.getByRole("button", { name: "Switch to " + mode + " mode" }).click()
      }
      for (const width of [1280, 768, 320, 375]) {
        await page.setViewportSize({ width, height: 800 })
        const fields = await savings
          .locator("input[name=name], [data-slot=input-group], button[name=date]")
          .evaluateAll((nodes) =>
            nodes.map((node) => {
              const { backgroundColor, borderRadius, height } = getComputedStyle(node)
              return { backgroundColor, borderRadius, height }
            }),
          )
        assert.equal(fields.length, 3)
        assert.deepEqual(
          fields[2],
          fields[0],
          `${system} date and name fields, ${mode} at ${width}px`,
        )
        assert.deepEqual(
          fields[2],
          fields[1],
          `${system} date and amount fields, ${mode} at ${width}px`,
        )
        const compactHeight = (await lengths(page, ["menu-row"]))["menu-row"]
        const rows = page.locator(
          [
            'article[aria-label="Build monitor"] [data-slot=trace] > *',
            'article[aria-label="Launch checklist"] [data-slot=item]',
            'article[aria-label="Notification settings"] label:has([data-slot=switch])',
            'article[aria-label="File browser"] [data-slot=item-button]',
          ].join(", "),
        )
        assert.deepEqual(
          await rows.evaluateAll((items) =>
            items.map((item) => parseFloat(getComputedStyle(item).height)),
          ),
          Array(12).fill(compactHeight),
          `${system} compact rows at ${width}px`,
        )
        const more = editor.getByRole("menuitem", { name: "Edit" })
        assert.ok(
          await more.evaluate((button) => {
            const box = button.getBoundingClientRect()
            const icon = button.querySelector("svg").getBoundingClientRect()
            return (
              box.width === box.height &&
              Math.abs(icon.left + icon.width / 2 - box.left - box.width / 2) < 0.5 &&
              Math.abs(icon.top + icon.height / 2 - box.top - box.height / 2) < 0.5
            )
          }),
          `${system} square, centered edit trigger at ${width}px`,
        )
        const field = await note.evaluate((node) => ({
          height: node.offsetHeight,
          overflow: node.scrollHeight - node.clientHeight,
        }))
        assert.ok(
          field.height < 100 && field.overflow <= 1,
          `${system} sample note fits at ${width}px`,
        )
        const digits = page.locator("article [data-slot=input-otp-slot]")
        assert.equal(await digits.count(), 6)
        assert.ok(
          await digits.evaluateAll((slots) => slots.every((slot) => slot.offsetHeight >= 44)),
        )
        const times = page.locator("article [data-slot=trace-description]")
        const ends = await times.evaluateAll((nodes) =>
          nodes.map((node) => Math.round(node.getBoundingClientRect().right)),
        )
        assert.equal(ends.length, 3)
        assert.equal(new Set(ends).size, 1, "Build durations align at the trailing edge")
        await page.waitForFunction(() => {
          const cards = Array.from(document.querySelectorAll("article"), (node) =>
            node.getBoundingClientRect(),
          )
          const chart = document.querySelector('article [data-slot="chart"]')
          if (!chart || chart.clientWidth > chart.parentElement.clientWidth) return false
          const clipped = Array.from(document.querySelectorAll('article [data-slot="card"]')).some(
            (card) => card.scrollWidth > card.clientWidth + 1,
          )
          return (
            !clipped &&
            cards.length > 0 &&
            cards.every(
              (a, i) =>
                a.width > 0 &&
                a.left >= 0 &&
                a.right <= window.innerWidth &&
                cards
                  .slice(i + 1)
                  .every(
                    (b) =>
                      a.right <= b.left ||
                      a.left >= b.right ||
                      a.bottom <= b.top ||
                      a.top >= b.bottom,
                  ),
            )
          )
        })
      }
    }
  }
  await page.getByRole("button", { name: "Switch to dark mode" }).click()
  await page.getByRole("button", { name: "Toggle Sidebar" }).click()
  await page.getByRole("searchbox", { name: "Search components" }).fill("input otp")
  assert.deepEqual(await linkIds(nav.getByRole("link")), ["input-otp"])
  await page.keyboard.press("Escape")
  await page.setViewportSize({ width: 1280, height: 800 })
  const search = page.getByRole("searchbox", { name: "Search blocks" })
  await search.fill("input-otp")
  assert.deepEqual(await linkIds(page.locator("article:visible > a")), ["device-pairing"])
  await search.fill("")
  const workspace = page.getByRole("article", { name: "Workspace sidebar" })
  await workspace.getByRole("button", { name: "Search workspace" }).click()
  const find = workspace.getByRole("searchbox")
  await find.fill("Interview prep")
  await workspace.getByRole("button", { name: "Interview prep" }).click()
  await find.press("Escape")
  await workspace.getByRole("button", { name: "New chat" }).click()
  await workspace.getByText("Untitled chat 1").waitFor()
  await savings.getByRole("button", { name: "Create goal" }).click()
  assert.equal(await savings.getByLabel("Goal name").getAttribute("aria-invalid"), "true")
  await savings.getByRole("button", { name: "Reset" }).click()
  await editor.getByRole("button", { name: "Font size, 14 pixels" }).click()
  await page.getByRole("button", { name: "Larger text" }).click()
  assert.equal(await note.evaluate((node) => getComputedStyle(node).fontSize), "15px")
  await page.keyboard.press("Escape")
  await editor.getByRole("menuitem", { name: "Edit" }).click()
  await page.getByRole("menuitem", { name: "Reset formatting" }).click()
  assert.equal(await note.evaluate((node) => getComputedStyle(node).fontSize), "14px")
  await note.press("Control+b")
  assert.equal(
    await editor.getByRole("button", { name: "Bold" }).getAttribute("aria-pressed"),
    "true",
  )
  assert.equal(
    await page.locator('[data-slot="sidebar"][data-variant="inset"]').getAttribute("data-state"),
    "expanded",
  )
  const setup = page.getByRole("article", { name: "Workspace setup" })
  await setup.getByRole("radio", { name: "Team" }).check()
  await setup.getByRole("button", { name: "Continue" }).click()
  await setup.getByText("Team workspace selected").waitFor()
  await links.first().click()
  await page.waitForURL(origin + "/blocks/workspace-sidebar")
  await page.setViewportSize({ width: 375, height: 800 })
  const wrap = page.getByRole("button", { name: "Wrap lines" })
  await wrap.click()
  assert.equal(
    await page
      .locator('[aria-label="Block source"] pre')
      .evaluate((el) => el.scrollWidth <= el.clientWidth),
    true,
  )
  await page.setViewportSize({ width: 1280, height: 800 })
  await page.getByRole("link", { name: "Back to blocks" }).click()
  await page.waitForFunction(
    () => document.activeElement?.getAttribute("href") === "/blocks/workspace-sidebar",
  )
  // Open the block directly so there is no outgoing gallery ref to fall back on.
  await page.goto(origin + "/blocks/workspace-sidebar")
  await wrap.click()
  await page.waitForFunction(
    () =>
      document.querySelector('button[aria-label="Wrap lines"]')?.getAttribute("aria-pressed") ===
      "true",
  )
  await page.getByRole("link", { name: "Back to blocks" }).click()
  await page.waitForFunction(
    () => document.activeElement?.getAttribute("href") === "/blocks/workspace-sidebar",
  )
  const covered = new Set()
  for (const id of blocks) {
    await page.goto(origin + "/blocks/" + id)
    const source = readFileSync(new URL("blocks/" + id + ".tsx", root), "utf8")
    const expected = [
      ...new Set(
        Array.from(source.matchAll(/@amenus\/ui\/components\/([\w-]+)/g), (match) => match[1]),
      ),
    ].sort()
    const used = page.getByRole("navigation", { name: "Components used" })
    await used.waitFor()
    assert.deepEqual(await linkIds(used.getByRole("link")), expected, id)
    expected.forEach((name) => covered.add(name))
    await page.locator('main [data-slot="card"]').first().waitFor()
    const lines = page.locator('[aria-label="Block source"] [data-slot="code-block-line-content"]')
    await lines.first().waitFor()
    const code = await lines.evaluateAll((nodes) =>
      nodes.map((node) => (node.textContent === "\n" ? "" : node.textContent)).join("\n"),
    )
    assert.equal(code.trimEnd(), source.trimEnd(), id)
  }
  assert.deepEqual([...covered].sort(), components)
  console.log("Checked " + blocks.length + " blocks covering " + covered.size + " UI components")
}

import assert from "node:assert/strict"
import { fileURLToPath } from "node:url"
import { chromium } from "playwright-core"

// Run against the production CSS, including Tailwind's class detection and layer order.
// No server, network access, or private reference archives are needed.
const browser = await chromium.launch(
  process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : { channel: "chrome" },
)

try {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } })
  const errors = []
  page.on("pageerror", (error) => errors.push(error.message))
  page.setDefaultTimeout(5000)
  const origin = "http://localhost"
  await page.route("**/*", (route) => {
    const url = new URL(route.request().url())
    if (url.origin !== origin) return route.abort()
    const path = url.pathname.startsWith("/assets/") ? url.pathname : "/index.html"
    return route.fulfill({ path: fileURLToPath(new URL("../dist" + path, import.meta.url)) })
  })

  const picker = page.getByLabel("Design system", { exact: true })
  const choose = async (system) => {
    await picker.selectOption(system)
    // Let any outstanding transitions from the previous profile finish.
    await page.evaluate(async () => {
      document.body.getBoundingClientRect()
      await Promise.allSettled(
        document
          .getAnimations()
          .filter((animation) => animation instanceof CSSTransition)
          .map((animation) => animation.finished),
      )
    })
  }
  const expectStyle = async (selector, expected) => {
    const actual = await page
      .locator(selector)
      .first()
      .evaluate((element, properties) => {
        const style = getComputedStyle(element)
        return Object.fromEntries(properties.map((property) => [property, style[property]]))
      }, Object.keys(expected))
    assert.deepEqual(actual, expected, selector + " " + JSON.stringify(actual))
  }

  await page.goto(origin)
  assert.equal(await picker.inputValue(), "linear")
  await expectStyle('[data-slot="sidebar-container"]', { width: "244px" })
  await expectStyle('[data-slot="sidebar-menu-button"]', {
    height: "28px",
    fontSize: "13px",
    fontWeight: "500",
  })
  const sidebarIcons = '[data-slot="sidebar-menu-button"] > svg:first-child'
  await expectStyle(sidebarIcons, { width: "14px", strokeWidth: "2px" })
  await expectStyle("main h2 button", { height: "36px" })
  await expectStyle("main a", { height: "44px" })
  await choose("chatgpt")
  await expectStyle('[data-slot="sidebar-container"]', { width: "340px" })
  await expectStyle('[data-slot="sidebar-menu-button"]', {
    height: "35px",
    fontSize: "14px",
    fontWeight: "400",
    padding: "6px 8px 6px 10px",
  })
  // Measure the artwork including its stroke, independently of the sidebar's icon slot.
  const icons = await page.locator(sidebarIcons).evaluateAll((elements) =>
    elements.map((svg) => {
      const box = svg.getBoundingClientRect()
      const row = svg.parentElement.getBoundingClientRect()
      const scale = svg.getScreenCTM().a
      const stroke = parseFloat(getComputedStyle(svg).strokeWidth) * scale
      return {
        width: svg.getBBox().width * scale + stroke,
        stroke,
        center: box.x + box.width / 2 - row.x,
        labelStart: svg.nextElementSibling.getBoundingClientRect().x - row.x,
      }
    }),
  )
  assert.ok(icons.length > 0)
  for (const icon of icons) {
    assert.ok(icon.width >= 13 && icon.width <= 16, JSON.stringify(icon))
    assert.ok(Math.abs(icon.stroke - 1.25) < 0.05, JSON.stringify(icon))
    assert.equal(icon.center, 20)
    assert.equal(icon.labelStart, 36)
  }
  await page.goto(origin + "/components/message")
  assert.equal(await picker.inputValue(), "chatgpt")
  const bubble = '[data-slot="bubble-content"]'
  const composer = '[data-variant="composer"]'
  await expectStyle(bubble, {
    fontSize: "16px",
    lineHeight: "26px",
    height: "46px",
    borderRadius: "22px",
    padding: "10px 16px",
    backgroundColor: "rgb(23, 62, 118)",
  })
  await expectStyle(".ui-incoming > .ui-bubble-content", {
    padding: "0px",
    backgroundColor: "rgba(0, 0, 0, 0)",
  })
  await expectStyle(composer, { height: "52px", borderRadius: "26px", padding: "8px" })
  await expectStyle(composer + " input", { fontSize: "16px", lineHeight: "26px", padding: "0px" })
  await expectStyle(composer + ' button[type="submit"]', {
    width: "36px",
    backgroundColor: "rgb(44, 103, 197)",
  })
  const input = page.getByRole("textbox", { name: "Preview message" })
  await input.fill("Unsubmitted")
  await choose("linear")
  await expectStyle(bubble, { fontSize: "13px", lineHeight: "20px", borderRadius: "12px" })
  assert.equal(await input.inputValue(), "Unsubmitted")
  await choose("chatgpt")
  await page.getByRole("button", { name: "Light", exact: true }).click()
  await expectStyle(bubble, { backgroundColor: "rgb(232, 243, 254)", color: "rgb(12, 39, 74)" })
  await input.press("Enter")
  await page.getByText("Unsubmitted", { exact: true }).waitFor()

  // Menu portals live under body, outside the component stage.
  await page.goto(origin + "/components/dropdown-menu")
  await page.getByRole("button", { name: "Open menu" }).click()
  await expectStyle('[role="menu"]', {
    padding: "10px",
    borderRadius: "16px",
    backdropFilter: "blur(8px)",
  })
  await expectStyle('[role="menuitem"]', {
    minHeight: "36px",
    borderRadius: "12px",
    padding: "6px 10px",
  })
  await page.keyboard.press("Escape")
  await page.goto(origin + "/components/switch")
  await expectStyle("[role=switch]", { height: "19px", width: "32px" })
  await expectStyle('[role=switch] [data-slot="switch-thumb"]', {
    width: "13px",
    insetInlineStart: "3px",
  })
  await page.locator("[role=switch]").first().click()
  await choose("linear")
  await expectStyle("[role=switch]", { height: "18px" })
  assert.equal(await page.locator("[role=switch]").first().getAttribute("aria-checked"), "true")

  const stage = '[aria-label="Live component stage"] '
  await page.goto(origin + "/components/button")
  const action = stage + ".ui-button.ui-solid"
  await expectStyle(action, { height: "28px", fontSize: "12px", paddingInline: "10px" })
  await choose("chatgpt")
  await expectStyle(action, {
    height: "36px",
    fontSize: "14px",
    paddingInline: "12px",
    backgroundColor: "rgb(237, 237, 237)",
  })
  await expectStyle(stage + ".ui-solid.ui-accent", { backgroundColor: "rgb(44, 103, 197)" })
  await expectStyle(stage + ".ui-solid.ui-danger", { backgroundColor: "rgb(186, 38, 35)" })
  await expectStyle(stage + ".ui-outline.ui-danger", { color: "rgb(255, 103, 100)" })
  await expectStyle(stage + ".ui-control-icon.ui-control-sm", { height: "32px", width: "32px" })
  await page.locator(action).first().focus()
  await page.keyboard.press("Tab")
  await expectStyle(stage + ".ui-button:focus-visible", {
    outlineWidth: "2px",
    outlineOffset: "2px",
  })

  // A separator fills the seam. Neither adjacent outline should paint over it.
  await page.goto(origin + "/components/button-group")
  const horizontal = stage + '.ui-button-group[data-orientation="horizontal"]'
  const vertical = stage + '.ui-button-group[data-orientation="vertical"]'
  const divider = ' > [data-slot="button-group-separator"]'
  for (const system of ["chatgpt", "linear"]) {
    await choose(system)
    await page.getByRole("button", { name: "Report", exact: true }).hover()
    await expectStyle(horizontal + divider, { width: "1px", margin: "0px" })
    await expectStyle(horizontal + divider + " + button", {
      borderWidth: "1px 0px",
      borderRadius: "0px",
      boxShadow: "none",
    })
    await expectStyle(vertical + divider, { height: "1px", margin: "0px" })
    await expectStyle(vertical + divider + " + button", {
      borderWidth: "0px 1px",
      borderRadius: "0px",
      boxShadow: "none",
    })
    await page
      .locator(horizontal + " > button")
      .first()
      .focus()
    await page.keyboard.press("Tab")
    await expectStyle(horizontal + " > button:focus-visible", { outlineStyle: "solid" })
  }
  await page.getByRole("button", { name: "LTR", exact: true }).click()
  await expectStyle(horizontal + " > button", { borderRadius: "0px 8px 8px 0px" })

  await page.goto(origin + "/components/input")
  for (const [system, heights] of [
    ["linear", [20, 24, 28, 32]],
    ["chatgpt", [24, 32, 36, 40]],
  ]) {
    await choose(system)
    for (const [i, size] of ["xs", "sm", "default", "lg"].entries()) {
      const row = stage + 'div:has(> input[aria-label="Invite email (' + size + ')"]) > '
      for (const element of ["input", "button"])
        await expectStyle(row + element, { height: heights[i] + "px" })
    }
  }

  // An application can introduce a third profile without a React branch.
  await page.goto(origin + "/components/button")
  await page.addStyleTag({
    content: `
    :root[data-design-system="test"] { --ui-control: 42px; --ui-control-radius: 4px; }
    @layer components {
      :root[data-design-system="test"] .ui-button.ui-outline:hover { text-decoration: underline; }
    }
  `,
  })
  await page.evaluate(() => {
    document.documentElement.dataset.designSystem = "test"
  })
  await expectStyle(action, { height: "42px", borderRadius: "4px" })
  const outline = stage + ".ui-button.ui-outline"
  await page.locator(outline).first().hover()
  await expectStyle(outline, { textDecorationLine: "underline" })
  assert.deepEqual(errors, [])
  console.log("Design system checks passed")
} finally {
  await browser.close()
}

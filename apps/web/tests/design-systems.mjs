import { checkBlocks } from "./blocks.mjs"
import assert from "node:assert/strict"
import { fileURLToPath, pathToFileURL } from "node:url"
import { chromium } from "playwright-core"
import { checkSystemMap } from "./system-map.mjs"
import { checkCatalog } from "./catalog-geometry.mjs"

// Run against the production CSS, including Tailwind's class detection and layer order.
// No server, network access, or private reference archives are needed.
const origin = "http://localhost"
const errors = []

// Emulating deviceScaleFactor alone changes media queries, but Chrome still
// rounds fractional border widths to the host's physical pixel grid.
const launch = (scale) =>
  chromium.launch({
    ...(process.env.CHROME_PATH
      ? { executablePath: process.env.CHROME_PATH }
      : { channel: "chrome" }),
    args: [`--force-device-scale-factor=${scale}`],
  })

async function docsPage(browser, deviceScaleFactor) {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 }, deviceScaleFactor })
  page.on("pageerror", (error) => errors.push(error.message))
  page.setDefaultTimeout(5000)
  await page.route("**/*", (route) => {
    const url = new URL(route.request().url())
    if (url.origin !== origin) return route.abort()
    const path = url.pathname.startsWith("/assets/") ? url.pathname : "/index.html"
    return route.fulfill({ path: fileURLToPath(new URL("../dist" + path, import.meta.url)) })
  })
  return page
}

// Compare the same layout roles in the built catalog and the original captures.
// No account identifiers, row labels, or archive paths are stored in fixtures.
async function rowGeometry(rows, count) {
  await rows.nth(count - 1).waitFor({ state: "visible" })
  return rows.evaluateAll((elements, count) => {
    const boxes = elements.slice(0, count).map((element) => element.getBoundingClientRect())
    return boxes.map(({ top, height }) => ({ top: top - boxes[0].top, height }))
  }, count)
}

async function compareArchive(target, file, selector, catalogSelector, count) {
  if (!file) return
  const source = await target
    .context()
    .browser()
    .newPage({
      javaScriptEnabled: false,
      deviceScaleFactor: 2,
      viewport: { width: 1440, height: 1100 },
    })
  try {
    source.setDefaultTimeout(5000)
    await source.route(/^https?:/, (route) => route.abort())
    await source.goto(pathToFileURL(file).href)
    const reference = await rowGeometry(source.locator(selector), count)
    const catalog = await rowGeometry(target.locator(catalogSelector), count)
    assert.deepEqual(catalog, reference, catalogSelector + " vs archived " + selector)
    console.log("Matched archive geometry for " + catalogSelector)
  } finally {
    await source.close()
  }
}

const browser = await launch(1)
try {
  const page = await docsPage(browser, 1)
  const picker = page.getByLabel("Design system", { exact: true })
  const settle = async (target = page) => {
    await target.evaluate(async () => {
      document.body.getBoundingClientRect()
      // Chrome can defer the finished promise for offscreen message content
      // even when its transition has ended. Read the animation state each frame.
      const transitions = document
        .getAnimations()
        .filter((animation) => animation instanceof CSSTransition)
      while (transitions.some((animation) => animation.playState === "running")) {
        await new Promise((resolve) => requestAnimationFrame(resolve))
      }
    })
  }
  const choose = async (system, target = page) => {
    await target.getByLabel("Design system", { exact: true }).selectOption(system)
    await settle(target)
  }
  const expectStyle = async (selector, expected, target = page, pseudo = null) => {
    const actual = await target
      .locator(selector)
      .first()
      .evaluate(
        (element, { properties, pseudo }) => {
          const style = getComputedStyle(element, pseudo)
          return Object.fromEntries(properties.map((property) => [property, style[property]]))
        },
        { properties: Object.keys(expected), pseudo },
      )
    assert.deepEqual(actual, expected, selector + (pseudo ?? "") + " " + JSON.stringify(actual))
  }
  const expectControlRow = async (selector, height, { wraps = false } = {}) => {
    const boxes = await page.locator(selector).evaluateAll((controls) =>
      controls.map((control) => {
        const { top, height, width } = control.getBoundingClientRect()
        const { paddingInline } = getComputedStyle(control)
        return {
          top,
          height,
          width,
          paddingInline,
          iconOnly: control.classList.contains("ui-control-icon"),
        }
      }),
    )
    assert.ok(boxes.length >= 2, selector)
    for (const box of boxes) {
      assert.equal(box.height, height, selector)
      if (!wraps) assert.equal(box.top, boxes[0].top, selector)
      if (box.iconOnly) {
        assert.equal(box.width, height, selector)
        assert.equal(box.paddingInline, "0px", selector)
      }
    }
  }
  const catalogControls =
    "header .ui-toolbar:first-child > :is(.ui-field, .ui-button), header select"
  const searchGroup = 'header [data-slot="input-group"]:has(> input[type="search"])'
  const inactiveItem = '[data-slot="sidebar-menu-button"][aria-pressed="false"]'

  // Measured from consecutive rows, independent of the implementation tokens.
  // ChatGPT project/chat tops were 300, 337, 374. Its top shortcuts use a
  // different height. Linear link tops were 58, 87, 116.
  const sidebarRows = {
    cult: { height: 28, step: 30 },
    chatgpt: { height: 36, step: 37 },
    linear: { height: 28, step: 29 },
    notion: { height: 30, step: 31 },
  }
  const expectSidebarRows = async (target, { height, step }) => {
    const menu = target.locator('[data-slot="sidebar-menu"]').first()
    await menu.waitFor()
    const rows = await menu.locator('[data-slot="sidebar-menu-button"]').evaluateAll((buttons) =>
      buttons.map((button) => {
        const row = button.getBoundingClientRect()
        const centers = Array.from(
          button.querySelectorAll(":scope > svg, :scope > span"),
          (part) => {
            const box = part.getBoundingClientRect()
            return box.top + box.height / 2 - row.top
          },
        )
        return { top: row.top, height: row.height, centers }
      }),
    )
    assert.ok(rows.length >= 3)
    for (const [index, row] of rows.entries()) {
      assert.equal(row.height, height, `Sidebar row ${index} height`)
      assert.equal(row.top - rows[0].top, index * step, `Sidebar row ${index} offset`)
      for (const center of row.centers)
        assert.equal(center, height / 2, `Sidebar row ${index} center`)
    }
  }

  // Notion uses the same base tint for an idle selection and an unselected
  // hover. Selected text stays brighter, and pointer down doubles the alpha.
  const expectNotionFeedback = async (target, dark, controls) => {
    const hover = dark ? "rgba(255, 255, 255, 0.055)" : "rgba(33, 27, 23, 0.05)"
    const filledHover = dark
      ? "color(srgb 1 1 1 / 0.0823529)"
      : "color(srgb 0.129412 0.105882 0.0901961 / 0.0764706)"
    const pressed = dark
      ? "color(srgb 1 1 1 / 0.109804)"
      : "color(srgb 0.129412 0.105882 0.0901961 / 0.101961)"
    for (const [selector, selected] of controls) {
      const control = target.locator(selector).first()
      if (selected)
        await expectStyle(
          selector,
          { backgroundColor: hover, color: dark ? "rgb(240, 239, 237)" : "rgb(44, 44, 43)" },
          target,
        )
      await control.hover()
      await settle(target)
      const backgroundColor = selected ? filledHover : hover
      await expectStyle(selector, { backgroundColor }, target)
      await target.mouse.down()
      await settle(target)
      await expectStyle(selector, { backgroundColor: pressed }, target)
      // Release outside the control to avoid changing the current selection.
      await target.mouse.move(0, 0)
      await target.mouse.up()
      await settle(target)
      await expectStyle(
        selector,
        { backgroundColor: selected ? hover : "rgba(0, 0, 0, 0)" },
        target,
      )
    }
  }

  const expectLinearCatalog = async (target, width, darkBorder, lightBorder) => {
    const row = 'main label[data-slot="item"]'
    await expectSidebarRows(target, sidebarRows.linear)
    for (const [mode, border, hover] of [
      ["dark", darkBorder, "lch(9.345 0.85 272)"],
      ["light", lightBorder, "lch(94.44 0.5 282)"],
    ]) {
      const color = mode === "dark" ? "lch(60.621 1.2 272)" : "lch(37.776 1.25 282)"
      await expectStyle(inactiveItem + " > span", { color }, target)
      await expectStyle(
        '[data-slot="sidebar-menu-button"][aria-pressed="true"]',
        {
          backgroundColor: mode === "dark" ? "lch(13.845 1.3 272)" : "lch(89.54 0.5 282)",
        },
        target,
      )
      await target.locator(inactiveItem).first().hover()
      await expectStyle(
        inactiveItem,
        {
          backgroundColor: mode === "dark" ? "lch(8.445 1.3 272)" : "lch(91.64 0.5 282)",
        },
        target,
      )
      await target.mouse.move(0, 0)
      await expectStyle(inactiveItem + " > svg", { color }, target)
      await expectStyle("main", { borderTopWidth: width, borderTopColor: border }, target)
      const geometry = { height: "28px", borderRadius: "8px", borderWidth: width }
      await expectStyle(searchGroup, geometry, target)
      await expectStyle(
        "[data-slot=sidebar-header] fieldset .ui-button",
        { ...geometry, paddingInline: "10px" },
        target,
      )
      await expectStyle("header select", { ...geometry, paddingInline: "10px 26px" }, target)
      await expectStyle(
        "header [data-slot=native-select-icon]",
        {
          insetInlineEnd: width === "1px" ? "11px" : "10.5px",
        },
        target,
      )
      await expectStyle(
        "main header > div",
        { borderBottomWidth: width, borderBottomColor: border },
        target,
      )
      await target.locator(row).first().hover()
      await expectStyle(row, { backgroundColor: hover, transitionDuration: "0s" }, target)
      const toggle = target.getByLabel(`Switch to ${mode === "dark" ? "light" : "dark"} mode`)
      await toggle.click()
      await expectStyle(row, { backgroundColor: "rgba(0, 0, 0, 0)" }, target)
    }
  }

  const openPreview = async (target, system, id, dark) => {
    await target.goto(origin + "/components/" + id)
    await choose(system, target)
    const mode = dark ? "Dark" : "Light"
    if ((await target.locator("html").evaluate((el) => el.classList.contains("dark"))) !== dark) {
      await target.getByRole("button", { name: mode, exact: true }).click()
      await settle(target)
    }
  }

  // GeoSpatios › Documents, general.displayNames-control. The visible edge
  // and the card's low shadow are separate layers on the same pseudo-element.
  const expectLinearPicker = async (target, retina, dark) => {
    const thin = retina ? "0.5px" : "1px"
    const low = dark
      ? "lch(0 0 0 / 0.3) 0px 0.5px 1px 1px"
      : "lch(0 0 0 / 0.02) 0px 3px 6px -2px, lch(0 0 0 / 0.04) 0px 1px 1px 0px"
    const stroke = (alpha) => `lch(${dark ? 100 : 0} 0 0 / ${alpha}) 0px 0px 0px ${thin}, ${low}`
    const [rest, hover] = dark
      ? retina
        ? [0.149, 0.248]
        : [0.099, 0.124]
      : [retina ? 0.088 : 0.103, 0.147]

    await openPreview(target, "linear", "select", dark)
    await expectStyle(
      "[data-slot=card]",
      {
        backgroundColor: dark ? "lch(12.945 1.3 272)" : "lch(100 0 282)",
        boxShadow: low,
        outlineWidth: thin,
        borderRadius: "10px",
      },
      target,
    )
    const trigger = "#display-names"
    await expectStyle(
      trigger,
      {
        height: "30px",
        marginBlock: "1px",
        padding: "1px 28px 1px 10px",
        border: thin + " solid rgba(0, 0, 0, 0)",
        borderRadius: "8px",
        backgroundClip: "padding-box",
        backgroundColor: dark ? "lch(17.574 1.589 272)" : "lch(100 0 282)",
        color: dark ? "lch(91.201 1.65 272)" : "lch(20 1 282)",
        fontSize: "13px",
        fontWeight: "450",
        lineHeight: "normal",
      },
      target,
    )
    await expectStyle(
      trigger + " > svg",
      {
        width: "10px",
        right: "10px",
        color: dark ? "lch(64.805 1.65 272)" : "lch(40 1 282)",
      },
      target,
    )
    await expectStyle(trigger, { boxShadow: stroke(rest), inset: "0px" }, target, "::after")
    await expectStyle(
      "header [data-slot=native-select-wrapper]",
      {
        boxShadow: stroke(rest),
        inset: thin,
        borderRadius: "8px",
      },
      target,
      "::after",
    )
    await target.locator(trigger).hover()
    await expectStyle(
      trigger,
      {
        backgroundColor: dark ? "lch(22.202 1.975 272)" : "lch(95.886 0 282)",
        transitionDuration: "0s",
      },
      target,
    )
    await expectStyle(trigger, { boxShadow: stroke(hover) }, target, "::after")
    await target.mouse.move(0, 0)
  }

  // The archive has no open menu. These are the ActionMenu layout constants
  // and the menuTheme() palette from its matching Linear build.
  const expectLinearMenu = async (target, retina, dark) => {
    await openPreview(target, "linear", "dropdown-menu", dark)
    const surface = '[data-slot="dropdown-menu-content"]'
    const menu = target.locator(surface)
    await target.getByRole("button", { name: "Open menu" }).click()
    // Base UI removes the starting style on the next frame, starting the transition.
    await target.locator(surface + "[data-open]:not([data-starting-style])").waitFor()
    await settle(target)
    await expectStyle(
      surface,
      {
        width: "175px",
        height: retina ? "177px" : "178px",
        borderWidth: retina ? "0.5px" : "1px",
        borderColor: dark
          ? retina
            ? "lch(25.68 1.93 272)"
            : "lch(21.36 1.93 272)"
          : retina
            ? "lch(91.9 0 282)"
            : "lch(90.55 0 282)",
        borderRadius: "12px",
        padding: "0px 0px 6px",
        backgroundColor: dark ? "lch(12.72 0.85 272)" : "lch(100 0 282)",
      },
      target,
    )
    await expectStyle(
      ".ui-menu-label",
      {
        fontSize: "12px",
        fontWeight: "500",
        padding: "8px 14px",
        color: dark ? "lch(64.714 1.425 272)" : "lch(40 1 282)",
      },
      target,
    )
    const rows = menu.locator(".ui-menu-label, .ui-menu-item, .ui-menu-divider")
    assert.deepEqual(await rowGeometry(rows, 6), [
      { top: 0, height: 30 },
      { top: 30, height: 32 },
      { top: 62, height: 32 },
      { top: 94, height: 32 },
      { top: 126, height: 12 },
      { top: 138, height: 32 },
    ])
    const divider = await menu.locator(".ui-menu-divider").evaluate((el) => {
      const s = getComputedStyle(el, "::after")
      return [s.borderBottomWidth, s.borderBottomColor]
    })
    assert.deepEqual(divider, [
      retina ? "0.5px" : "1px",
      dark
        ? retina
          ? "lch(20.28 1.93 272)"
          : "lch(17.04 1.93 272)"
        : retina
          ? "lch(91.9 0 282)"
          : "lch(97.3 0 282)",
    ])
    const duplicate = menu.getByRole("menuitem", { name: "Duplicate" })
    await duplicate.hover()
    const content = await duplicate.evaluate((row) => {
      const icon = row.querySelector("svg").getBoundingClientRect()
      const label = document.createRange()
      label.selectNodeContents(row.lastChild)
      const left = row.getBoundingClientRect().left
      return [icon.left - left, icon.width, label.getBoundingClientRect().left - left]
    })
    assert.deepEqual(content, [14, 16, 38], "Icon inset, icon width and label inset")
    await expectStyle(
      ".ui-menu-item:not([data-highlighted])",
      {
        color: dark ? "lch(91.1785 1.425 272)" : "lch(20 1 282)",
      },
      target,
    )
    await expectStyle(
      ".ui-menu-item[data-highlighted]",
      {
        fontSize: "13px",
        fontWeight: "450",
        lineHeight: "normal",
        padding: "0px 18px 0px 14px",
        color: dark ? "lch(100 0 272)" : "lch(10 0 282)",
      },
      target,
    )
    const highlight = (row) =>
      row.evaluate((item) => {
        const s = getComputedStyle(item, "::before")
        return {
          color: s.backgroundColor,
          left: s.left,
          right: s.right,
          height: s.height,
          radius: s.borderRadius,
        }
      })
    const active = {
      color: dark ? "lch(20.82 1.3 272)" : "lch(95 0 282)",
      left: "6px",
      right: "6px",
      height: "32px",
      radius: "8px",
    }
    assert.deepEqual(await highlight(duplicate), active)
    await target.keyboard.press("ArrowDown")
    const share = menu.getByRole("menuitem", { name: "Share" })
    assert.deepEqual(await highlight(share), active)
    await target.keyboard.press("ArrowRight")
    const sub = target.locator(".ui-submenu")
    await target.locator(".ui-submenu[data-open]:not([data-starting-style])").waitFor()
    await settle(target)
    const trigger = await share.boundingBox()
    const child = await sub.getByRole("menuitem").first().boundingBox()
    assert.equal(child.y, trigger.y, "First submenu row aligns with the trigger")
    assert.equal((await sub.boundingBox()).x, trigger.x + trigger.width - 2)
    await target.keyboard.press("Escape")
    await sub.waitFor({ state: "hidden" })
    await target.keyboard.press("Escape")
    await menu.waitFor({ state: "hidden" })
  }

  await page.goto(origin)
  assert.equal(await picker.inputValue(), "linear")
  await expectLinearCatalog(page, "1px", "lch(9.84 1.48 272)", "lch(95.24 0 282)")
  const retina = await launch(2)
  try {
    const dense = await docsPage(retina, 2)
    await dense.goto(origin)
    await expectLinearCatalog(dense, "0.5px", "lch(13.08 1.48 272)", "lch(89.84 0 282)")
    // Compare Linear's issue heading and first issue with their full-size counterparts.
    await dense.goto(origin + "/components/tabs")
    const issueRows = '[data-slot="tabs-content"]:visible > *'
    assert.deepEqual(await rowGeometry(dense.locator(issueRows), 2), [
      { top: 0, height: 36 },
      { top: 38, height: 44 },
    ])
    await compareArchive(dense, process.env.LINEAR_MHTML, "main [data-list-row]", issueRows, 2)
    await dense.goto(origin)
    await choose("notion", dense)
    await expectSidebarRows(dense, sidebarRows.notion)
    await expectStyle('[data-slot="sidebar-container"]', { width: "270px" }, dense)
    await expectStyle(
      inactiveItem,
      { fontSize: "14px", fontWeight: "500", borderRadius: "6px" },
      dense,
    )
    await expectStyle("main header > div", { height: "44px" }, dense)
    await compareArchive(
      dense,
      process.env.NOTION_MHTML,
      'nav a[role="treeitem"]',
      '[data-slot="sidebar-menu-button"]',
      5,
    )
    for (const dark of [true, false]) {
      const divider = dark ? "rgb(44, 44, 43)" : "rgb(240, 239, 237)"
      await expectStyle("main header > div", { borderBottomColor: divider }, dense)
      await expectStyle(
        '[data-slot="sidebar-inner"]',
        {
          boxShadow: divider + " -1px 0px 0px 0px inset",
        },
        dense,
      )
      await expectNotionFeedback(dense, dark, [
        [inactiveItem, false],
        ["[data-slot=sidebar-header] fieldset .ui-ghost", false],
        ["[data-slot=sidebar-header] fieldset .ui-soft", true],
      ])
      await dense.getByLabel(dark ? "Switch to light mode" : "Switch to dark mode").click()
      await settle(dense)
    }
    // Opaque field edges should not change with the surrounding surface.
    for (const dark of [true, false]) {
      const preview = (id) => openPreview(dense, "notion", id, dark)
      await preview("input")
      const borderColor = dark ? "rgb(56, 56, 54)" : "rgb(230, 229, 227)"
      const strong = dark ? "rgb(95, 94, 89)" : "rgb(212, 211, 207)"
      const choice = dark ? "rgba(255, 252, 235, 0.306)" : "rgba(27, 21, 0, 0.19)"
      const input = '[aria-label="Invite email (default)"]'
      const group = '.ui-field-group:has([aria-label="Username (default)"])'
      for (const selector of [
        input,
        group,
        '[aria-label="Team (default)"]',
        '[aria-label="Access (default)"]',
      ]) {
        await expectStyle(selector, { borderColor }, dense)
      }
      for (const selector of [input, group]) {
        await dense.locator(selector).hover()
        await settle(dense)
        await expectStyle(selector, { borderColor: strong }, dense)
      }
      await dense.mouse.move(0, 0)
      await preview("combobox")
      await dense.getByLabel("Framework", { exact: true }).click()
      const search = dense.getByLabel("Search frameworks", { exact: true })
      await search.waitFor()
      await dense.locator('[data-slot="combobox-content"]').evaluate(async (popup) => {
        await Promise.allSettled(
          popup.getAnimations({ subtree: true }).map((animation) => animation.finished),
        )
      })
      await search.blur()
      await settle(dense)
      await expectStyle('[data-slot="combobox-content"] .ui-field-group', { borderColor }, dense)
      for (const role of ["checkbox", "radio"]) {
        await preview(role === "checkbox" ? "checkbox" : "radio-group")
        for (const checked of [false, true]) {
          const selector = `[role="${role}"][aria-checked="${checked}"]`
          const edge = { borderColor: checked ? "rgb(39, 131, 222)" : choice }
          await expectStyle(selector, edge, dense)
          await dense.locator(selector).first().hover()
          await settle(dense)
          await expectStyle(selector, edge, dense)
          await dense.mouse.move(0, 0)
        }
      }
      await preview("badge")
      await expectStyle(
        ".ui-badge.ui-warning.ui-outline",
        { borderColor: dark ? "rgb(80, 68, 37)" : "rgb(242, 227, 183)" },
        dense,
      )
    }
    await dense.goto(origin + "/components/toggle")
    await expectNotionFeedback(dense, true, [
      ['[aria-label="Default toggle"]', false],
      ['[aria-label="Default pressed"]', true],
    ])
    await dense.goto(origin + "/components/tabs")
    await expectNotionFeedback(dense, true, [
      ['[data-variant="default"] .ui-tab[data-active]', true],
    ])
    await dense.goto(origin + "/components/table")
    assert.equal(await dense.getByLabel("Design system", { exact: true }).inputValue(), "notion")
    await expectStyle("th", { height: "36px", paddingInline: "8px", fontWeight: "400" }, dense)
    await expectStyle(
      "td",
      { height: "37px", paddingInline: "8px", borderInlineEndWidth: "1px" },
      dense,
    )
    await compareArchive(
      dense,
      process.env.NOTION_MHTML,
      ".notion-table-view-header-row, .notion-table-view-row",
      '[data-slot="table-row"]',
      4,
    )
    for (const dark of [true, false]) {
      await expectStyle(
        "body",
        {
          backgroundColor: dark ? "rgb(25, 25, 25)" : "rgb(255, 255, 255)",
          color: dark ? "rgb(240, 239, 237)" : "rgb(44, 44, 43)",
        },
        dense,
      )
      await expectStyle(
        "td",
        { borderColor: dark ? "rgba(255, 255, 243, 0.082)" : "rgba(42, 28, 0, 0.07)" },
        dense,
      )
      await expectStyle(
        "td .ui-badge.ui-accent",
        {
          color: dark ? "rgb(229, 242, 252)" : "rgb(38, 74, 114)",
          backgroundColor: dark ? "rgba(81, 166, 255, 0.494)" : "rgba(0, 118, 217, 0.204)",
        },
        dense,
      )
      await dense.getByRole("button", { name: dark ? "Light" : "Dark", exact: true }).click()
      await settle(dense)
    }
    await dense.goto(origin)
    await choose("chatgpt", dense)
    await expectSidebarRows(dense, sidebarRows.chatgpt)
    // The archive also has 35px shortcut buttons. Use the project/chat list.
    await compareArchive(
      dense,
      process.env.CHATGPT_MHTML,
      'nav [data-sidebar-archive-list] .sidebar-item:is([role="button"], [role="group"])',
      '[data-slot="sidebar-menu-button"]',
      5,
    )
    for (const dark of [true, false]) {
      await expectLinearPicker(dense, true, dark)
      await expectLinearMenu(dense, true, dark)
    }
  } finally {
    await retina.close()
  }
  await expectStyle('[data-slot="sidebar-container"]', { width: "244px" })
  await expectStyle('[data-slot="sidebar-menu-button"]', {
    fontSize: "13px",
    fontWeight: "500",
  })
  const sidebarIcons =
    'nav[aria-label=Components] [data-slot="sidebar-menu-button"] > svg:first-child'
  await expectStyle(sidebarIcons, { width: "14px", strokeWidth: "2px" })
  await expectStyle('[data-slot="sidebar-menu-button"][aria-pressed="true"] > span', {
    color: "rgb(255, 255, 255)",
  })
  await page.locator(inactiveItem).first().hover()
  await expectStyle(inactiveItem + " > span", { color: "rgb(255, 255, 255)" })
  await expectStyle(inactiveItem + " > svg", { color: "rgb(255, 255, 255)" })
  await expectStyle("main h2 button", { height: "36px" })
  assert.deepEqual(
    await rowGeometry(
      page.locator('article[aria-label="Launch checklist"] :is(h2 button, [data-slot=item])'),
      4,
    ),
    [
      { top: 0, height: 36 },
      { top: 38, height: 28 },
      { top: 66, height: 28 },
      { top: 94, height: 28 },
    ],
  )
  await expectControlRow(catalogControls, 28)
  await expectStyle("main header > div", { height: "44px" })
  await expectStyle("header [type=search]", { lineHeight: "19.5px" })
  const search = page.getByRole("searchbox", { name: "Search blocks" })
  await search.focus()
  assert.match(await search.evaluate((el) => getComputedStyle(el.parentElement).boxShadow), /inset/)
  // Other toolbar actions may sit between the search field and the picker.
  const controlCount = await page.locator(catalogControls).count()
  for (let step = 0; step < controlCount; step++) {
    await page.keyboard.press("Tab")
    if (await picker.evaluate((el) => el.matches(":focus-visible"))) break
  }
  assert.match(await picker.evaluate((el) => getComputedStyle(el).boxShadow), /inset/)
  await choose("chatgpt")
  await expectSidebarRows(page, sidebarRows.chatgpt)
  await expectControlRow(catalogControls, 36)
  await expectStyle("main header > div", { height: "52px" })
  await expectStyle("header [type=search]", { lineHeight: "21px" })
  await expectStyle(searchGroup, { borderRadius: "8px" })
  await expectStyle("[data-slot=sidebar-header] fieldset .ui-button", {
    borderRadius: "8px",
    paddingInline: "12px",
  })
  await expectStyle("header select", { borderRadius: "8px", paddingInline: "12px 36px" })
  await expectStyle("header .ui-control-icon svg", { width: "20px" })
  await expectStyle("main", { borderTopWidth: "0px", boxShadow: "none" })
  await expectStyle("main header > div", {
    borderBottomWidth: "1px",
    borderBottomColor: "rgba(255, 255, 255, 0.15)",
  })
  await page.locator("main label[data-slot=item]").first().hover()
  await settle()
  await expectStyle("main label[data-slot=item]", { backgroundColor: "rgba(255, 255, 255, 0.1)" })
  await expectStyle('[data-slot="sidebar-container"]', { width: "340px" })
  const sidebarColor = await page
    .locator('[data-slot="sidebar-container"]')
    .evaluate((element) => getComputedStyle(element).color)
  await expectStyle(inactiveItem + " > span", { color: sidebarColor })
  await expectStyle('[data-slot="sidebar-menu-button"]', {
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
  await page.setViewportSize({ width: 375, height: 800 })
  await expectControlRow(catalogControls, 36, { wraps: true })
  await choose("linear")
  await expectControlRow(catalogControls, 28, { wraps: true })
  await expectStyle(searchGroup, { borderRadius: "8px" })
  await expectStyle("header select", { borderRadius: "8px" })
  await page.setViewportSize({ width: 1280, height: 800 })

  const stage = '[aria-label="Live component stage"] '
  for (const [route, selector] of [
    ["item", '[data-slot="item"]'],
    ["table", "tbody tr"],
    ["tabs", '[role="tabpanel"] [data-slot="item"]'],
  ]) {
    await page.goto(origin + "/components/" + route)
    await page
      .locator(stage + selector)
      .first()
      .hover()
    await expectStyle(stage + selector, { backgroundColor: "lch(9.345 0.85 272)" })
    if (route === "item") {
      const staticRow = stage + '[data-slot="item"][data-variant="outline"]'
      await page.locator(staticRow).first().hover()
      await expectStyle(staticRow, { backgroundColor: "rgba(0, 0, 0, 0)" })
    }
  }

  await page.goto(origin + "/components/sidebar")
  for (const [system, geometry] of Object.entries(sidebarRows)) {
    await choose(system)
    await expectSidebarRows(page, geometry)
  }

  await page.goto(origin + "/components/navigation-menu")
  for (const [system, regular, compact] of [
    ["linear", 28, 24],
    ["notion", 28, 24],
    ["cult", 36, 32],
    ["chatgpt", 36, 32],
  ]) {
    await choose(system)
    await expectControlRow("header :is(.ui-button, select)", compact)
    await expectControlRow('[aria-label="Iteration toolbar"] .ui-button', compact)
    await expectControlRow('[data-slot="navigation-menu-item"] > :is(button, a)', regular)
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
  for (const dark of [true, false]) {
    await expectLinearPicker(page, false, dark)
    await expectLinearMenu(page, false, dark)
  }
  await choose("chatgpt")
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
  for (const system of ["chatgpt", "notion", "linear"]) {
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

  // Targeted regression checks for audit defects.
  const boxShadowOf = (selector) =>
    page
      .locator(selector)
      .first()
      .evaluate((el) => getComputedStyle(el).boxShadow)
  const bgOf = (selector) =>
    page
      .locator(selector)
      .first()
      .evaluate((el) => getComputedStyle(el).backgroundColor)

  // 1. ChatGPT InputGroup focus-visible & aria-invalid (header toolbar + standalone)
  await page.goto(origin)
  await choose("chatgpt")
  const headerSearchIdle = await boxShadowOf(searchGroup)
  await page.getByRole("searchbox", { name: "Search blocks" }).focus()
  const headerSearchFocus = await boxShadowOf(searchGroup)
  assert.match(headerSearchFocus, /0px 0px 0px 1px inset/)
  assert.notEqual(headerSearchFocus, headerSearchIdle)
  await page.locator(searchGroup).hover()
  assert.equal(await boxShadowOf(searchGroup), headerSearchFocus)
  await page.mouse.move(0, 0)

  // 2. ChatGPT SidebarMenuButton :focus-visible
  await page.locator('[data-slot="sidebar-menu-button"]').first().focus()
  await page.keyboard.press("Tab")
  await expectStyle('[data-slot="sidebar-menu-button"]:focus-visible', {
    outlineStyle: "solid",
    outlineWidth: "2px",
    outlineOffset: "-2px",
    boxShadow: "none",
  })

  await openPreview(page, "chatgpt", "input", true)
  const standaloneGroup = '.ui-field-group:has([aria-label="Username (default)"])'
  const standaloneGroupInput = page.locator('[aria-label="Username (default)"]')
  const standaloneIdle = await boxShadowOf(standaloneGroup)
  await standaloneGroupInput.focus()
  const standaloneFocus = await boxShadowOf(standaloneGroup)
  assert.match(standaloneFocus, /0px 0px 0px 1px inset/)
  assert.notEqual(standaloneFocus, standaloneIdle)
  await page.locator(standaloneGroup).hover()
  assert.equal(await boxShadowOf(standaloneGroup), standaloneFocus)
  await page.mouse.move(0, 0)
  await standaloneGroupInput.evaluate((el) => {
    el.setAttribute("aria-invalid", "true")
    el.blur()
  })
  const standaloneInvalid = await boxShadowOf(standaloneGroup)
  assert.match(standaloneInvalid, /0px 0px 0px 1px inset/)
  assert.notEqual(standaloneInvalid, standaloneIdle)
  assert.notEqual(standaloneInvalid, standaloneFocus)
  await page.locator(standaloneGroup).hover()
  assert.equal(await boxShadowOf(standaloneGroup), standaloneInvalid)
  await page.mouse.move(0, 0)
  const invalidInput = `${stage}input[aria-invalid="true"]`
  const invalidInputShadow = await boxShadowOf(invalidInput)
  assert.match(invalidInputShadow, /0px 0px 0px 1px inset/)
  await page.locator(invalidInput).first().hover()
  assert.equal(await boxShadowOf(invalidInput), invalidInputShadow)
  await page.mouse.move(0, 0)

  // 3. ChatGPT TabsTrigger inactive vs active font weight
  await openPreview(page, "chatgpt", "tabs", true)
  await expectStyle(`${stage}[data-slot="tabs-trigger"]:not([data-active])`, {
    fontWeight: "400",
  })
  await expectStyle(`${stage}[data-slot="tabs-trigger"][data-active]`, { fontWeight: "500" })

  // 4. ChatGPT Button outline & ghost intent="danger" hover/active
  await openPreview(page, "chatgpt", "button", true)
  const neutralOutline = stage + ".ui-outline:not(.ui-danger)"
  const dangerOutline = stage + ".ui-outline.ui-danger"
  const dangerOutlineRestShadow = await boxShadowOf(dangerOutline)
  await page.locator(neutralOutline).first().hover()
  const neutralOutlineHoverShadow = await boxShadowOf(neutralOutline)
  const neutralOutlineHoverBg = await bgOf(neutralOutline)
  await page.locator(dangerOutline).first().hover()
  const dangerOutlineHoverShadow = await boxShadowOf(dangerOutline)
  const dangerOutlineHoverBg = await bgOf(dangerOutline)
  assert.equal(dangerOutlineHoverShadow, dangerOutlineRestShadow)
  assert.notEqual(dangerOutlineHoverShadow, neutralOutlineHoverShadow)
  assert.notEqual(dangerOutlineHoverBg, neutralOutlineHoverBg)
  await page.mouse.down()
  const dangerOutlineActiveBg = await bgOf(dangerOutline)
  assert.notEqual(dangerOutlineActiveBg, dangerOutlineHoverBg)
  assert.notEqual(dangerOutlineActiveBg, "rgba(0, 0, 0, 0)")
  await page.mouse.move(0, 0)
  await page.mouse.up()

  const neutralGhost = stage + ".ui-ghost:not(.ui-danger)"
  await page.locator(neutralGhost).first().hover()
  const neutralGhostHoverBg = await bgOf(neutralGhost)
  await page.mouse.down()
  const neutralGhostActiveBg = await bgOf(neutralGhost)
  await page.mouse.move(0, 0)
  await page.mouse.up()
  await page.evaluate(() => {
    const btn = document.createElement("button")
    btn.type = "button"
    btn.dataset.testGhostDanger = "true"
    btn.className = "ui-button ui-ghost ui-danger"
    btn.textContent = "Danger ghost"
    document.querySelector('[aria-label="Live component stage"]').append(btn)
  })
  try {
    const dangerGhost = '[data-test-ghost-danger="true"]'
    await page.locator(dangerGhost).hover()
    const dangerGhostHoverBg = await bgOf(dangerGhost)
    assert.notEqual(dangerGhostHoverBg, neutralGhostHoverBg)
    assert.notEqual(dangerGhostHoverBg, "rgba(0, 0, 0, 0)")
    await page.mouse.down()
    const dangerGhostActiveBg = await bgOf(dangerGhost)
    assert.notEqual(dangerGhostActiveBg, neutralGhostActiveBg)
    assert.notEqual(dangerGhostActiveBg, dangerGhostHoverBg)
    await page.mouse.move(0, 0)
    await page.mouse.up()
  } finally {
    await page.evaluate(() => document.querySelector('[data-test-ghost-danger="true"]')?.remove())
  }

  // 5. NavigationMenuContent link keyboard focus ring
  await openPreview(page, "linear", "navigation-menu", true)
  const navTrigger = page.locator('[data-slot="navigation-menu-trigger"]').first()
  await navTrigger.focus()
  await navTrigger.press("Enter")
  const navPopupLink = '[data-slot="navigation-menu-content"] [data-slot="navigation-menu-link"]'
  await page.locator(navPopupLink).first().waitFor({ state: "visible" })
  for (let step = 0; step < 4; step++) {
    await page.keyboard.press("Tab")
    if ((await page.locator(navPopupLink + ":focus-visible").count()) > 0) break
  }
  const navFocusShadow = await boxShadowOf(navPopupLink + ":focus-visible")
  assert.notEqual(navFocusShadow, "none")
  assert.match(navFocusShadow, /1px/)
  await page.keyboard.press("Escape")

  // 6. Luma dark checked Switch thumb contrast
  await openPreview(page, "luma", "switch", true)
  await expectStyle(`${stage}[role="switch"][aria-checked="true"]`, {
    backgroundColor: "rgb(255, 255, 255)",
  })
  const lumaThumbBg = await bgOf(
    `${stage}[role="switch"][aria-checked="true"] [data-slot="switch-thumb"]`,
  )
  assert.notEqual(lumaThumbBg, "rgb(255, 255, 255)")

  // Cult UI actions invert the page colors in both schemes.
  for (const dark of [false, true]) {
    await openPreview(page, "cult", "button", dark)
    const ink = dark ? "rgb(238, 238, 238)" : "rgb(23, 23, 23)"
    const surface = dark ? "rgb(10, 10, 10)" : "rgb(255, 255, 255)"
    await expectStyle("body", { backgroundColor: surface, color: ink })
    await expectStyle(stage + ".ui-button.ui-solid.ui-control-lg", {
      backgroundColor: ink,
      color: surface,
      fontSize: "16px",
      height: "48px",
      paddingInline: "24px",
      gap: "8px",
      borderRadius: "9999px",
    })
    assert.ok(
      await page.evaluate(
        async () => (await document.fonts.load('500 14px "Geist Variable"')).length > 0,
      ),
    )
  }

  // 7. Linear dark --primary-active distinct from light
  await openPreview(page, "linear", "button", false)
  const linearLightPrimaryActive = await page.evaluate(() =>
    getComputedStyle(document.documentElement).getPropertyValue("--primary-active").trim(),
  )
  assert.equal(linearLightPrimaryActive, "#454bad")
  await openPreview(page, "linear", "button", true)
  const linearDarkPrimaryActive = await page.evaluate(() =>
    getComputedStyle(document.documentElement).getPropertyValue("--primary-active").trim(),
  )
  assert.equal(linearDarkPrimaryActive, "#585ec2")
  assert.notEqual(linearDarkPrimaryActive, linearLightPrimaryActive)

  // 8. Consumer unlayered :root override wins over @layer base profile tokens
  await openPreview(page, "notion", "button", false)
  assert.equal(
    await page.evaluate(() =>
      getComputedStyle(document.documentElement).getPropertyValue("--primary").trim(),
    ),
    "#2783de",
  )
  const consumerOverride = await page.addStyleTag({
    content: ":root { --primary: rgb(1, 2, 3); }",
  })
  try {
    assert.equal(
      await page.evaluate(() =>
        getComputedStyle(document.documentElement).getPropertyValue("--primary").trim(),
      ),
      "rgb(1, 2, 3)",
    )
  } finally {
    await consumerOverride.evaluate((el) => el.remove())
  }

  await checkCatalog(page, origin, expectStyle)
  await checkSystemMap(page, origin)
  await checkBlocks(page, origin)

  // An application can introduce a third profile without a React branch.
  const openTestProfile = async (id) => {
    await page.goto(origin + "/components/" + id)
    await page.addStyleTag({
      content: `
        :root[data-design-system="test"] {
          --radius: 0px;
          --ui-panel-radius: 0px;
          --ui-focus-width: 5px;
          --ui-feedback-duration: 777ms;
          --ui-control: 42px;
          --ui-control-radius: 4px;
          --ui-action-radius: 21px;
          --ui-field-radius: 3px;
          --ui-picker-radius: 7px;
          --ui-toggle-radius: var(--ui-action-radius);
          --ui-popup-trigger-radius: var(--ui-action-radius);
          --ui-tab-radius: 11px;
          --ui-control-gutter: 17px;
          --ui-control-gap: 9px;
          --ui-space-section: 23px;
          --ui-space-group: 13px;
        }
        @layer components {
          :root[data-design-system="test"] .ui-button.ui-outline:hover { text-decoration: underline; }
        }
      `,
    })
    await page.evaluate(() => {
      document.documentElement.dataset.designSystem = "test"
    })
  }
  const frame = { height: "42px", borderRadius: "3px" }
  const control = { height: "42px", borderRadius: "7px", paddingInline: "17px", gap: "9px" }
  const command = { ...control, borderRadius: "21px" }
  await openTestProfile("input")
  assert.deepEqual(
    await page.evaluate(() => {
      const style = getComputedStyle(document.documentElement)
      return Object.fromEntries(
        ["--raised-background", "--menu-background", "--thin-pixel", "--shadow-low"].map((name) => [
          name,
          style.getPropertyValue(name).trim(),
        ]),
      )
    }),
    {
      "--raised-background": "",
      "--menu-background": "",
      "--thin-pixel": "",
      "--shadow-low": "",
    },
  )
  const invite = '[aria-label="Invite email (default)"]'
  const group = '.ui-field-group:has([aria-label="Username (default)"])'
  await expectStyle(invite, { ...frame, paddingInline: "17px" })
  await expectStyle(invite + " + button", command)
  await expectStyle(group, { ...frame, transitionDuration: "0.777s, 0.777s" })
  await expectStyle(group + " [data-align=inline-start]", { paddingInlineStart: "17px" })
  await expectStyle(group + " input", { paddingInline: "9px 17px" })
  await expectStyle('[aria-label="Access (default)"]', control)
  await expectStyle('[aria-label="Team (default)"]', { ...control, paddingInline: "17px 40px" })
  await openTestProfile("checkbox")
  await expectStyle(`${stage}[role="checkbox"]`, { transitionDuration: "0.777s" })
  await openTestProfile("card")
  await expectStyle("[data-slot=card][data-size=default]", { gap: "23px", paddingTop: "23px" })
  await expectStyle("[data-slot=card][data-size=sm]", { gap: "13px", paddingTop: "13px" })
  await openTestProfile("dialog")
  await page.locator(`${stage}button`).first().click()
  await expectStyle(".ui-dialog:visible", { borderRadius: "0px", padding: "23px", gap: "23px" })
  await page.keyboard.press("Escape")
  await openTestProfile("alert")
  await expectStyle(`${stage}.ui-alert`, { borderRadius: "0px" })
  await openTestProfile("navigation-menu")
  await expectStyle("[data-slot=navigation-menu-trigger]", control)
  await expectStyle("[data-slot=navigation-menu-item] > [data-slot=navigation-menu-link]", control)
  await openTestProfile("combobox")
  await expectStyle('[data-slot=combobox-trigger][aria-label="Framework"]', control)
  await openTestProfile("toggle")
  await expectStyle('[aria-label="Default toggle"]', command)
  await openTestProfile("tabs")
  await expectStyle("[data-slot=tabs-list][data-variant=default] .ui-tab", { borderRadius: "11px" })
  await openTestProfile("dropdown-menu")
  await expectStyle("[data-slot=dropdown-menu-trigger]", { borderRadius: "21px" })
  await openTestProfile("button")
  await expectStyle(action, command)
  await expectStyle(stage + ".ui-radius-action", command)
  await expectStyle(stage + ".ui-radius-picker", control)
  await page.locator(action).first().focus()
  await page.keyboard.press("Tab")
  await expectStyle(stage + ".ui-button:focus-visible", { outlineWidth: "5px" })
  const outline = stage + ".ui-button.ui-outline"
  await page.locator(outline).first().hover()
  await expectStyle(outline, { textDecorationLine: "underline" })
  assert.deepEqual(errors, [])
  console.log("Design system checks passed")
} finally {
  await browser.close()
}

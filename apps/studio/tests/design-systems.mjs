import { verificationBuild } from "./verification-build.mjs"
import { checkButtonStates } from "./button-states.mjs"
import { checkImpact } from "./impact.mjs"
import { checkPlayground } from "./playground.mjs"
import { checkRecreations } from "./recreations.mjs"
import { checkBlocks } from "./blocks.mjs"
import assert from "node:assert/strict"
import { indexSources } from "../index-system-map.ts"
import { discoverProfiles } from "../../../scripts/profiles.mts"
import { controlSizes, expectStyle as checkStyle, lengths } from "./styles.mjs"
import { launch, docsPage as createPage, origin } from "./docs-page.mjs"
import { checkSystemMap } from "./system-map.mjs"
import { checkCatalog } from "./catalog-geometry.mjs"

// Run against the production CSS, including Tailwind's class detection and layer order.
// No server, network access, or private reference archives are needed.
const errors = []
const docsPage = (browser, scale) => createPage(browser, scale, errors, dist)

const { impact } = indexSources()
const installed = discoverProfiles()
const available = ["neutral", ...installed.map(({ id }) => id)]
const args = process.argv.slice(2)
const profiles = args.includes("--all-profiles") ? available : ["neutral"]
assert.deepEqual(Object.keys(impact.values).sort(), [...available].sort())
const stage = '[aria-label="Live component stage"] '
const action = stage + ".ui-button.ui-solid.ui-control-default"
const systemPicker = (page) => page.getByLabel("Design system", { exact: true })
const choose = async (page, system) => {
  await systemPicker(page).selectOption(system)
  assert.equal(await page.locator("html").getAttribute("data-design-system"), system)
  await page.evaluate(() => document.fonts.ready)
}

async function open(page, path, scheme = "dark") {
  await page.goto(origin + path + "?scheme=" + scheme)
  await systemPicker(page).waitFor()
  await page.addStyleTag({
    content: "* { transition: none !important; animation: none !important }",
  })
}

// Compare production CSS with the source declarations. A missing stylesheet
// must fail even when the neutral fallback still produces usable components.
async function checkConfiguration(page, profile, scheme) {
  const dark = scheme === "dark"
  const dense = await page.evaluate(() => devicePixelRatio >= 2)
  const declarations = {
    ...impact.values.neutral,
    ...impact.values[profile],
    ...(dark && impact.darkValues[profile]),
    ...(dense && impact.retina[profile]),
    ...(dense && dark && impact.retinaDark[profile]),
  }
  const differences = await page.evaluate((properties) => {
    const probe = document.createElement("div")
    probe.style.cssText = "position:fixed; visibility:hidden"
    const actual = probe.cloneNode()
    for (const [name, value] of Object.entries(properties)) probe.style.setProperty(name, value)
    const keys = {
      width: "--ui-control",
      height: "--ui-menu-row",
      paddingTop: "--ui-space-section",
      gap: "--ui-control-gap",
      borderRadius: "--ui-action-radius",
      color: "--foreground",
      backgroundColor: "--ui-action",
      outlineColor: "--ui-content-border",
    }
    for (const [property, role] of Object.entries(keys)) {
      actual.style[property] = probe.style[property] = "var(" + role + ")"
    }
    document.body.append(probe, actual)
    const differences = {}
    for (const [property, role] of Object.entries(keys)) {
      const expected = getComputedStyle(probe)[property]
      const rendered = getComputedStyle(actual)[property]
      if (expected !== rendered) differences[role] = { expected, rendered }
    }
    probe.remove()
    actual.remove()
    return differences
  }, declarations)
  assert.deepEqual(differences, {}, profile + " production CSS")
}

async function checkSidebar(target) {
  const sizes = await lengths(target, ["sidebar-row"])
  const height = sizes["sidebar-row"]
  const list = '[data-slot="sidebar-menu"]'
  await checkStyle(list, { rowGap: "--ui-sidebar-gap" }, target)
  const step =
    height +
    (await target
      .locator(list)
      .first()
      .evaluate((el) => parseFloat(getComputedStyle(el).rowGap)))
  const menu = target.locator('[data-slot="sidebar-menu"]').first()
  await menu.waitFor()
  const rows = await menu.locator('[data-slot="sidebar-menu-button"]').evaluateAll((buttons) =>
    buttons.map((button) => {
      const row = button.getBoundingClientRect()
      const centers = Array.from(button.querySelectorAll(":scope > svg, :scope > span"), (part) => {
        const box = part.getBoundingClientRect()
        return box.top + box.height / 2 - row.top
      })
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

async function checkMenu(page) {
  // The static anatomy example also renders a menu surface.
  const popup = '[data-slot="dropdown-menu-content"][role="menu"]'
  const menu = page.locator(popup)
  await page.getByRole("button", { name: "Open menu" }).click()
  await menu.waitFor()
  await checkStyle(
    popup,
    {
      backgroundColor: "--ui-menu-surface",
      borderRadius: "--ui-popup-radius",
      backdropFilter: "--ui-menu-filter",
    },
    page,
  )
  const rows = await menu
    .locator(".ui-menu-label, .ui-menu-item, .ui-menu-divider")
    .evaluateAll((items) =>
      items.map((item) => {
        const { top, bottom, height } = item.getBoundingClientRect()
        return { top, bottom, height }
      }),
    )
  assert.equal(rows.length, 6)
  for (const [i, row] of rows.entries()) {
    assert.ok(row.height > 0 && (!i || row.top >= rows[i - 1].bottom), "Menu rows must not overlap")
  }
  const duplicate = menu.getByRole("menuitem", { name: "Duplicate" })
  await duplicate.hover()
  const highlight = (row) =>
    row.evaluate((item) => {
      const style = getComputedStyle(item, "::before")
      return {
        highlighted: item.hasAttribute("data-highlighted"),
        color: style.backgroundColor,
        left: style.left,
        right: style.right,
        height: style.height,
        radius: style.borderRadius,
      }
    })
  await checkStyle(
    `${popup} .ui-menu-item[data-highlighted]`,
    { borderRadius: "--ui-menu-radius" },
    page,
    "::before",
  )
  const pointer = await highlight(duplicate)
  assert.ok(pointer.highlighted)
  assert.notEqual(pointer.color, "rgba(0, 0, 0, 0)")
  assert.equal(pointer.left, pointer.right)
  assert.equal(parseFloat(pointer.height), rows[1].height)
  await page.keyboard.press("ArrowDown")
  const share = menu.getByRole("menuitem", { name: "Share" })
  assert.deepEqual(await highlight(share), pointer, "Pointer and keyboard highlights agree")
  await page.keyboard.press("ArrowRight")
  const sub = page.locator(".ui-submenu")
  await sub.waitFor()
  const trigger = await share.boundingBox()
  const child = await sub.getByRole("menuitem").first().boundingBox()
  assert.ok(
    child.x > trigger.x && Math.abs(child.y - trigger.y) < trigger.height,
    "Submenu opens beside its trigger",
  )
  await page.keyboard.press("Escape")
  await sub.waitFor({ state: "hidden" })
  await page.keyboard.press("Escape")
  await menu.waitFor({ state: "hidden" })
}

async function checkSchemes(page) {
  for (const scheme of ["dark", "light"]) {
    for (const path of [
      "/",
      "/components/dropdown-menu",
      "/components/select",
      "/components/button",
    ]) {
      await open(page, path, scheme)
      if (path === "/") {
        // The mounted gallery keeps the scroller at the top until the
        // first user interaction. A locator's automatic scroll isn't one.
        const gallery = '[data-slot="block-gallery"]'
        await page.waitForFunction(
          (selector) => document.querySelector(selector)?.style.gridAutoRows === "1px",
          gallery,
        )
        const point = await page.locator(gallery).evaluate((grid) => {
          const bounds = grid.parentElement.getBoundingClientRect()
          return { x: bounds.left + bounds.width / 2, y: bounds.top + bounds.height / 2 }
        })
        await page.mouse.move(point.x, point.y)
        await page.mouse.wheel(0, 1)
      }
      for (const profile of profiles) {
        await choose(page, profile)
        const check = (selector, expected) => checkStyle(selector, expected, page)
        try {
          if (path === "/") {
            await checkConfiguration(page, profile, scheme)
            await checkSidebar(page)
            await check('[data-slot="sidebar-container"]', { width: "--ui-sidebar-width" })
            await check("main header > div", { height: "--ui-toolbar-height" })
            const inactive = '[data-slot="sidebar-menu-button"][aria-pressed="false"]'
            await page.locator(inactive).first().hover()
            await check(inactive, { backgroundColor: "--ui-sidebar-hover" })
            const row = "main label[data-slot=item]"
            await page.locator(row).first().hover()
            await check(row, { backgroundColor: "--ui-row-hover" })
          }
          if (path === "/components/dropdown-menu") await checkMenu(page)
          if (path === "/components/select") {
            const picker = page.locator("#display-names")
            await picker.scrollIntoViewIfNeeded()
            const box = await picker.boundingBox()
            await check("#display-names", { borderRadius: "--ui-picker-radius" })
            await picker.hover()
            assert.deepEqual(await picker.boundingBox(), box)
            await picker.click()
            await page.getByRole("listbox").waitFor()
            await page.keyboard.press("Escape")
            await page.getByRole("listbox").waitFor({ state: "hidden" })
          }
          if (path === "/components/button") {
            await checkButtonStates(page)
          }
        } catch (error) {
          throw new Error(
            `${profile} ${scheme} ${path} at ${await page.evaluate(() => devicePixelRatio)}×`,
            { cause: error },
          )
        }
      }
    }
  }
}

async function checkProfiles(page) {
  const retina = await launch(2)
  try {
    await checkSchemes(await docsPage(retina, 2))
  } finally {
    await retina.close()
  }

  const picker = systemPicker(page)
  await page.goto(origin)
  assert.equal(await picker.inputValue(), "neutral")
  assert.deepEqual(
    await picker.locator("option").evaluateAll((options) => options.map((option) => option.value)),
    available,
  )
  for (const { id, name } of installed) {
    assert.equal(await picker.locator(`option[value="${id}"]`).innerText(), name)
    if (!profiles.includes(id)) continue
    await choose(page, id)
    assert.equal(await picker.inputValue(), id)
  }
  const saved = await picker.inputValue()
  await page.reload()
  assert.equal(await picker.inputValue(), saved)
  await page.goto(origin + "/?profile=neutral")
  assert.equal(await picker.inputValue(), "neutral")
  await page.goto(origin)
  assert.equal(await picker.inputValue(), saved)
  await checkSchemes(page)
  console.log(`Checked ${profiles.join(", ")} in both schemes at 1× and 2×`)
}

async function checkControls(page) {
  const picker = systemPicker(page)
  const expectStyle = (selector, expected) => checkStyle(selector, expected, page)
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

  await open(page, "/")
  for (const profile of profiles) {
    await choose(page, profile)
    const heights = await controlSizes(page)
    await expectControlRow(catalogControls, heights.default)
    await page.setViewportSize({ width: 375, height: 800 })
    await expectControlRow(catalogControls, heights.default, { wraps: true })
    await page.setViewportSize({ width: 1280, height: 800 })
  }
  const shadow = (locator) => locator.evaluate((el) => getComputedStyle(el).boxShadow)
  const search = page.getByRole("searchbox", { name: "Search blocks" })
  const idle = await shadow(page.locator(searchGroup))
  await search.focus()
  assert.notEqual(await shadow(page.locator(searchGroup)), idle)
  // Other toolbar actions may sit between the search field and the picker.
  const controlCount = await page.locator(catalogControls).count()
  for (let step = 0; step < controlCount; step++) {
    await page.keyboard.press("Tab")
    if (await picker.evaluate((el) => el.matches(":focus-visible"))) break
  }

  assert.ok(await picker.evaluate((el) => el.matches(":focus-visible")))
  await page.locator('[data-slot="sidebar-menu-button"]').first().focus()
  await page.keyboard.press("Tab")
  assert.ok(
    await page.locator('[data-slot="sidebar-menu-button"]:focus-visible').evaluate((el) => {
      const style = getComputedStyle(el)
      return (
        style.boxShadow !== "none" ||
        (parseFloat(style.outlineWidth) > 0 && style.outlineColor !== "rgba(0, 0, 0, 0)")
      )
    }),
    "Sidebar keyboard focus is visible",
  )

  for (const [route, selector] of [
    ["item", '[data-slot="item"]'],
    ["table", "tbody tr"],
    ["tabs", '[role="tabpanel"] [data-slot="item"]'],
  ]) {
    await open(page, "/components/" + route)
    for (const profile of profiles) {
      await choose(page, profile)
      await page
        .locator(stage + selector)
        .first()
        .hover()
      await expectStyle(stage + selector, { backgroundColor: "--ui-row-hover" })
      if (route === "item") {
        const staticRow = page.locator(stage + '[data-slot="item"][data-variant="outline"]').first()
        const background = () => staticRow.evaluate((el) => getComputedStyle(el).backgroundColor)
        const before = await background()
        await staticRow.hover()
        assert.equal(await background(), before)
      }
    }
  }
  await open(page, "/components/sidebar")
  for (const profile of profiles) {
    await choose(page, profile)
    await checkSidebar(page)
  }
  await open(page, "/components/navigation-menu")
  for (const profile of profiles) {
    await choose(page, profile)
    const { sm: compact, default: regular } = await controlSizes(page)
    await expectControlRow("header :is(.ui-button, select)", regular)
    await expectControlRow('[aria-label="Iteration toolbar"] .ui-button', compact, { wraps: true })
    await expectControlRow(
      stage + '.ui-content-frame > div [data-slot="navigation-menu-item"] > :is(button, a)',
      regular,
    )
  }
  const navTrigger = page.locator(stage + '[data-slot="navigation-menu-trigger"]').first()
  await navTrigger.focus()
  await navTrigger.press("Enter")
  const navPopupLink = '[data-slot="navigation-menu-content"] [data-slot="navigation-menu-link"]'
  await page.locator(navPopupLink).first().waitFor({ state: "visible" })
  for (let step = 0; step < 4; step++) {
    await page.keyboard.press("Tab")
    if ((await page.locator(navPopupLink + ":focus-visible").count()) > 0) break
  }

  assert.notEqual(await shadow(page.locator(navPopupLink + ":focus-visible")), "none")
  await page.keyboard.press("Escape")
  await open(page, "/components/message")
  await page.waitForLoadState("networkidle")
  const input = page.getByRole("textbox", { name: "Preview message" })
  // Exercise the rendered composer before setting draft text. Waiting for
  // an interactive menu action distinguishes hydration from server markup.
  await page.getByRole("button", { name: "Insert a sample prompt" }).click()
  await page.getByRole("menuitem", { name: "Suggest a shorter headline." }).click()
  assert.equal(await input.inputValue(), "Suggest a shorter headline.")
  await input.fill("Unsubmitted")
  await page.locator('button[aria-label="Add preview message"]:enabled').waitFor()
  for (const profile of profiles) {
    await choose(page, profile)
    await expectStyle(".ui-outgoing > .ui-bubble-content", {
      backgroundColor: "--ui-message",
      color: "--ui-message-fg",
    })
    await expectStyle(".ui-composer", {
      borderRadius: "--ui-composer-radius",
      padding: "--ui-composer-gutter",
    })
    await expectStyle(".ui-composer input", {
      fontSize: "--ui-chat-text",
      lineHeight: "--leading-normal",
    })
    assert.equal(await input.inputValue(), "Unsubmitted")
  }
  await page.getByRole("button", { name: "Switch to light mode", exact: true }).click()
  await page.locator('button[aria-label="Add preview message"]:enabled').waitFor()
  await input.focus()
  await input.press("Enter")
  await page.getByText("Unsubmitted", { exact: true }).waitFor()
  await open(page, "/components/switch")
  const toggle = page.locator("[role=switch]").first()
  await toggle.click()
  for (const profile of profiles) {
    await choose(page, profile)
    assert.equal(await toggle.getAttribute("aria-checked"), "true")
    await expectStyle("[role=switch] [data-slot=switch-thumb]", {
      backgroundColor: "--ui-switch-thumb-checked",
    })
    assert.ok(
      await toggle.evaluate((el) => {
        const thumb = el.firstElementChild
        return (
          getComputedStyle(thumb).backgroundColor !== getComputedStyle(el).backgroundColor &&
          thumb.getBoundingClientRect().x > el.getBoundingClientRect().x
        )
      }),
    )
  }
  // A separator fills the seam. Neither adjacent outline should paint over it.
  await page.goto(origin + "/components/button-group")
  const horizontal = stage + '.ui-button-group[data-orientation="horizontal"]'
  const vertical = stage + '.ui-button-group[data-orientation="vertical"]'
  const divider = ' > [data-slot="button-group-separator"]'

  for (const system of profiles) {
    await choose(page, system)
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

  await open(page, "/components/input")
  const groupInput = page.getByLabel("Username (default)", { exact: true })
  const fieldGroup = page.locator('.ui-field-group:has([aria-label="Username (default)"])')
  for (const profile of profiles) {
    await choose(page, profile)
    const rest = await shadow(fieldGroup)
    await groupInput.focus()
    const focused = await shadow(fieldGroup)
    assert.notEqual(focused, rest)
    await fieldGroup.hover()
    assert.equal(await shadow(fieldGroup), focused)
    await groupInput.evaluate((el) => {
      el.setAttribute("aria-invalid", "true")
      el.blur()
    })
    const invalid = await shadow(fieldGroup)
    assert.notEqual(invalid, rest)
    assert.notEqual(invalid, focused)
    await page.mouse.move(0, 0)
    assert.equal(await shadow(fieldGroup), invalid)
    await groupInput.focus()
    const invalidFocus = await fieldGroup.evaluate((el) => getComputedStyle(el).outlineStyle)
    assert.ok(
      invalidFocus === "solid" || (await shadow(fieldGroup)) !== invalid,
      "Invalid fields retain a keyboard focus indicator",
    )
    await groupInput.evaluate((el) => {
      el.removeAttribute("aria-invalid")
      el.blur()
    })
  }
  await open(page, "/components/button")
  for (const profile of profiles) {
    await choose(page, profile)
    await page.locator(action).first().focus()
    await page.keyboard.press("Tab")
    await expectStyle(stage + ".ui-button:focus-visible", {
      outlineWidth: "--ui-focus-width",
      outlineOffset: "--ui-focus-offset",
    })
    const danger = page.locator(stage + ".ui-outline.ui-danger").first()
    const ink = (locator) => locator.evaluate((el) => getComputedStyle(el).color)
    await danger.hover()
    assert.notEqual(
      await ink(danger),
      await ink(page.locator(stage + ".ui-outline:not(.ui-danger)").first()),
    )
    await page.mouse.move(0, 0)
    // Unlayered consumer overrides must win over the configured theme.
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
  }
}

async function checkOverrides(page) {
  const expectStyle = (selector, expected) => checkStyle(selector, expected, page)
  // Public CSS roles remain overrideable after activating an installed profile.
  const profile = "neutral"
  const openTestProfile = async (id) => {
    await page.goto(origin + "/components/" + id + "?scheme=light")
    await systemPicker(page).waitFor()
    await choose(page, profile)
    await page.addStyleTag({
      content: `
        :root[data-design-system="${profile}"] {
          --radius: 0px;
          --ui-panel-radius: 0px;
          --ui-dialog-radius: 0px;
          --ui-focus-width: 5px;
          --ui-feedback-duration: 777ms;
          --ui-control: 42px;
          --ui-control-radius: 4px;
          --ui-action-radius: 21px;
          --ui-field-radius: 3px;
          --ui-picker-radius: 7px;
          --ui-navigation-radius: 7px;
          --ui-toggle-radius: var(--ui-action-radius);
          --ui-popup-trigger-radius: var(--ui-action-radius);
          --ui-tab-radius: 11px;
          --ui-control-gutter: 17px;
          --ui-control-gap: 9px;
          --ui-field-icon: 15px;
          --ui-space-section: 23px;
          --ui-space-group: 13px;
        }
        :root[data-design-system="${profile}"] :is(.ui-control-default, .ui-field, .ui-picker) {
          --ui-control-gutter: 17px;
          --ui-control-gap: 9px;
          --ui-field-gutter: 17px;
          --ui-field-gap: 9px;
          --ui-picker-gutter: 17px;
          --ui-picker-gap: 9px;
        }
        :root[data-design-system="${profile}"] .ui-button.ui-outline:hover { text-decoration: underline; }
      `,
    })
  }
  const frame = { height: "42px", borderRadius: "3px" }
  const control = { height: "42px", borderRadius: "7px", paddingInline: "17px", gap: "9px" }
  const command = { ...control, borderRadius: "21px" }
  await openTestProfile("input")
  const invite = '[aria-label="Invite email (default)"]'
  const group = '.ui-field-group:has([aria-label="Username (default)"])'
  await expectStyle(invite, { ...frame, paddingInline: "17px" })
  await expectStyle(invite + " + button", command)
  await expectStyle(group, frame)
  // CSS repeats a short duration list across transition properties. Check
  // effective timings, not how the browser serializes the list.
  assert.deepEqual(
    await page
      .locator(group)
      .first()
      .evaluate((element) => {
        const { transitionDuration, transitionProperty } = getComputedStyle(element)
        const durations = transitionDuration.split(",").map((value) => value.trim())
        const properties = transitionProperty.split(",").map((value) => value.trim())
        return ["border-color", "background-color"].map((property) => {
          const index = properties.indexOf(property)
          return index === -1 ? null : durations[index % durations.length]
        })
      }),
    ["0.777s", "0.777s"],
  )
  await expectStyle(group + " [data-align=inline-start]", { paddingInlineStart: "17px" })
  await expectStyle(group + " input", { paddingInline: "9px 17px" })
  await expectStyle('[aria-label="Access (default)"]', control)
  await expectStyle('[aria-label="Team (default)"]', { ...control, paddingInline: "17px 41px" })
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
}

async function checkInteractions(page) {
  await page.emulateMedia({ reducedMotion: "reduce" })
  await open(page, "/components/slider")
  const sliders = page.locator(stage + '.ui-content-frame > div [data-slot="slider"]')
  assert.deepEqual(
    await sliders.evaluateAll((nodes) =>
      nodes.map((node) => node.querySelectorAll("input[type=range]").length),
    ),
    [1, 2, 1],
  )
  for (const name of ["Single", "Minimum", "Maximum"]) {
    const thumb = page.getByRole("slider", { name, exact: true })
    await thumb.press("ArrowRight")
    assert.equal(await thumb.evaluate((el) => el === document.activeElement), true)
  }

  await open(page, "/components/checkbox")
  const mixed = page.locator(stage + ".ui-content-frame > div [role=checkbox][aria-checked=mixed]")
  const checked = page
    .locator(
      stage + ".ui-content-frame > div [role=checkbox][aria-checked=true]:not([data-disabled])",
    )
    .first()
  const fill = (node) => node.evaluate((el) => getComputedStyle(el).backgroundColor)
  const mark = (node) => node.locator("svg").evaluate((el) => el.innerHTML)
  assert.equal(await fill(mixed), await fill(checked))
  assert.notEqual(await mark(mixed), await mark(checked))
  await mixed.press("Space")
  assert.equal(await mixed.count(), 0)

  await open(page, "/components/tabs")
  const list = page.getByRole("tablist", { name: "Preferences" })
  assert.equal(await list.getAttribute("aria-orientation"), "vertical")
  const tabs = list.getByRole("tab")
  await tabs.first().press("ArrowDown")
  assert.equal(await tabs.last().evaluate((el) => el === document.activeElement), true)
  await page.keyboard.press("Enter")
  assert.equal(await tabs.last().getAttribute("aria-selected"), "true")
  for (const dir of ["ltr", "rtl"]) {
    if (dir === "rtl") await page.getByRole("button", { name: "LTR", exact: true }).click()
    await page.setViewportSize({ width: dir === "ltr" ? 1280 : 375, height: 800 })
    await page.waitForFunction(() => {
      const indicators = document.querySelectorAll(
        '[aria-label="Live component stage"] .ui-content-frame > div [data-slot=tabs-indicator]',
      )
      return (
        indicators.length >= 2 &&
        [...indicators].every((indicator) => {
          const list = indicator.closest("[role=tablist]")
          const active = list.querySelector("[aria-selected=true]").getBoundingClientRect()
          const rect = indicator.getBoundingClientRect()
          return list.getAttribute("aria-orientation") === "vertical"
            ? Math.abs(active.y - rect.y) <= 1 && Math.abs(active.height - rect.height) <= 1
            : Math.abs(active.x - rect.x) <= 1 && Math.abs(active.width - rect.width) <= 1
        })
      )
    })
  }
}

const suites = {
  interactions: checkInteractions,
  profiles: checkProfiles,
  controls: checkControls,
  catalog: checkCatalog,
  map: checkSystemMap,
  blocks: checkBlocks,
  impact: checkImpact,
  playground: checkPlayground,
  recreations: checkRecreations,
  overrides: checkOverrides,
}
const requested = args.filter((arg) => arg !== "--all-profiles")
const names = requested.length ? requested : Object.keys(suites)
console.log("System profiles:", profiles.join(", "))
for (const name of names)
  assert(Object.hasOwn(suites, name), "Choose suites from " + Object.keys(suites).join(", "))
const { dist } = await verificationBuild()
const browser = await launch(1)
try {
  for (const name of names) {
    const start = performance.now()
    const page = await docsPage(browser, 1)
    console.log("Checking", name)
    await suites[name](page, origin, profiles)
    await page.close()
    assert.deepEqual(errors, [])
    console.log(name, "passed in", ((performance.now() - start) / 1000).toFixed(1) + "s")
  }
} finally {
  await browser.close()
}

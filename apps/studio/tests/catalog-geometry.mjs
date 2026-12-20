import assert from "node:assert/strict"

import { controlSizes, expectStyle } from "./styles.mjs"

export function measureControls(stage, heights) {
  const failures = []
  const labels = stage.querySelectorAll(
    ".ui-button, .ui-field, .ui-field-text, .ui-picker, .ui-item, [data-slot=item-title], [data-slot=item-description], [data-sidebar=menu-button], .ui-badge, [data-slot=status-badge], .ui-menu-item, .ui-tab, .ui-toggle",
  )
  for (const label of labels) {
    const { lineHeight, fontSize } = getComputedStyle(label)
    if (parseFloat(lineHeight) !== parseFloat(fontSize) * 1.5)
      failures.push({ slot: label.dataset.slot, lineHeight, fontSize })
  }
  const controls = stage.querySelectorAll(
    ".ui-button, .ui-field, .ui-tab, .ui-toggle, .ui-toolbar-item, [data-slot=button-group-text], [data-slot=navigation-menu-item] > [data-slot=navigation-menu-link]",
  )
  const sizeOf = (element) =>
    Object.keys(heights).find((size) => element.classList.contains("ui-control-" + size)) ??
    "default"
  for (const control of controls) {
    if (!control.getClientRects().length) continue
    // Block groups grow with their content. Inline groups own their border
    // and the nested input must fill the remaining space.
    if (control.querySelector(':scope > :is(textarea, [data-align^="block"])')) continue
    const toolbar = control.closest(".ui-toolbar, .ui-composer, [data-slot=input-group-addon]")
    const parent = control.parentElement
    const inheritsSize =
      toolbar?.matches(".ui-toolbar") ||
      (parent.matches(".ui-composer") && sizeOf(control) === "default")
    const size = sizeOf(inheritsSize ? toolbar : control)
    // Questionnaire controls preserve a larger mobile touch target.
    const touchTarget = innerWidth < 640 && control.closest("[data-slot=questionnaire]")
    let expected = touchTarget ? 44 : heights[size]
    if (parent.matches(".ui-field-group")) {
      // A block addon occupies its own row inside the same field frame.
      const addon = parent.querySelector(':scope > [data-align^="block"]')
      expected = parent.clientHeight - (addon?.offsetHeight ?? 0)
    }
    // The command search frame is intentionally one menu row plus a 4px inset.
    if (control.matches('[data-slot="command-input-wrapper"] > [data-slot="input-group"]')) {
      const row = getComputedStyle(control).getPropertyValue("--ui-menu-row")
      expected = Number.parseFloat(row) + 4
    }
    // Read the fractional layout size before any transient scaling transforms.
    const style = getComputedStyle(control)
    let height = parseFloat(style.height)
    // Picker surfaces may reserve space for a stroke or shadow within the row.
    if (control.matches(".ui-picker") && !toolbar) {
      const frame = control.closest("[data-slot=native-select-wrapper]") ?? control
      const margins = getComputedStyle(frame)
      height += parseFloat(margins.marginBlockStart) + parseFloat(margins.marginBlockEnd)
    }
    const width = parseFloat(style.width)
    // Previous and Next collapse to icon-only links at the small breakpoint.
    const square =
      control.matches(".ui-control-icon") ||
      (innerWidth < 640 &&
        control.matches(
          '[data-slot=pagination-link]:is([aria-label="Go to previous page"], [aria-label="Go to next page"])',
        ))
    if (height !== expected || (square && (width !== expected || style.paddingInline !== "0px"))) {
      failures.push({
        slot: control.dataset.slot,
        size,
        expected,
        height,
        width,
        paddingInline: style.paddingInline,
      })
    }
    if (control.matches(".ui-picker") && control.scrollHeight > control.clientHeight) {
      failures.push({
        slot: control.dataset.slot,
        size,
        overflow: control.scrollHeight - control.clientHeight,
      })
    }
  }
  if (document.documentElement.scrollWidth > innerWidth)
    failures.push("page overflow to " + document.documentElement.scrollWidth)
  return failures
}

const standard = {
  height: "--ui-control",
  paddingInline: "--ui-control-gutter",
  gap: "--ui-control-gap",
  fontSize: "--ui-control-text",
  lineHeight: "--leading-normal",
}

async function checkNavigation(page, id, check) {
  const toolbarItem = { ...standard, borderRadius: "--ui-navigation-radius" }
  const icon = { ...toolbarItem, paddingInline: "0px", width: "--ui-control" }
  const glyph = { width: "--control-icon" }
  if (id === "menubar") await check("[data-slot=menubar-trigger]", toolbarItem)
  if (id === "navigation-menu") {
    const trigger =
      '[aria-label="Live component stage"] .ui-content-frame > div [data-slot=navigation-menu-trigger]'
    await check(trigger, toolbarItem)
    await check(trigger + " svg", glyph)
    await check("[data-slot=navigation-menu-item] > [data-slot=navigation-menu-link]", toolbarItem)
    await page.locator(trigger).press("Enter")
    const link = "[data-slot=navigation-menu-content] [data-slot=navigation-menu-link]"
    await check(link, {
      padding: "--ui-space-inline",
      borderRadius: "--ui-radius-md",
    })
    assert.ok(
      await page
        .locator(link)
        .first()
        .evaluate((el) => el.clientHeight >= el.scrollHeight),
    )
    await page.keyboard.press("Escape")
  }
  if (id === "pagination") {
    await check('[aria-label="Go to previous page"]', toolbarItem)
    await check('[aria-label="Go to next page"]', toolbarItem)
    await check("[data-slot=pagination-link][aria-current=page]", {
      ...standard,
      paddingInline: "0px",
      width: "--ui-control",
    })
    await check("[data-slot=pagination-ellipsis]", icon)
  }
  if (id === "calendar") {
    const arrow = "[data-slot=calendar] nav button"
    await check(arrow, icon)
    await check(arrow + " svg", glyph)
  }
}

async function checkJoinedControls(page, id, check) {
  const group = id === "button-group" ? '[aria-label="Export format"]' : '[aria-label="Time range"]'
  const radius = id === "button-group" ? "--ui-button-group-radius" : "--ui-toggle-radius"
  for (const direction of ["ltr", "rtl"]) {
    await check(group + " > :first-child", {
      ...standard,
      direction,
      borderStartStartRadius: radius,
      borderEndStartRadius: radius,
      borderStartEndRadius: "0px",
      borderEndEndRadius: "0px",
      borderInlineStartWidth: "1px",
      borderInlineEndWidth: "1px",
    })
    const joined = { ...standard, borderInlineStartWidth: "0px", borderInlineEndWidth: "1px" }
    await check(group + " > :nth-child(2)", { ...joined, borderRadius: "0px", boxShadow: "none" })
    await check(group + " > :last-child", {
      ...joined,
      borderStartStartRadius: "0px",
      borderEndStartRadius: "0px",
      borderStartEndRadius: radius,
      borderEndEndRadius: radius,
    })
    await page.getByRole("button", { name: direction.toUpperCase(), exact: true }).click()
  }
}

async function checkFields(page, heights, check) {
  for (const [size, height] of Object.entries(heights)) {
    const invite = `input[aria-label="Invite email (${size})"]`
    const group = `.ui-field-group:has([aria-label="Username (${size})"])`
    const frame = { height: height + "px", borderRadius: "--ui-field-radius" }
    await check(invite, { ...frame, paddingInline: "--ui-field-gutter" })
    await check(group, frame)
    await check(group + " [data-align=inline-start]", { paddingInlineStart: "--ui-field-gutter" })
    await check(group + " input", { paddingInlineStart: "--ui-field-gap" })
    const fontSize = await page.locator(invite).evaluate((el) => getComputedStyle(el).fontSize)
    await check(group + " input", { fontSize })
    await check(group + " [data-align=inline-start]", { fontSize })
    const native = `[aria-label="Team (${size})"]`
    const custom = `[aria-label="Access (${size})"]`
    const picker = { borderRadius: "--ui-picker-radius", paddingInlineStart: "--ui-picker-gutter" }
    await check(native, picker)
    await check(custom, picker)
    const caret = await page.locator(native + " + svg").evaluate((svg) => {
      const style = getComputedStyle(svg.previousElementSibling)
      const width = getComputedStyle(svg).width
      return {
        width,
        reserved: parseFloat(style.paddingInlineEnd) - parseFloat(style.paddingInlineStart),
      }
    })
    assert.ok(
      caret.reserved >= parseFloat(caret.width),
      "Native select reserves space for its caret",
    )
    await check(custom + " svg", { width: caret.width })
    if (size === "default") {
      await check(invite + " + button", { ...standard, borderRadius: "--ui-action-radius" })
      await check(custom, { ...standard, paddingInline: "--ui-picker-gutter" })
    }
  }
}

async function checkMenu(page, id, expectStyle) {
  const trigger = {
    "context-menu": "[data-slot=context-menu-trigger]",
    "dropdown-menu": "button",
    menubar: "[data-slot=menubar-trigger]",
    combobox: "input",
    select: "[data-slot=select-trigger]",
  }[id]
  if (trigger) {
    await page
      .locator('[aria-label="Live component stage"]')
      .locator(trigger)
      .first()
      .click({
        button: id === "context-menu" ? "right" : "left",
      })
  }
  const menuItem = ".ui-menu-item:not(#anatomy .ui-menu-item)"
  await expectStyle(`${menuItem}:visible`, {
    lineHeight: "--leading-normal",
    minHeight: "--ui-menu-row",
    borderRadius: "--ui-menu-radius",
    paddingInlineStart: "--ui-menu-item-gutter",
    gap: "--ui-menu-item-gap",
  })
  if (id === "dropdown-menu") {
    await expectStyle(`${menuItem} > svg`, { width: "--ui-menu-icon" })
    await expectStyle("[role=menuitemcheckbox] svg", { width: "--ui-menu-indicator" })
    await expectStyle(".ui-menu-divider:not(#anatomy .ui-menu-divider)", {
      margin: "--ui-menu-divider-margin",
    })
  }
  if (trigger) {
    await page.keyboard.press("Escape")
    await page.locator(menuItem).first().waitFor({ state: "hidden" })
  }
}

async function checkSheetMeasurements(page) {
  const close = page.locator("#anatomy button").filter({ hasText: "SheetClose" }).first()
  await close.hover()
  const labels = page.locator("#anatomy [data-measurement]")
  await page.locator('#anatomy [data-measurement="height"]').waitFor()
  const position = page.getByTitle("Filter property trace to position").locator("../..")
  const summary = await position.innerText()
  assert.match(summary, /absolute/)
  assert.match(summary, /SheetContent padding edge/)
  assert.match(summary, /TOP\s+12px\s+RIGHT\s+12px/i)
  assert.match(summary, /--ui-space-section/)
  const boxes = await labels.evaluateAll((nodes) =>
    nodes.map((node) => {
      const { left, top, right, bottom } = node.getBoundingClientRect()
      return { key: node.dataset.measurement, left, top, right, bottom }
    }),
  )
  assert(boxes.some((box) => box.key === "width"))
  assert(boxes.some((box) => box.key.startsWith("distance-")))
  for (const [i, a] of boxes.entries()) {
    for (const b of boxes.slice(i + 1)) {
      assert(
        a.right + 2 <= b.left ||
          b.right + 2 <= a.left ||
          a.bottom + 2 <= b.top ||
          b.bottom + 2 <= a.top,
        `SheetClose measurements overlap: ${a.key} and ${b.key}`,
      )
    }
  }
}

export async function checkCatalog(page, origin, profiles, ids) {
  const routes = ids ? ids.map((id) => "/components/" + id) : await catalogRoutes(page, origin)
  await page.setViewportSize({ width: 1280, height: 800 })
  await checkRoutes(page, origin, profiles, routes)
}

async function catalogRoutes(page, origin) {
  await page.goto(origin)
  const links = page.locator('nav[aria-label="Components"] a[href^="/components/"]')
  await links.first().waitFor()
  return links.evaluateAll((rows) => rows.map((row) => row.pathname))
}

async function checkRoutes(page, origin, profiles, routes) {
  const stage = page.locator('[aria-label="Live component stage"]')
  for (const path of routes) {
    const id = path.split("/").at(-1)
    await page.goto(origin + path + "?profile=neutral")
    await stage.waitFor()
    await page.addStyleTag({
      content: "* { transition: none !important; animation: none !important }",
    })
    await page.evaluate(() => document.fonts.ready)
    for (const system of profiles) {
      await page.getByLabel("Design system", { exact: true }).selectOption(system)
      const check = (selector, expected) => expectStyle(selector, expected, page)
      try {
        const heights = await controlSizes(page)
        assert.equal(await page.locator("html").getAttribute("data-design-system"), system)
        if (["menubar", "navigation-menu", "pagination", "calendar"].includes(id))
          await checkNavigation(page, id, check)
        if (id === "button-group" || id === "toggle-group")
          await checkJoinedControls(page, id, check)
        if (id === "sheet" && system === "neutral") await checkSheetMeasurements(page)
        if (id === "button") {
          await check(".ui-button.ui-radius-action", {
            ...standard,
            borderRadius: "--ui-action-radius",
          })
          await check(".ui-button.ui-radius-picker", {
            ...standard,
            borderRadius: "--ui-picker-radius",
          })
          assert.equal(await stage.locator("table").count(), 8)
          const intents = stage.getByRole("radiogroup", { name: "Intent" })
          for (const intent of ["neutral", "accent", "success", "warning", "danger", "Automatic"]) {
            await intents.getByText(intent, { exact: true }).click()
            const semantic = ["success", "warning", "danger"].includes(intent)
            await check('[aria-label="Add (soft, default)"]', {
              borderTopColor: semantic ? "--intent-border" : "--ui-control-border",
            })
            await check('[aria-label="Add (destructive, default)"]', {
              borderTopColor: "--intent-border",
            })
          }
          for (const size of Object.keys(heights)) {
            const buttons = stage.locator(`table .ui-button.ui-control-${size}`)
            assert.equal(await buttons.count(), 24)
            assert.equal(await buttons.filter({ hasText: "Add" }).count(), 16)
            assert.equal(await buttons.locator('[data-icon="inline-start"]').count(), 8)
            assert.equal(await buttons.locator("svg").count(), 16)
            const dim = heights[size] + "px"
            await check(`[aria-label="Add (outline, ${size})"]`, {
              height: dim,
              width: dim,
              paddingInline: "0px",
            })
          }
        }
        if (id === "dropdown-menu" || id === "popover") {
          await check(`[data-slot=${id}-trigger]`, {
            borderRadius: "--ui-popup-trigger-radius",
          })
        }
        if (id === "combobox") {
          const entry = { height: heights.default + "px", borderRadius: "--ui-field-radius" }
          await check('[aria-label="Live component stage"] .ui-field-group', entry)
          const trigger = '[data-slot=combobox-trigger][aria-label="Framework"]'
          await check(trigger, { ...standard, borderRadius: "--ui-picker-radius" })
          await page.locator(trigger).click()
          const search = page.getByRole("combobox", { name: "Search frameworks", exact: true })
          await search.fill("ast")
          await check("[data-slot=combobox-content] .ui-field-group:focus-within", entry)
          await search.press("ArrowDown")
          await search.press("Enter")
          await search.waitFor({ state: "hidden" })
          assert.equal(await page.locator(trigger).innerText(), "Astro")
        }
        if (id === "input") await checkFields(page, heights, check)
        if (id === "toggle") {
          const toggle = page.getByRole("button", { name: "Default toggle", exact: true })
          await toggle.click()
          assert.equal(await toggle.getAttribute("aria-pressed"), "true")
          await toggle.press("Space")
          assert.equal(await toggle.getAttribute("aria-pressed"), "false")
          for (const name of ["Default toggle", "Outline toggle"])
            await check(`[aria-label="${name}"]`, {
              ...standard,
              borderRadius: "--ui-toggle-radius",
            })
        }
        if (id === "tabs") {
          const password = stage.getByRole("tab", { name: "Password", exact: true })
          await password.click()
          assert.equal(await password.getAttribute("aria-selected"), "true")
          await stage.getByText("Password settings panel.", { exact: true }).waitFor()
          await stage.getByRole("tab", { name: "Account", exact: true }).click()
          await check("[data-slot=tabs-list][data-variant=default] .ui-tab", {
            ...standard,
            borderRadius: "--ui-tab-radius",
          })
        }
        if (id === "select") {
          for (const name of ["Dots", "Plain", "Muted"]) {
            const group = stage.getByRole("group", { name, exact: true })
            const triggers = group.getByRole("combobox")
            assert.deepEqual(
              await triggers.evaluateAll((items) => items.map((item) => item.dataset.size)),
              Object.keys(heights),
              `Select sizes on ${name}`,
            )
          }
        }
        const section = "--ui-space-section"
        const group = "--ui-space-group"
        const inline = "--ui-space-inline"
        if (id === "card") {
          for (const [size, inset] of [
            ["default", section],
            ["sm", group],
          ]) {
            const card = `[data-slot=card][data-size=${size}]`
            await check(card, { gap: inset, paddingTop: inset, paddingBottom: "0px" })
            await check(card + " [data-slot=card-header]", {
              paddingInline: inset,
              rowGap: "--ui-space-detail",
              columnGap: group,
            })
            await check(card + " [data-slot=card-content]", { paddingInline: inset })
            await check(card + " [data-slot=card-footer]", {
              paddingInline: inset,
              paddingBlock: group,
              gap: inline,
            })
          }
        }
        if (id === "field") {
          await check("[data-slot=field][data-orientation=vertical]", { gap: inline })
          await check("[data-slot=field][data-orientation=horizontal]", { gap: inline })
        }
        if (id === "dialog" || id === "alert-dialog") {
          const portalDialog = ".ui-dialog:not(#anatomy .ui-dialog)"
          await stage.locator("button").first().click()
          await check(`${portalDialog}:visible`, {
            width: "--ui-dialog-width",
            padding: "--ui-space-section",
            gap: section,
            borderRadius: "--ui-dialog-radius",
          })
          await page.keyboard.press("Escape")
          await page.locator(portalDialog).first().waitFor({ state: "hidden" })
        }
        if (id === "tooltip") {
          await stage.locator("button").first().hover()
          await check(".ui-tooltip:not(#anatomy .ui-tooltip):visible", {
            backgroundColor: "--ui-tooltip",
            color: "--ui-tooltip-fg",
          })
          await page.mouse.move(0, 0)
        }
        if (id === "badge") await check("[data-slot=badge]", { height: "--ui-badge" })
        if (id === "avatar") {
          for (const size of ["sm", "default", "lg"]) {
            const suffix = size === "default" ? "" : "-" + size
            const diameter = "--ui-avatar" + suffix
            await check(`[data-slot=avatar][data-size="${size}"] [data-slot=avatar-fallback]`, {
              height: diameter,
              width: diameter,
              fontSize: "--ui-avatar-text" + suffix,
            })
          }
        }
        if (id === "checkbox" || id === "radio-group") {
          const role = id === "checkbox" ? "checkbox" : "radio"
          const choices = stage.getByRole(role, { disabled: false })
          const selected = choices.first()
          await selected.click()
          assert.equal(await selected.getAttribute("aria-checked"), "true")
          await selected.hover()
          await check(`[role=${role}][aria-checked=true]`, {
            backgroundColor: role === "checkbox" ? "--primary" : "--ui-radio-selected",
          })
          await (role === "checkbox" ? selected : choices.nth(1)).click()
          assert.equal(await selected.getAttribute("aria-checked"), "false")
        }
        if (id === "checkbox") {
          await check("[role=checkbox]", {
            height: "--ui-check",
            borderRadius: "--ui-check-radius",
          })
        }
        if (id === "questionnaire") {
          const choice = "[data-slot=questionnaire-choice]"
          const firstChoice = stage.locator(choice).first()
          await firstChoice.click()
          const offset = await firstChoice.evaluate((row) => {
            const mark = row
              .querySelector("[data-slot=questionnaire-choice-indicator]")
              .getBoundingClientRect()
            const label = row
              .querySelector("[data-slot=questionnaire-choice-label]")
              .getBoundingClientRect()
            return mark.top + mark.height / 2 - label.top - label.height / 2
          })
          assert.ok(Math.abs(offset) < 0.02, "Choice alignment: " + offset)
          await check(choice + " [data-slot=questionnaire-choice-indicator]", {
            height: "--ui-radio",
          })
          await check(choice + " [data-slot=questionnaire-choice-indicator-dot]", {
            height: "--ui-radio-indicator",
          })
        }
        if (id === "radio-group") {
          await check("[role=radiogroup]", { gap: "--ui-space-inline" })
          await check("[role=radio]", { height: "--ui-radio" })
          await check("[data-slot=radio-group-indicator] > span", {
            height: "--ui-radio-indicator",
          })
        }
        if (
          ["command", "context-menu", "dropdown-menu", "menubar", "select", "combobox"].includes(id)
        )
          await checkMenu(page, id, check)
        assert.deepEqual(await stage.evaluate(measureControls, heights), [])
        await page.setViewportSize({ width: 375, height: 800 })
        assert.deepEqual(await stage.evaluate(measureControls, heights), [])
        await page.setViewportSize({ width: 1280, height: 800 })
      } catch (error) {
        throw new Error(`${system} ${path} at ${page.viewportSize().width}px`, { cause: error })
      }
    }
  }
  console.log(
    `Checked ${routes.length} previews in ${profiles.join(", ")} at desktop and mobile widths`,
  )
}

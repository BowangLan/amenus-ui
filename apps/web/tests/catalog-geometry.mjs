import assert from "node:assert/strict"

// Independent of the custom properties under test. These sizes are the
// component contract, including steps interpolated for uncaptured controls.
const sizes = {
  linear: { xs: 20, sm: 24, default: 28, lg: 32 },
  notion: { xs: 20, sm: 24, default: 28, lg: 32 },
  chatgpt: { xs: 24, sm: 32, default: 36, lg: 40 },
  cult: { xs: 28, sm: 32, default: 36, lg: 48 },
  luma: { xs: 24, sm: 30, default: 38, lg: 44 },
}

function measureControls(stage, heights) {
  const failures = []
  const linear = document.documentElement.dataset.designSystem === "linear"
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
    const size = sizeOf(toolbar?.matches(".ui-toolbar") ? toolbar : control)
    // Questionnaire controls preserve a larger mobile touch target.
    const touchTarget = innerWidth < 640 && control.closest("[data-slot=questionnaire]")
    const expected = touchTarget
      ? 44
      : control.parentElement.matches(".ui-field-group")
        ? control.parentElement.clientHeight
        : heights[size]
    // Read the fractional layout size before any transient scaling transforms.
    const style = getComputedStyle(control)
    let height = parseFloat(style.height)
    // The large Linear picker reserves space for its shadow inside the row.
    if (linear && size === "lg" && control.matches(".ui-picker") && !toolbar) {
      const frame = control.closest("[data-slot=native-select-wrapper]") ?? control
      const margins = getComputedStyle(frame)
      height += parseFloat(margins.marginBlockStart) + parseFloat(margins.marginBlockEnd)
    }
    const width = parseFloat(style.width)
    // Previous and Next collapse to icon-only links at the small breakpoint.
    const square =
      control.matches(".ui-control-icon") ||
      (innerWidth < 640 && control.matches("[data-slot=pagination-link]"))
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

// Equal row heights must not imply equal corner radii.
const corners = {
  linear: { action: "9999px", picker: "8px", field: "8px" },
  notion: { action: "6px", picker: "6px", field: "6px" },
  chatgpt: { action: "8px", picker: "8px", field: "8px" },
  cult: { action: "9999px", picker: "10px", field: "10px" },
  luma: { action: "9999px", picker: "8px", field: "8px" },
}

const usesPillNavigation = (system) => system === "luma" || system === "cult"

function defaultControl(system, role = "picker") {
  const metrics = {
    linear: { paddingInline: "10px", borderWidth: "1px", fontSize: "12px", lineHeight: "normal" },
    chatgpt: { paddingInline: "12px", borderWidth: "0px", fontSize: "14px", lineHeight: "14px" },
    notion: { paddingInline: "8px", borderWidth: "1px", fontSize: "14px", lineHeight: "16.8px" },
    cult: { paddingInline: "16px", borderWidth: "1px", fontSize: "14px", lineHeight: "20px" },
    luma: {
      paddingInline: "14px",
      gap: "8px",
      borderWidth: "1px",
      fontSize: "16px",
      lineHeight: "16px",
    },
  }
  return {
    height: sizes[system].default + "px",
    borderRadius: corners[system][role],
    paddingBlock: "0px",
    gap: "6px",
    ...metrics[system],
  }
}

async function checkNavigation(page, id, system, check) {
  const pill = usesPillNavigation(system)
  const standard = defaultControl(system, pill ? "action" : "picker")
  const toolbarItem = { ...standard, ...((system === "notion" || pill) && { borderWidth: "0px" }) }
  const ghostAction = { ...standard, ...(system === "notion" && { borderWidth: "0px" }) }
  const icon = { ...ghostAction, paddingInline: "0px", width: standard.height }
  const ellipsis = { ...toolbarItem, paddingInline: "0px", width: standard.height }
  const glyph = {
    width: { linear: "14px", notion: "16px", chatgpt: "18px", cult: "16px", luma: "16px" }[system],
  }
  if (id === "menubar") await check("[data-slot=menubar-trigger]", toolbarItem)
  if (id === "navigation-menu") {
    const trigger = "[data-slot=navigation-menu-trigger]"
    await check(trigger, toolbarItem)
    await check(trigger + " svg", glyph)
    await check("[data-slot=navigation-menu-item] > [data-slot=navigation-menu-link]", toolbarItem)
    await page.locator(trigger).press("Enter")
    const link = "[data-slot=navigation-menu-content] [data-slot=navigation-menu-link]"
    await check(link, {
      padding: system === "chatgpt" || system === "luma" ? "10px" : "8px",
      borderRadius: "6px",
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
    await check('[aria-label="Go to previous page"]', ghostAction)
    await check('[aria-label="Go to next page"]', ghostAction)
    await check("[data-slot=pagination-link][aria-current=page]", {
      ...standard,
      paddingInline: "0px",
      width: standard.height,
    })
    await check("[data-slot=pagination-ellipsis]", ellipsis)
  }
  if (id === "calendar") {
    const arrow = "[data-slot=calendar] nav button"
    await check(arrow, icon)
    await check(arrow + " svg", glyph)
  }
}

async function checkJoinedControls(page, id, system, check) {
  const group = id === "button-group" ? '[aria-label="Export format"]' : '[aria-label="Time range"]'
  const standard = defaultControl(system, usesPillNavigation(system) ? "action" : "picker")
  const radius = standard.borderRadius
  await check(group + " > :first-child", {
    ...standard,
    borderWidth: "1px",
    borderRadius: radius + " 0px 0px " + radius,
  })
  const joined = { ...standard, borderWidth: "1px 1px 1px 0px" }
  await check(group + " > :nth-child(2)", { ...joined, borderRadius: "0px", boxShadow: "none" })
  await check(group + " > :last-child", {
    ...joined,
    borderRadius: "0px " + radius + " " + radius + " 0px",
  })
  await page.getByRole("button", { name: "LTR", exact: true }).click()
  await check(group + " > :first-child", { borderRadius: "0px " + radius + " " + radius + " 0px" })
  await check(group + " > :last-child", {
    borderRadius: radius + " 0px 0px " + radius,
    borderWidth: "1px 0px 1px 1px",
  })
  await page.getByRole("button", { name: "RTL", exact: true }).click()
}

async function checkFields(system, expectStyle) {
  const standard = defaultControl(system)
  for (const [size, height] of Object.entries(sizes[system])) {
    const compact = size === "xs"
    const large = size === "lg"
    const regular = size === "default"
    const chat = system === "chatgpt"
    const linear = system === "linear"
    const notion = system === "notion"
    const pill = usesPillNavigation(system)
    const radius = {
      linear: size === "sm" ? "6px" : "8px",
      chatgpt: compact ? "4px" : "8px",
      notion: compact ? "4px" : large ? "8px" : "6px",
      cult: "10px",
      luma: "8px",
    }[system]
    const gutter = regular
      ? standard.paddingInline
      : {
          linear: "12px",
          chatgpt: compact ? "8px" : large ? "14px" : "12px",
          notion: compact ? "6px" : large ? "10px" : "8px",
          cult: large ? "16px" : "12px",
          luma: compact ? "8px" : large ? "18px" : "10px",
        }[system]
    const pickerFont =
      linear || (compact && system === "cult")
        ? "13px"
        : compact
          ? "12px"
          : system === "luma" && large
            ? "18px"
            : "14px"
    const font = chat && large ? "16px" : pickerFont
    const invite = `input[aria-label="Invite email (${size})"]`
    const group = `.ui-field-group:has([aria-label="Username (${size})"])`
    const box = { height: height + "px" }
    await expectStyle(invite, {
      ...box,
      fontSize: font,
      borderRadius: radius,
      paddingInline: gutter,
    })
    await expectStyle(
      invite + " + button",
      regular
        ? { ...defaultControl(system, "action"), ...(notion && { borderWidth: "0px" }) }
        : {
            ...box,
            borderRadius: linear || pill ? corners[system].action : radius,
            ...(chat && { paddingInline: gutter, fontSize: compact ? "12px" : "14px" }),
          },
    )
    await expectStyle(group, { ...box, borderRadius: radius })
    await expectStyle(group + " [data-align=inline-start]", {
      paddingInlineStart: gutter,
      fontSize: font,
    })
    await expectStyle(group + " input", {
      paddingInlineStart:
        chat && !regular ? (compact ? "4px" : large ? "10px" : "8px") : standard.gap,
      fontSize: font,
    })
    const chevron = {
      linear: "10px",
      chatgpt: compact ? "16px" : "18px",
      notion: compact ? "14px" : "16px",
      cult: "16px",
      luma: "16px",
    }[system]
    await expectStyle(`[aria-label="Team (${size})"] + svg`, { width: chevron })
    await expectStyle(`[aria-label="Access (${size})"] svg`, { width: chevron })
    if (regular) {
      await expectStyle('[aria-label="Access (default)"]', standard)
      await expectStyle('[aria-label="Team (default)"]', {
        ...standard,
        // A native select reserves the trailing icon and gap inside its padding.
        paddingInline:
          standard.paddingInline +
          { linear: " 26px", chatgpt: " 36px", notion: " 30px", cult: " 38px", luma: " 38px" }[
            system
          ],
      })
      continue
    }
    for (const picker of ["Team", "Access"]) {
      await expectStyle(`[aria-label="${picker} (${size})"]`, {
        height: linear && large ? "30px" : box.height,
        paddingInlineStart: linear ? "10px" : gutter,
        borderRadius: radius,
        fontSize: pickerFont,
      })
    }
  }
}

async function checkMenu(page, id, system, expectStyle) {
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
  // Action popups and picker options have distinct geometry in Linear.
  const isAction = ["dropdown-menu", "context-menu", "menubar"].includes(id)
  const action = { height: "32px", borderRadius: "8px", paddingInlineStart: "14px", gap: "8px" }
  const option = { height: "28px", borderRadius: "6px", paddingInlineStart: "8px", gap: "8px" }
  await expectStyle(
    ".ui-menu-item:visible",
    {
      linear: isAction ? action : option,
      chatgpt: { height: "36px", borderRadius: "12px", paddingInlineStart: "10px", gap: "6px" },
      notion: { ...option, height: "30px" },
      cult: { ...option, height: "32px" },
      luma: { height: "32px", borderRadius: "4px", paddingInlineStart: "8px", gap: "8px" },
    }[system],
  )
  if (id === "dropdown-menu") {
    if (system === "notion") {
      const menu = '[data-slot="dropdown-menu-content"]'
      await expectStyle(menu + ' [data-slot="dropdown-menu-label"]', {
        marginBlock: "6px 8px",
        paddingBlock: "0px",
        lineHeight: "14.4px",
      })
      const offsets = await page.locator(menu).evaluate((popup) => {
        const label = popup
          .querySelector('[data-slot="dropdown-menu-label"]')
          .getBoundingClientRect()
        const action = popup
          .querySelector('[data-slot="dropdown-menu-item"]')
          .getBoundingClientRect()
        return [label.top - popup.getBoundingClientRect().top, action.top - label.bottom]
      })
      // The 4px popup inset precedes the label. The 1px group gap follows it.
      assert.deepEqual(offsets, [10, 9])
    }
    await expectStyle(".ui-menu-item > svg", { width: "16px" })
    await expectStyle("[role=menuitemcheckbox] svg", { width: "16px" })
    await expectStyle(".ui-menu-divider", {
      margin: {
        linear: "0px",
        chatgpt: "8px",
        notion: "4px 0px",
        cult: "4px 0px",
        luma: "4px 0px",
      }[system],
    })
  }
  if (trigger) {
    await page.keyboard.press("Escape")
    await page.locator(".ui-menu-item").first().waitFor({ state: "hidden" })
  }
}

export async function checkCatalog(page, origin, expectStyle) {
  await page.goto(origin)
  const links = page.locator('nav[aria-label="Components"] a[href^="/components/"]')
  await links.first().waitFor()
  const routes = await links.evaluateAll((rows) => rows.map((row) => row.pathname))
  const stage = page.locator('[aria-label="Live component stage"]')
  for (const path of routes) {
    const id = path.split("/").at(-1)
    await page.goto(origin + path)
    await stage.waitFor()
    await page.addStyleTag({
      content: "* { transition: none !important; animation: none !important }",
    })
    await page.evaluate(() => document.fonts.ready)
    for (const [system, heights] of Object.entries(sizes)) {
      await page.getByLabel("Design system", { exact: true }).selectOption(system)
      const check = (selector, expected) => expectStyle(selector, expected, page)
      try {
        const chat = system === "chatgpt"
        const notion = system === "notion"
        const pill = usesPillNavigation(system)
        assert.equal(await page.locator("html").getAttribute("data-design-system"), system)
        if (["menubar", "navigation-menu", "pagination", "calendar"].includes(id))
          await checkNavigation(page, id, system, check)
        if (id === "button-group" || id === "toggle-group")
          await checkJoinedControls(page, id, system, check)
        if (id === "button") {
          if (notion)
            await check('[aria-label="Live component stage"] .ui-button.ui-solid', {
              backgroundColor: "rgb(39, 131, 222)",
              color: "rgb(243, 249, 253)",
              fontWeight: "500",
              height: "28px",
              borderRadius: "6px",
              paddingInline: "8px",
            })
          await check(".ui-button.ui-radius-action", defaultControl(system, "action"))
          await check(".ui-button.ui-radius-picker", defaultControl(system, "picker"))
          for (const size of ["xs", "sm", "lg"]) {
            const dim = heights[size] + "px"
            await check(`[aria-label="Add (${size})"]`, {
              height: dim,
              width: dim,
              paddingInline: "0px",
            })
          }
        }
        if (id === "dropdown-menu" || id === "popover") {
          await check(`[data-slot=${id}-trigger]`, {
            borderRadius: pill ? corners[system].action : corners[system].picker,
          })
        }
        if (id === "combobox") {
          const entry = { height: heights.default + "px", borderRadius: corners[system].field }
          await check('[aria-label="Live component stage"] .ui-field-group', entry)
          const trigger = '[data-slot=combobox-trigger][aria-label="Framework"]'
          await check(trigger, defaultControl(system))
          await check(trigger + " svg", {
            width: { linear: "10px", chatgpt: "18px", notion: "16px", cult: "16px", luma: "16px" }[
              system
            ],
          })
          if (system === "linear")
            await expectStyle(trigger, { borderRadius: corners[system].picker }, page, "::after")
          await page.locator(trigger).click()
          const search = page.getByRole("combobox", { name: "Search frameworks", exact: true })
          await search.fill("ast")
          await check("[data-slot=combobox-content] .ui-field-group:focus-within", entry)
          await search.press("ArrowDown")
          await search.press("Enter")
          await search.waitFor({ state: "hidden" })
          assert.equal(await page.locator(trigger).innerText(), "Astro")
        }
        if (id === "input") await checkFields(system, check)
        if (id === "toggle") {
          await check('[aria-label="Default toggle"]', {
            ...defaultControl(system, pill ? "action" : "picker"),
            ...((notion || pill) && { borderWidth: "0px" }),
          })
          await check(
            '[aria-label="Outline toggle"]',
            defaultControl(system, pill ? "action" : "picker"),
          )
        }
        if (id === "tabs") {
          await check("[data-slot=tabs-list][data-variant=default] .ui-tab", {
            ...defaultControl(system),
            ...((notion || pill) && { borderRadius: "9999px", borderWidth: "0px" }),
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
        const large = chat || system === "luma"
        const section = large ? "20px" : "16px"
        const group = large ? "16px" : "12px"
        const inline = large ? "10px" : "8px"
        if (id === "card") {
          for (const [size, inset] of [
            ["default", section],
            ["sm", group],
          ]) {
            const card = `[data-slot=card][data-size=${size}]`
            await check(card, { gap: inset, paddingTop: inset, paddingBottom: "0px" })
            await check(card + " [data-slot=card-header]", {
              paddingInline: inset,
              rowGap: large ? "6px" : "4px",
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
          await stage.locator("button").first().click()
          await check(".ui-dialog:visible", {
            width: chat ? "450px" : "384px",
            padding: section,
            gap: section,
            borderRadius: chat || pill ? "16px" : "12px",
          })
          await page.keyboard.press("Escape")
          await page.locator(".ui-dialog").first().waitFor({ state: "hidden" })
        }
        if (id === "tooltip") {
          await stage.locator("button").first().hover()
          await check(".ui-tooltip:visible", {
            lineHeight: chat ? "18px" : "16px",
            fontSize: chat ? "14px" : "12px",
            borderRadius: chat ? "16px" : corners[system].picker,
          })
          await page.mouse.move(0, 0)
        }
        if (id === "badge") {
          await check(
            "[data-slot=badge]",
            {
              linear: { height: "24px", gap: "6px", paddingInline: "8px" },
              chatgpt: { height: "22px", gap: "4px", borderRadius: "2px", paddingInline: "6px" },
              notion: { height: "20px", gap: "4px", borderRadius: "4px", paddingInline: "6px" },
              cult: { height: "24px", gap: "6px", borderRadius: "9999px", paddingInline: "8px" },
              luma: { height: "24px", gap: "6px", borderRadius: "9999px", paddingInline: "8px" },
            }[system],
          )
        }
        if (id === "avatar") {
          const avatars = {
            notion: [
              [20, 10],
              [24, 11],
              [32, 14],
            ],
            chatgpt: [
              [20, 10],
              [24, 11],
              [32, 14],
            ],
            linear: [
              [18, 9],
              [24, 11],
              [32, 13],
            ],
            cult: [
              [18, 9],
              [24, 11],
              [32, 14],
            ],
            luma: [
              [18, 9],
              [24, 11],
              [32, 14],
            ],
          }[system]
          for (const [i, size] of ["sm", "default", "lg"].entries()) {
            const [diameter, font] = avatars[i]
            await check(`[data-slot=avatar][data-size="${size}"] [data-slot=avatar-fallback]`, {
              height: diameter + "px",
              width: diameter + "px",
              fontSize: font + "px",
            })
          }
        }
        if (id === "checkbox") {
          await check("[role=checkbox]", {
            height: system === "linear" ? "14px" : "16px",
            borderRadius: chat ? "2px" : "3px",
          })
        }
        if (id === "questionnaire") {
          const choice = "[data-slot=questionnaire-choice]"
          const firstChoice = page.locator(choice).first()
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
            height: system === "linear" ? "14px" : "16px",
          })
          await check(choice + " [data-slot=questionnaire-choice-indicator-dot]", {
            height: system === "linear" ? "8px" : "6px",
          })
        }
        if (id === "radio-group") {
          await check("[role=radiogroup]", { gap: chat ? "10px" : "8px" })
          await check("[role=radio]", { height: system === "linear" ? "14px" : "16px" })
          await check("[data-slot=radio-group-indicator] > span", {
            height: system === "linear" ? "8px" : "6px",
          })
        }
        if (
          ["command", "context-menu", "dropdown-menu", "menubar", "select", "combobox"].includes(id)
        )
          await checkMenu(page, id, system, check)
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
    `Checked ${routes.length} previews in ${Object.keys(sizes).length} profiles at desktop and mobile widths`,
  )
}

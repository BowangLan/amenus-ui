import { expectStyle } from "./styles.mjs"

export async function checkButtonStates(page) {
  const action = '[aria-label="Live component stage"] .ui-button.ui-solid'
  const check = (selector, expected) => expectStyle(selector, expected, page)
  await page.mouse.move(0, 0)
  const colors = { backgroundColor: "--ui-action", color: "--ui-action-fg" }
  await check(action, colors)
  await page.locator(action).first().hover()
  await check(action, { backgroundColor: "--ui-action-hover" })
  await page.mouse.down()
  await check(action, { backgroundColor: "--ui-action-active" })
  await page.mouse.move(0, 0)
  await page.mouse.up()
  await check(action, colors)
}

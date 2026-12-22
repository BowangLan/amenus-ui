import assert from "node:assert/strict"
import { mkdirSync } from "node:fs"
import { join } from "node:path"
import { docsPage as createPage, launch, origin } from "./docs-page.mjs"
import { verificationBuild } from "./verification-build.mjs"

const captureDir = process.env.COMPOSITION_SHOTS_DIR
if (captureDir) mkdirSync(captureDir, { recursive: true })

async function shot(page, name) {
  if (!captureDir) return
  await page.screenshot({ path: join(captureDir, `${name}.png`), fullPage: true })
}

async function assertNoPageOverflow(page, label) {
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  )
  assert.ok(overflow <= 1, `${label}: horizontal page overflow of ${overflow}px`)
}

export async function checkCompositions(page) {
  // 1. CustomerDirectory (table, visible-controls, column-header, selection-toolbar, visible-menu, sheet, page-controls)
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto(`${origin}/compositions/customers?scheme=light`)
  await page.getByRole("heading", { name: "Constrained JSX Collection Compositions" }).waitFor()
  await page.getByText("Mara Okafor").waitFor()
  await assertNoPageOverflow(page, "customers-desktop-light")
  await shot(page, "01-customers-desktop-light")

  // Sort by Seats column header
  const seatsSortBtn = page.getByRole("button", { name: "Seats" })
  await seatsSortBtn.click()
  const seatsHeader = page.locator("th", { hasText: "Seats" })
  assert.equal(await seatsHeader.getAttribute("aria-sort"), "ascending")

  // Row action: Copy email via visible More menu
  await page
    .getByRole("button", { name: /Actions for / })
    .first()
    .click()
  await page.getByRole("menuitem", { name: "Copy email" }).click()
  assert.match(await page.getByTestId("action-log").textContent(), /Copied email/)

  // Multi-selection disables single-row actions & shows selection toolbar
  await page
    .getByRole("checkbox", { name: /Select / })
    .nth(1)
    .click()
  await page
    .getByRole("checkbox", { name: /Select / })
    .nth(2)
    .click()
  await page.getByText(/2 of \d+ selected/).waitFor()
  assert.equal(
    await page
      .getByRole("button", { name: /Actions for / })
      .first()
      .isDisabled(),
    true,
  )
  await shot(page, "02-customers-selection-toolbar")
  await page.getByRole("button", { name: "Clear" }).click()

  // Open detail sheet
  await page
    .getByRole("button", { name: /Open details for / })
    .first()
    .click()
  await page.getByRole("dialog").waitFor()
  await shot(page, "03-customers-detail-sheet")
  await page.keyboard.press("Escape")

  // Pagination to Page 2
  await page.getByRole("button", { name: "2", exact: true }).click()
  await page.getByText(/Showing 6–10 of 12/).waitFor()

  // Mobile 375px dark check
  await page.setViewportSize({ width: 375, height: 812 })
  await page.goto(`${origin}/compositions/customers?scheme=dark`)
  await page.getByText("Mara Okafor").waitFor()
  await assertNoPageOverflow(page, "customers-mobile-dark")
  await shot(page, "04-customers-mobile-dark")

  // 2. IssueTriage (grouped list, filter-menu + views, separate-control, contextual-commands, button-and-context, detail-view, show-all)
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto(`${origin}/compositions/issues?scheme=dark`)
  await page.getByText("AMN-101").waitFor()
  await assertNoPageOverflow(page, "issues-desktop-dark")
  await shot(page, "05-issues-desktop-dark")

  // Filter menu + active badge
  await page.getByRole("button", { name: "Filter", exact: true }).click()
  await page.getByRole("menuitemradio", { name: "Urgent" }).click()
  await page.keyboard.press("Escape")
  await page.getByText("AMN-101", { exact: true }).waitFor()
  await page.getByRole("button", { name: "Clear" }).click()

  // Button-and-context: Duplicate via More button
  await page.getByRole("button", { name: /Actions for Verify focus return/ }).click()
  await page.getByRole("menuitem", { name: "Duplicate issue" }).click()
  await page.getByText("AMN-101-COPY").waitFor()

  // Contextual commands + Escape clear
  await page
    .getByRole("checkbox", { name: /Select Verify focus return/ })
    .first()
    .click()
  await page.getByText(/1 of \d+ selected/).waitFor()
  await page.keyboard.press("Escape")
  assert.equal(await page.getByText(/1 of \d+ selected/).count(), 0)

  // Detail view + Escape focus return
  await page
    .getByRole("button", { name: /Open details for Verify focus return/ })
    .first()
    .click()
  await page.getByRole("button", { name: "Back to collection" }).waitFor()
  await shot(page, "06-issues-detail-view")
  await page.keyboard.press("Escape")
  await page.getByText("AMN-101", { exact: true }).waitFor()

  // 3. AssetCatalog (cards, structured-query, separate-control, selection-summary, direct-action, adjacent-inspector, load-more)
  await page.goto(`${origin}/compositions/assets?scheme=light`)
  await page.getByText("Quarterly Billing Summary").waitFor()
  await assertNoPageOverflow(page, "assets-desktop-light")

  // Open adjacent inspector side-by-side
  await page.getByRole("button", { name: /Open details for Quarterly Billing Summary/ }).click()
  await page.getByRole("complementary", { name: "Item inspector" }).waitFor()
  await shot(page, "07-assets-cards-inspector-light")

  // Structured query chip + Load more
  await page.getByRole("button", { name: "Load more" }).click()
  await page.getByText("Showing 9 of 9").waitFor()
  await page.getByRole("button", { name: "category:email", exact: true }).click()
  await page.getByText("Showing 3 of 3").waitFor()

  // Direct action one-click Use
  await page.getByRole("button", { name: "Use", exact: true }).first().click()
  assert.match(await page.getByTestId("action-log").textContent(), /Used template/)

  // 4. TransferMonitor (compact sticky table, search-only, column-header, selection none, context-only, expanded-row, show-all)
  await page.goto(`${origin}/compositions/transfers?scheme=dark`)
  await page.getByText("ubuntu-26.04-desktop-amd64.iso").waitFor()
  // Confirm NO visible More button in context-only mode
  assert.equal(await page.getByRole("button", { name: /Actions for / }).count(), 0)
  // Expand row inline
  await page.getByRole("button", { name: /Expand details for ubuntu-26.04/ }).click()
  await page.getByText("/downloads/tr-1").waitFor()
  await shot(page, "08-transfers-expanded-row-dark")
  // Context menu via right-click
  await page.getByText("ubuntu-26.04-desktop-amd64.iso").click({ button: "right" })
  await page.getByRole("menuitem", { name: "Pause" }).click()
  assert.match(await page.getByTestId("action-log").textContent(), /Paused ubuntu/)

  // 5. SupportInbox (flat list, filter-menu, separate-control, selection-toolbar, reveal-on-hover, adjacent-inspector, page-controls)
  await page.goto(`${origin}/compositions/support?scheme=light`)
  await page.getByText("SUP-401").waitFor()
  await assertNoPageOverflow(page, "support-desktop-light")
  await page.getByRole("button", { name: /Open details for SSO SAML/ }).click()
  await page.getByRole("complementary", { name: "Item inspector" }).waitFor()
  await shot(page, "09-support-list-inspector-light")

  await page.setViewportSize({ width: 375, height: 812 })
  await assertNoPageOverflow(page, "support-mobile-light")
  await shot(page, "10-support-mobile-light")
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const { dist } = await verificationBuild()
  const errors = []
  const browser = await launch(1)
  try {
    const page = await createPage(browser, 1, errors, dist)
    await checkCompositions(page)
    assert.deepEqual(errors, [], `Console/page errors: ${errors.join("\n")}`)
    console.log("All 5 constrained collection compositions verified interactively in Chromium.")
  } finally {
    await browser.close()
  }
}

import assert from "node:assert/strict"
import { createRequire } from "node:module"
import { test } from "node:test"
import { fileURLToPath } from "node:url"

// Render the actual components and core stylesheet without running a server.
const studio = new URL("../../../../../apps/studio/", import.meta.url)
const require = createRequire(new URL("package.json", studio))
const { chromium } = require("playwright-core")
const { build } = await import(require.resolve("vite"))
const { default: tailwind } = await import(require.resolve("@tailwindcss/vite"))
const entry = fileURLToPath(new URL("portal-fixture.tsx", studio))

const fixture = `
import React from "react"
import { createRoot } from "react-dom/client"
import { renderToString } from "react-dom/server"
import "@amenus/ui/core.css"
import { DesignSystem, withTokens, useDesignSystemPortalContainer } from "@amenus/ui/system"
import neutral from "@amenus/ui/system/profiles/neutral.json"
import linear from "@amenus/ui/system/profiles/linear.json"
import { Dialog, DialogTrigger, DialogContent, DialogTitle } from "@amenus/ui/components/dialog"
import { Combobox, ComboboxInput, ComboboxContent, ComboboxItem, ComboboxList } from "@amenus/ui/components/combobox"
import { Sheet, SheetTrigger, SheetContent, SheetTitle } from "@amenus/ui/components/sheet"
import { Tooltip, TooltipTrigger, TooltipProvider, TooltipContent } from "@amenus/ui/components/tooltip"
import { Select, SelectTrigger, SelectContent, SelectItem } from "@amenus/ui/components/select"
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuSub,
  DropdownMenuSubTrigger, DropdownMenuSubContent, DropdownMenuItem } from "@amenus/ui/components/dropdown-menu"
const profile = withTokens(neutral, {
  interaction: { focusOffset: { light: "3px", dark: "6px" } },
  components: { overlay: { dialogWidth: "340px" } },
})
function Probe() {
  const host = useDesignSystemPortalContainer()
  return <span data-host={host === undefined ? "global" : host === null ? "pending" : "ready"} />
}
window.serverHTML = renderToString(
  <DesignSystem scopeId="</style><script>alert(1)</script>" profile={profile}><Probe /></DesignSystem>
)
const root = createRoot(document.getElementById("app"))
window.renderProfile = (active) => root.render(<>
  <Probe />
  <section className="light" style={{ transform: "translateZ(0)", overflow: "hidden", width: 100 }}>
    <DesignSystem profile={active} scopeId="one">
      <Probe />
      <Dialog>
        <DialogTrigger>Open</DialogTrigger>
        <DialogContent>
          <DialogTitle>Options</DialogTitle>
          <Select>
            <SelectTrigger>Pick</SelectTrigger>
            <SelectContent alignItemWithTrigger={false}>
              <SelectItem value="alpha">Alpha</SelectItem>
            </SelectContent>
          </Select>
          <Combobox items={["Beta"]}>
            <ComboboxInput placeholder="Filter" />
            <ComboboxContent>
              <ComboboxList>
                {(value) => <ComboboxItem key={value} value={value}>{value}</ComboboxItem>}
              </ComboboxList>
            </ComboboxContent>
          </Combobox>
        </DialogContent>
      </Dialog>
    </DesignSystem>
  </section>
  <DesignSystem profile={linear} scopeId="two" className="dark">
    <DropdownMenu>
      <DropdownMenuTrigger>Actions</DropdownMenuTrigger>
      <DropdownMenuContent>
        <DropdownMenuSub>
          <DropdownMenuSubTrigger>Share</DropdownMenuSubTrigger>
          <DropdownMenuSubContent><DropdownMenuItem>Link</DropdownMenuItem></DropdownMenuSubContent>
        </DropdownMenuSub>
      </DropdownMenuContent>
    </DropdownMenu>
    <Sheet>
      <SheetTrigger>Info</SheetTrigger>
      <SheetContent>
        <SheetTitle>Information</SheetTitle>
        <TooltipProvider>
          <Tooltip>
            <TooltipTrigger render={<button />}>Help</TooltipTrigger>
            <TooltipContent>Details</TooltipContent>
          </Tooltip>
        </TooltipProvider>
      </SheetContent>
    </Sheet>
  </DesignSystem>
</>)
window.restore = () => window.renderProfile(profile)
window.change = () => window.renderProfile(linear)
window.restore()
window.roots = (second) => root.render(<>
  <DesignSystem profile={profile} root><Probe /></DesignSystem>
  {second && <DesignSystem profile={linear} root><Probe /></DesignSystem>}
</>)
window.unmount = () => root.unmount()
`

test("scoped body portals keep nested overlays, focus and sibling schemes isolated", async (t) => {
  const [{ output }] = await build({
    root: fileURLToPath(studio),
    configFile: false,
    define: { "process.env.NODE_ENV": JSON.stringify("production") },
    logLevel: "error",
    plugins: [
      tailwind(),
      {
        name: "portal-fixture",
        resolveId: (id) => (id === entry ? entry : null),
        load: (id) => (id === entry ? fixture : null),
      },
    ],
    build: { write: false, lib: { entry, name: "fixture", formats: ["iife"] } },
  })
  const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH })
  t.after(() => browser.close())
  const page = await browser.newPage({ reducedMotion: "reduce" })
  page.setDefaultTimeout(12000)
  const errors = []
  page.on("pageerror", (error) => {
    t.diagnostic(error.message)
    errors.push(error.message)
  })
  await page.setContent('<html class="dark"><body><main id="app"></main></body></html>')
  await page.addStyleTag({ content: output.find((file) => file.fileName.endsWith(".css")).source })
  await page.addScriptTag({ content: output.find((file) => file.type === "chunk").code })
  const one = page.locator('body > [data-design-system-portal][data-design-system="one"]')
  const two = page.locator('body > [data-design-system-portal][data-design-system="two"]')
  const trigger = page.getByRole("button", { name: "Open" })
  await trigger.click()
  assert.deepEqual(errors, [])
  assert.equal(await page.locator('[data-host="global"]').count(), 1)
  assert.equal(await page.locator('[data-host="ready"]').count(), 1)
  const dialog = one.getByRole("dialog")
  await dialog.waitFor()
  assert.equal((await dialog.boundingBox()).width, 340)
  assert.equal(await dialog.evaluate((el) => getComputedStyle(el).colorScheme), "light")
  assert.equal(
    await dialog.evaluate((el) =>
      getComputedStyle(el).getPropertyValue("--ui-focus-offset").trim(),
    ),
    "3px",
  )
  assert.equal(await page.getByRole("button", { name: "Actions" }).count(), 0)
  await dialog.locator('[data-slot="select-trigger"]').click()
  const item = one.getByRole("option", { name: "Alpha" })
  await item.click()
  await dialog.getByPlaceholder("Filter").fill("Be")
  await one.getByRole("option", { name: "Beta" }).click()
  await one.getByRole("option", { name: "Beta" }).waitFor({ state: "detached" })
  await dialog.getByRole("button", { name: "Close" }).click()
  await dialog.waitFor({ state: "detached" })
  await page.waitForFunction(() => document.activeElement?.textContent === "Open")
  await page.locator("section").evaluate((el) => {
    el.className = "dark"
    el.dir = "rtl"
  })
  await one.evaluate((el) => {
    if (
      el.dir !== "rtl" ||
      getComputedStyle(el).getPropertyValue("--ui-focus-offset").trim() !== "6px"
    )
      throw Error("direction or scheme failed to follow provider")
  })
  await page.getByRole("button", { name: "Actions" }).click()
  const share = two.getByRole("menuitem", { name: "Share" })
  await share.focus()
  await page.keyboard.press("ArrowRight")
  const link = two.getByRole("menuitem", { name: "Link" })
  await link.waitFor()
  assert.equal(await link.evaluate((el) => getComputedStyle(el).colorScheme), "dark")
  await page.keyboard.press("Escape")
  await link.waitFor({ state: "detached" })
  assert.ok(await share.isVisible())
  await page.keyboard.press("Escape")
  await share.waitFor({ state: "detached" })
  await page.getByRole("button", { name: "Info" }).click()
  await two.locator('[data-slot="tooltip-trigger"]').hover()
  await two.locator('[data-slot="tooltip-content"]').waitFor()
  await two.getByRole("button", { name: "Close" }).click()
  await two.getByRole("dialog").waitFor({ state: "detached" })
  for (const [action, width] of [
    ["change", "384px"],
    ["restore", "340px"],
  ]) {
    await page.evaluate((key) => window[key](), action)
    await page.waitForFunction(
      (value) =>
        getComputedStyle(document.querySelector("[data-design-system=one]"))
          .getPropertyValue("--ui-dialog-width")
          .trim() === value,
      width,
    )
  }
  for (const [second, width] of [
    [true, "384px"],
    [false, "340px"],
  ]) {
    await page.evaluate((value) => window.roots(value), second)
    await page.waitForFunction(
      (value) =>
        getComputedStyle(document.documentElement).getPropertyValue("--ui-dialog-width").trim() ===
        value,
      width,
    )
  }
  assert.deepEqual(
    await page.evaluate(() => {
      const doc = new DOMParser().parseFromString(window.serverHTML, "text/html")
      return [
        doc.querySelectorAll("style").length,
        doc.querySelectorAll("script").length,
        doc.querySelector("[data-host]").dataset.host,
      ]
    }),
    [1, 0, "pending"],
  )
  await page.evaluate(() => window.unmount())
  assert.equal(await page.locator("#app style").count(), 0)
  assert.equal(await page.locator("[data-design-system-portal]").count(), 0)
  assert.deepEqual(errors, [])
})

import assert from "node:assert/strict"
import { createRequire } from "node:module"
import { test } from "node:test"
import { fileURLToPath } from "node:url"

// Every menu-family surface shares the same recipe hooks: group labels carry
// `ui-menu-label`, separators `ui-menu-divider` and rows `ui-menu-item`.
// Render the real components, open each popup and check its DOM.
const studio = new URL("../../../../../apps/studio/", import.meta.url)
const require = createRequire(new URL("package.json", studio))
const { chromium } = require("playwright-core")
const { build } = await import(require.resolve("vite"))
const { default: tailwind } = await import(require.resolve("@tailwindcss/vite"))
const entry = fileURLToPath(new URL("menu-family-fixture.tsx", studio))

const fixture = `
import React from "react"
import { createRoot } from "react-dom/client"
import "@amenus/ui/core.css"
import { DesignSystem } from "@amenus/ui/system"
import neutral from "@amenus/ui/system/profiles/neutral.json"
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuGroup,
  DropdownMenuLabel, DropdownMenuItem, DropdownMenuSeparator } from "@amenus/ui/components/dropdown-menu"
import { ContextMenu, ContextMenuTrigger, ContextMenuContent, ContextMenuGroup,
  ContextMenuLabel, ContextMenuItem, ContextMenuSeparator } from "@amenus/ui/components/context-menu"
import { Menubar, MenubarMenu, MenubarTrigger, MenubarContent, MenubarGroup,
  MenubarLabel, MenubarItem, MenubarSeparator } from "@amenus/ui/components/menubar"
import { Select, SelectTrigger, SelectValue, SelectContent, SelectGroup, SelectLabel,
  SelectItem, SelectSeparator } from "@amenus/ui/components/select"
import { Combobox, ComboboxInput, ComboboxContent, ComboboxList, ComboboxGroup,
  ComboboxLabel, ComboboxItem, ComboboxSeparator } from "@amenus/ui/components/combobox"
import { Command, CommandInput, CommandList, CommandGroup, CommandItem,
  CommandSeparator } from "@amenus/ui/components/command"

const fixtures = {
  dropdown: () => (
    <DropdownMenu>
      <DropdownMenuTrigger>Open</DropdownMenuTrigger>
      <DropdownMenuContent>
        <DropdownMenuGroup>
          <DropdownMenuLabel>Fruits</DropdownMenuLabel>
          <DropdownMenuItem>Apple</DropdownMenuItem>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuItem>Banana</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  ),
  context: () => (
    <ContextMenu>
      <ContextMenuTrigger style={{ display: "block", width: 120, height: 60 }}>Area</ContextMenuTrigger>
      <ContextMenuContent>
        <ContextMenuGroup>
          <ContextMenuLabel>Fruits</ContextMenuLabel>
          <ContextMenuItem>Apple</ContextMenuItem>
        </ContextMenuGroup>
        <ContextMenuSeparator />
        <ContextMenuItem>Banana</ContextMenuItem>
      </ContextMenuContent>
    </ContextMenu>
  ),
  menubar: () => (
    <Menubar>
      <MenubarMenu>
        <MenubarTrigger>Open</MenubarTrigger>
        <MenubarContent>
          <MenubarGroup>
            <MenubarLabel>Fruits</MenubarLabel>
            <MenubarItem>Apple</MenubarItem>
          </MenubarGroup>
          <MenubarSeparator />
          <MenubarItem>Banana</MenubarItem>
        </MenubarContent>
      </MenubarMenu>
    </Menubar>
  ),
  select: () => (
    <Select>
      <SelectTrigger><SelectValue placeholder="Pick" /></SelectTrigger>
      <SelectContent alignItemWithTrigger={false}>
        <SelectGroup>
          <SelectLabel>Fruits</SelectLabel>
          <SelectItem value="apple">Apple</SelectItem>
        </SelectGroup>
        <SelectSeparator />
        <SelectItem value="banana">Banana</SelectItem>
      </SelectContent>
    </Select>
  ),
  combobox: () => (
    <Combobox>
      <ComboboxInput placeholder="Filter" />
      <ComboboxContent>
        <ComboboxList>
          <ComboboxGroup>
            <ComboboxLabel>Fruits</ComboboxLabel>
            <ComboboxItem value="apple">Apple</ComboboxItem>
          </ComboboxGroup>
          <ComboboxSeparator />
          <ComboboxItem value="banana">Banana</ComboboxItem>
        </ComboboxList>
      </ComboboxContent>
    </Combobox>
  ),
  command: () => (
    <Command>
      <CommandInput placeholder="Search" />
      <CommandList>
        <CommandGroup heading="Fruits">
          <CommandItem>Apple</CommandItem>
        </CommandGroup>
        <CommandSeparator />
        <CommandGroup>
          <CommandItem>Banana</CommandItem>
        </CommandGroup>
      </CommandList>
    </Command>
  ),
}

const root = createRoot(document.getElementById("app"))
window.show = (kind) =>
  root.render(<DesignSystem profile={neutral} scopeId="menus" key={kind}>{fixtures[kind]()}</DesignSystem>)
`

// Command's heading is rendered by cmdk itself, so it is located by
// [cmdk-group-heading] inside the group instead of by a class.
const families = {
  dropdown: {
    open: (page) => page.getByRole("button", { name: "Open" }).click(),
    popup: '[data-slot="dropdown-menu-content"]',
    label: '[data-slot="dropdown-menu-label"]',
    separator: '[data-slot="dropdown-menu-separator"]',
    item: '[data-slot="dropdown-menu-item"]',
  },
  context: {
    open: (page) => page.getByText("Area").click({ button: "right" }),
    popup: '[data-slot="context-menu-content"]',
    label: '[data-slot="context-menu-label"]',
    separator: '[data-slot="context-menu-separator"]',
    item: '[data-slot="context-menu-item"]',
  },
  menubar: {
    open: (page) => page.getByRole("menuitem", { name: "Open" }).click(),
    popup: '[data-slot="menubar-content"]',
    label: '[data-slot="menubar-label"]',
    separator: '[data-slot="menubar-separator"]',
    item: '[data-slot="menubar-item"]',
  },
  select: {
    open: (page) => page.locator('[data-slot="select-trigger"]').click(),
    popup: '[data-slot="select-content"]',
    label: '[data-slot="select-label"]',
    separator: '[data-slot="select-separator"]',
    item: '[data-slot="select-item"]',
  },
  combobox: {
    open: async (page) => {
      await page.getByPlaceholder("Filter").focus()
      await page.keyboard.press("ArrowDown")
    },
    popup: '[data-slot="combobox-content"]',
    label: '[data-slot="combobox-label"]',
    separator: '[data-slot="combobox-separator"]',
    item: '[data-slot="combobox-item"]',
  },
  command: {
    open: async () => {},
    popup: '[data-slot="command"]',
    label: '[data-slot="command-group"] [cmdk-group-heading]',
    labelClass: false,
    separator: '[data-slot="command-separator"]',
    item: '[data-slot="command-item"]',
  },
}

test("menu-family components share the label, divider and item recipe hooks", async (t) => {
  const [{ output }] = await build({
    root: fileURLToPath(studio),
    configFile: false,
    define: { "process.env.NODE_ENV": JSON.stringify("production") },
    logLevel: "error",
    plugins: [
      tailwind(),
      {
        name: "menu-family-fixture",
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
  await page.setContent('<html class="light"><body><main id="app"></main></body></html>')
  await page.addStyleTag({ content: output.find((file) => file.fileName.endsWith(".css")).source })
  await page.addScriptTag({ content: output.find((file) => file.type === "chunk").code })

  for (const [kind, family] of Object.entries(families)) {
    await page.evaluate((value) => window.show(value), kind)
    await family.open(page)
    const popup = page.locator(family.popup)
    await popup.waitFor()
    const parts = await popup.evaluate((el, selectors) => {
      const read = (selector) =>
        [...el.querySelectorAll(selector)].map((node) => [...node.classList])
      return {
        labels: read(selectors.label),
        separators: read(selectors.separator),
        items: read(selectors.item),
      }
    }, { label: family.label, separator: family.separator, item: family.item })
    assert.equal(parts.labels.length, 1, kind + " renders one group label")
    assert.equal(parts.separators.length, 1, kind + " renders one separator")
    assert.equal(parts.items.length, 2, kind + " renders two items")
    if (family.labelClass !== false) {
      for (const classes of parts.labels) assert.ok(classes.includes("ui-menu-label"), kind + " label")
    }
    for (const classes of parts.separators)
      assert.ok(classes.includes("ui-menu-divider"), kind + " separator")
    for (const classes of parts.items) assert.ok(classes.includes("ui-menu-item"), kind + " item")
    await page.keyboard.press("Escape")
  }
  assert.deepEqual(errors, [])
})

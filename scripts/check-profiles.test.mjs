import assert from "node:assert/strict"
import { spawnSync } from "node:child_process"
import {
  copyFileSync,
  cpSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from "node:fs"
import { tmpdir } from "node:os"
import { join } from "node:path"
import { test } from "node:test"
import { createRequire } from "node:module"
import { compileProfile } from "./profile-compiler.mts"
import { translateProfile } from "../packages/ui/src/system/translate.ts"

// Exercise the real CLI and discovery code without changing the checkout,
// loading installed profiles, or needing a docs build.
function fixture(t) {
  const dir = mkdtempSync(join(tmpdir(), "profile-check-"))
  t.after(() => rmSync(dir, { recursive: true, force: true }))
  const styles = join(dir, "packages/ui/src/styles")
  mkdirSync(styles, { recursive: true })
  mkdirSync(join(dir, "scripts"))
  mkdirSync(join(dir, "apps/studio"), { recursive: true })
  symlinkSync(
    new URL("../apps/studio/node_modules", import.meta.url),
    join(dir, "apps/studio/node_modules"),
    "junction",
  )
  for (const file of [
    "check-profiles.mjs",
    "profile-contract.mjs",
    "profiles.mts",
    "json-profiles.mts",
    "profile-compiler.mts",
  ]) {
    copyFileSync(new URL(file, import.meta.url), join(dir, "scripts", file))
  }
  cpSync(new URL("profile-recipes", import.meta.url), join(dir, "scripts/profile-recipes"), {
    recursive: true,
  })
  const runtime = join(dir, "packages/ui/src/system")
  mkdirSync(runtime, { recursive: true })
  copyFileSync(
    new URL("../packages/ui/package.json", import.meta.url),
    join(dir, "packages/ui/package.json"),
  )
  for (const name of ["detail-appearance", "policies", "resolve", "schema", "translate", "types"])
    copyFileSync(
      new URL(`../packages/ui/src/system/${name}.ts`, import.meta.url),
      join(runtime, name + ".ts"),
    )
  for (const file of ["neutral.json", "recipes.css"]) {
    copyFileSync(new URL(`../packages/ui/src/styles/${file}`, import.meta.url), join(styles, file))
  }

  function add(id, tokens) {
    const folder = join(styles, "profiles", id)
    mkdirSync(folder, { recursive: true })
    writeFileSync(join(folder, "profile.json"), JSON.stringify({ id, name: "Test", tokens }))
    writeFileSync(join(folder, "spec.md"), "Test design")
  }
  function run(status, ...args) {
    const result = spawnSync(process.execPath, ["scripts/check-profiles.mjs", ...args], {
      cwd: dir,
      encoding: "utf8",
    })
    assert.equal(result.status, status, result.stderr || result.stdout)
    return result.stdout + result.stderr
  }
  return { add, run }
}

test("neutral works without a profiles directory", (t) => {
  const { run } = fixture(t)
  assert.match(run(0), /for neutral/)
  assert.match(run(1, "--profile", "absent"), /Unknown profile/)
})

test("a selected profile can use neutral defaults, aliases and mixed units in isolation", (t) => {
  const { add, run } = fixture(t)
  add("sample", {
    standard: {
      "--step": "1rem",
      "--ui-control-sm": "calc(var(--step) + 8px)",
      "--ui-control": "var(--ui-control-sm)",
      "--ui-control-gap": "var(--optional, 0px)",
      "--ui-ease-feedback": "cubic-bezier(0.25, 0.5, 0.5, 1)",
      "--ui-field": "var(--field-tint)",
      "--field-tint": "var(--input)",
    },
    dark: { "--input": "#ffffff24" },
    retinaDark: { "--input": "#ffffff20" },
  })
  add("other", { standard: { body: "0px" } })
  assert.match(run(0, "--profile", "sample"), /neutral, sample/)
  assert.match(run(1), /Invalid token name/)
})

test("reject invalid token keys and misspelled roles before rendering", (t) => {
  const { add, run } = fixture(t)
  for (const [name, expected] of [
    ["--a, body", /Invalid token name/],
    ["--ui-contorl", /Unknown role/],
  ]) {
    add("sample", { standard: { [name]: "1px" } })
    assert.match(run(1), expected)
  }
})

test("resolve both schemes and densities, including private dependencies and contrast", (t) => {
  const { add, run } = fixture(t)
  add("sample", {
    standard: {
      "--ui-control-xs": "2rem",
      "--ui-space-group": "1px",
      "--ui-picker-gap": "calc(1px - 2px)",
      "--ui-action": "42px",
      "--ui-focus-width": "0",
      "--ui-overlay-duration": "-1s",
      "--ui-ease-overlay": "ease, linear",
      "--ui-icon-stroke": "0",
      "--warning-pressed": "var(--warning-foreground)",
      "--ui-field": "var(--missing)",
      "--private": "var(--typo)",
    },
    dark: {
      "--foreground": "rgb(255 255 255 / 5%)",
      "--ui-switch-thumb": "transparent",
      "--ui-avatar": "var(--loop)",
      "--loop": "var(--ui-avatar)",
    },
    retina: { "--ui-icon": "red" },
  })
  const output = run(1)
  for (const name of [
    "control-xs",
    "space-group",
    "picker-gap",
    "action",
    "focus-width",
    "overlay-duration",
    "icon-stroke",
    "ease-overlay",
    "field",
  ]) {
    assert.match(output, new RegExp(`sample light 1x.*--ui-${name}\\b`))
  }
  assert.match(output, /warning solid pressed contrast/)
  assert.match(output, /--private missing or unresolved/)
  assert.match(output, /sample dark 1x.*--foreground on --background contrast/)
  assert.match(output, /sample dark 1x.*--ui-switch-thumb is fully transparent/)
  assert.match(output, /sample dark 1x.*--ui-avatar missing or unresolved/)
  assert.match(output, /sample light 2x.*--ui-icon expected/)
  assert.doesNotMatch(output, /sample light .*--ui-avatar|sample .*1x.*--ui-icon expected/)
})

test("nested providers isolate recipes and auto schemes in either stylesheet order", async (t) => {
  const { chromium } = createRequire(new URL("../apps/studio/package.json", import.meta.url))(
    "playwright-core",
  )
  const browser = await chromium.launch(
    process.env.CHROME_PATH
      ? { executablePath: process.env.CHROME_PATH }
      : existsSync(chromium.executablePath())
        ? {}
        : { channel: "chrome" },
  )
  t.after(() => browser.close())
  const page = await browser.newPage({ colorScheme: "dark" })
  const runtime = JSON.parse(
    readFileSync(
      new URL("../packages/ui/src/system/profiles/neutral.json", import.meta.url),
      "utf8",
    ),
  )
  const fontSizes = { neutral: "11px", alpha: "9px", beta: "10px" }
  const sheets = Object.entries(fontSizes).map(([id, fontSize]) =>
    compileProfile({
      id,
      name: id,
      tokens: { standard: { "--marker": "day" }, dark: { "--marker": "night" } },
      components: { button: { labeled: { sizes: { xs: { fontSize } } } } },
    }),
  )
  sheets.push(translateProfile(runtime, { scope: "runtime" }))
  const button = '<button class="ui-button ui-control-xs">Test</button>'
  const provider = (id, child = button) => `<div data-design-system="${id}">${child}</div>`
  const pairs = [
    ["alpha", "beta"],
    ["beta", "alpha"],
    ["alpha", "neutral"],
    ["runtime", "alpha"],
    ["alpha", "runtime"],
  ]
  for (const css of [sheets, [...sheets].reverse()]) {
    await page.setContent(
      `<style>${css.join("\n")}</style>${provider("runtime")}` +
        pairs.map(([outer, inner]) => provider(outer, provider(inner))).join("") +
        `<div class="system">${provider("alpha")}<div class="light">${provider("alpha")}</div></div>`,
    )
    const read = () =>
      page.locator("button").evaluateAll((elements) =>
        elements.map((element) => {
          const style = getComputedStyle(element)
          return [
            style.getPropertyValue("--ui-control-text").trim(),
            style.getPropertyValue("--marker").trim(),
          ]
        }),
      )
    const [[runtimeSize], ...rows] = await read()
    assert.ok(runtimeSize)
    assert.deepEqual(
      rows.slice(0, pairs.length).map(([size]) => size),
      pairs.map(([, inner]) => (inner === "runtime" ? runtimeSize : fontSizes[inner])),
    )
    assert.deepEqual(
      rows.slice(-2).map(([, marker]) => marker),
      ["night", "day"],
    )
    await page.emulateMedia({ colorScheme: "light" })
    assert.deepEqual(
      (await read()).slice(-2).map(([, marker]) => marker),
      ["day", "day"],
    )
    await page.emulateMedia({ colorScheme: "dark" })
  }
})

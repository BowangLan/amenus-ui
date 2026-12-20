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
import { cloneProfile, translateProfile } from "../packages/ui/src/system/translate.ts"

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
  ]) {
    copyFileSync(new URL(file, import.meta.url), join(dir, "scripts", file))
  }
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
  cpSync(new URL("../packages/ui/src/system/recipes", import.meta.url), join(runtime, "recipes"), {
    recursive: true,
  })
  mkdirSync(join(runtime, "profiles"))
  const neutral = JSON.parse(
    readFileSync(new URL("../packages/ui/src/system/profiles/neutral.json", import.meta.url)),
  )
  writeFileSync(join(runtime, "profiles/neutral.json"), JSON.stringify(neutral))
  function add(id, patch = {}, edit = () => {}) {
    const profile = cloneProfile(neutral, { id, name: "Test" }, patch)
    edit(profile)
    const folder = join(styles, "profiles", id)
    mkdirSync(folder, { recursive: true })
    writeFileSync(join(runtime, "profiles", id + ".json"), JSON.stringify(profile))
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

test("neutral works without named installed profiles", (t) => {
  const { run } = fixture(t)
  assert.match(run(0), /for neutral, runtime neutral/)
  assert.match(run(1, "--profile", "absent"), /Unknown profile/)
})

test("selected profile resolves complete tokens, links and mixed units in both output paths", (t) => {
  const { add, run } = fixture(t)
  add("sample", {
    control: {
      heights: {
        default: { calc: { op: "+", left: "1rem", right: "12px" } },
        lg: "32px",
      },
    },
    color: { input: { light: "#e4e4e7", dark: { "1x": "#ffffff24", "2x": "#ffffff20" } } },
  })
  assert.match(run(0, "--profile", "sample"), /neutral, sample, runtime sample/)
})

test("reject invalid tokens, missing decisions and arbitrary selectors before rendering", (t) => {
  const { add, run } = fixture(t)
  for (const [edit, expected] of [
    [
      (p) => {
        p.control.contorl = "1px"
      },
      /control.contorl/,
    ],
    [
      (p) => {
        delete p.control.heights.default
      },
      /control.heights.default/,
    ],
    [
      (p) => {
        p.color.background = "red; color: blue"
      },
      /color.background/,
    ],
    [
      (p) => {
        p.components[".ui-button"] = { width: "1px" }
      },
      /ui-button/,
    ],
  ]) {
    add("sample", {}, edit)
    assert.match(run(1), expected)
  }
})

test("browser contracts isolate schemes and densities and catch invalid rendered metrics", (t) => {
  const { add, run } = fixture(t)
  add("sample", {
    interaction: { focusWidth: "0px" },
    control: { icons: { default: { "1x": "14px", "2x": "0px" } } },
    color: { foreground: { light: "#18181b", dark: "rgb(255 255 255 / 5%)" } },
  })
  const output = run(1, "--profile", "sample")
  assert.match(output, /sample light 1x.*--ui-focus-width/)
  assert.match(output, /sample light 2x.*--ui-icon/)
  assert.doesNotMatch(output, /sample light 1x.*--ui-icon expected/)
  assert.match(output, /sample dark 1x.*foreground.*contrast/)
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
  const page = await browser.newPage({ colorScheme: "dark", reducedMotion: "reduce" })
  const runtime = JSON.parse(
    readFileSync(
      new URL("../packages/ui/src/system/profiles/neutral.json", import.meta.url),
      "utf8",
    ),
  )
  const fontSizes = { neutral: "11px", alpha: "9px", beta: "10px" }
  const sheets = Object.entries(fontSizes).map(([id, fontSize]) => {
    const options = { scope: id }
    const patch = {
      typography: { body: { size: fontSize } },
      color: { selected: { light: "#fff", dark: "#000" } },
    }
    if (id === "neutral") {
      return translateProfile(
        {
          ...runtime,
          typography: {
            ...runtime.typography,
            body: { ...runtime.typography.body, size: fontSize },
          },
        },
        options,
      )
    }
    return translateProfile(cloneProfile(runtime, { id, name: id }, patch), options)
  })
  sheets.push(translateProfile(runtime, { scope: "runtime" }))
  sheets.push(translateProfile(runtime, { unscopedRoot: true }))
  const button =
    '<button class="ui-button ui-control-xs" style="background:var(--selected)">Test</button>'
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
          return [style.getPropertyValue("--ui-body-text").trim(), style.backgroundColor]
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
      ["rgb(0, 0, 0)", "rgb(255, 255, 255)"],
    )
    await page.emulateMedia({ colorScheme: "light" })
    assert.deepEqual(
      (await read()).slice(-2).map(([, marker]) => marker),
      ["rgb(255, 255, 255)", "rgb(255, 255, 255)"],
    )
    await page.emulateMedia({ colorScheme: "dark" })
  }
})

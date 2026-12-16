import assert from "node:assert/strict"
import { spawnSync } from "node:child_process"
import { copyFileSync, mkdirSync, mkdtempSync, rmSync, symlinkSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import { join } from "node:path"
import { test } from "node:test"

// Exercise the real CLI and discovery code without changing the checkout,
// loading installed profiles, or needing a docs build.
function fixture(t) {
  const dir = mkdtempSync(join(tmpdir(), "profile-check-"))
  t.after(() => rmSync(dir, { recursive: true, force: true }))
  const styles = join(dir, "packages/ui/src/styles")
  mkdirSync(styles, { recursive: true })
  mkdirSync(join(dir, "scripts"))
  mkdirSync(join(dir, "apps/web"), { recursive: true })
  symlinkSync(
    new URL("../apps/web/node_modules", import.meta.url),
    join(dir, "apps/web/node_modules"),
    "junction",
  )
  for (const file of ["check-profiles.mjs", "profile-contract.mjs", "profiles.mts"]) {
    copyFileSync(new URL(file, import.meta.url), join(dir, "scripts", file))
  }
  for (const file of ["base.css", "recipes.css"]) {
    copyFileSync(new URL(`../packages/ui/src/styles/${file}`, import.meta.url), join(styles, file))
  }

  function add(id, css) {
    const folder = join(styles, "profiles", id)
    mkdirSync(folder, { recursive: true })
    writeFileSync(join(folder, "profile.json"), JSON.stringify({ id, name: "Test" }))
    writeFileSync(join(folder, "spec.md"), "Test design")
    writeFileSync(join(folder, "profile.css"), css)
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
  add(
    "sample",
    `
    @layer base {
      [data-design-system="sample"] {
        --step: 1rem;
        --ui-control-sm: calc(var(--step) + 8px);
        --ui-control: var(--ui-control-sm);
        --ui-control-gap: var(--optional, 0px);
      }
    }
    @layer components { [data-design-system="sample"] .example { color: var(--foreground) } }
  `,
  )
  add("other", ":root { --ui-control: 0px }")
  assert.match(run(0, "--profile", "sample"), /neutral, sample/)
  assert.match(run(1), /Expected @layer/)
})

test("reject unscoped branches and misspelled roles before rendering", (t) => {
  const { add, run } = fixture(t)
  for (const [css, expected] of [
    ['[data-design-system="sample"], body { --ui-control: 1px }', /scope/],
    ['[data-design-system="other"] { --ui-control: 1px }', /scope/],
    ['[data-design-system="sample"] { --ui-contorl: 1px }', /Unknown role/],
  ]) {
    add("sample", `@layer base { ${css} }`)
    assert.match(run(1), expected)
  }
})

test("resolve both schemes and densities, including private dependencies and contrast", (t) => {
  const { add, run } = fixture(t)
  add(
    "sample",
    `
    @layer base {
      [data-design-system="sample"] {
        --ui-control-xs: 2rem;
        --ui-space-group: 1px;
        --ui-picker-gap: calc(1px - 2px);
        --ui-action: 42px;
        --ui-focus-width: 0;
        --ui-overlay-duration: -1s;
        --ui-field: var(--missing);
        --private: var(--typo);
        &.dark {
          --foreground: rgb(255 255 255 / 5%);
          --ui-switch-thumb: transparent;
          --ui-avatar: var(--loop);
          --loop: var(--ui-avatar);
        }
      }
      @media (min-resolution: 2dppx) {
        [data-design-system="sample"] { --ui-icon: red }
      }
    }
  `,
  )
  const output = run(1)
  for (const name of [
    "control-xs",
    "space-group",
    "picker-gap",
    "action",
    "focus-width",
    "overlay-duration",
    "field",
  ]) {
    assert.match(output, new RegExp(`sample light 1x.*--ui-${name}\\b`))
  }
  assert.match(output, /--private missing or unresolved/)
  assert.match(output, /sample dark 1x.*--foreground on --background contrast/)
  assert.match(output, /sample dark 1x.*--ui-switch-thumb is fully transparent/)
  assert.match(output, /sample dark 1x.*--ui-avatar missing or unresolved/)
  assert.match(output, /sample light 2x.*--ui-icon expected/)
  assert.doesNotMatch(output, /sample light .*--ui-avatar|sample .*1x.*--ui-icon expected/)
})

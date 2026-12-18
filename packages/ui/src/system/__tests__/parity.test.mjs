import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import { createRequire } from "node:module"
import { test } from "node:test"
import { fileURLToPath } from "node:url"
import { translateProfile, withTokens } from "../translate.ts"

const studio = new URL("../../../../../apps/studio/", import.meta.url)
const require = createRequire(new URL("package.json", studio))
const { launch } = await import(new URL("tests/docs-page.mjs", studio))
const { build } = await import(require.resolve("vite"))
const { default: tailwind } = await import(require.resolve("@tailwindcss/vite"))
const entry = fileURLToPath(new URL("parity-fixture.ts", studio))

const neutralJson = JSON.parse(
  readFileSync(new URL("../profiles/neutral.json", import.meta.url), "utf8"),
)
const linearJson = JSON.parse(
  readFileSync(new URL("../profiles/linear.json", import.meta.url), "utf8"),
)
const linearCompiledCss = readFileSync(
  new URL("../../styles/profiles/linear/profile.generated.css", import.meta.url),
  "utf8",
)

// Production minification can round an otherwise identical OKLab color.
// Only normalize the numeric serialization noise. Layout, keyword values,
// and non-OKLab paint still have to match exactly.
function assertComputedParity(actual, expected, label) {
  function channels(value) {
    if (typeof value !== "string" || !/^oklab\([\de.\s/+-]+\)$/i.test(value)) return null
    return value.match(/[+-]?(?:\d*\.\d+|\d+)(?:e[+-]?\d+)?/gi)?.map(Number)
  }
  function visit(a, b, path) {
    if (a === b) return
    const left = channels(a),
      right = channels(b)
    if (left && right) {
      assert.equal(left.length, right.length, path)
      for (const [i, value] of left.entries())
        assert.ok(Math.abs(value - right[i]) <= 0.0001, `${path}: ${a} vs ${b}`)
    } else if (a && b && typeof a === "object" && typeof b === "object") {
      assert.deepEqual(Object.keys(a).sort(), Object.keys(b).sort(), path)
      for (const key of Object.keys(a)) visit(a[key], b[key], `${path}.${key}`)
    } else {
      assert.deepEqual(a, b, path)
    }
  }
  visit(actual, expected, label)
}

test("compiled and runtime profiles match computed styles for soft borders, compact radii, and menu highlights", async () => {
  const [{ output }] = await build({
    root: fileURLToPath(studio),
    configFile: false,
    logLevel: "error",
    plugins: [
      tailwind(),
      {
        name: "parity-fixture",
        resolveId: (id) => (id === entry ? entry : null),
        load: (id) => (id === entry ? 'import "@amenus/ui/core.css"' : null),
      },
    ],
    build: { write: false, lib: { entry, name: "parity", formats: ["iife"] } },
  })
  const coreCss = output.find((file) => file.fileName.endsWith(".css")).source
  const runtimeNeutralCss = translateProfile(neutralJson, { scope: "rt-neutral" })
  const runtimeLinearCss = translateProfile(linearJson, { scope: "rt-linear" })
  const overrideCss = translateProfile(
    withTokens(linearJson, {
      radius: {
        secondaryControls: "action",
        compactControls: {
          mode: "explicit",
          radius: { light: "7px", dark: { "1x": "5px", "2x": "4px" } },
        },
      },
      components: {
        actionMenu: {
          surface: { radius: "10px" },
          gutter: "0",
          highlightInset: { light: "0", dark: "3px" },
          corners: { mode: "concentric" },
        },
      },
    }),
    { scope: "rt-custom" },
  )

  const fixtureMarkup = (id, scope) => `
    <div id="${id}" data-design-system="${scope}">
      <button class="ui-button ui-control-default ui-soft" data-test="soft-default">default</button>
      <button class="ui-button ui-control-default ui-soft ui-success" data-test="soft-success">success</button>
      <button class="ui-button ui-control-default ui-soft ui-warning" data-test="soft-warning">warning</button>
      <button class="ui-button ui-control-default ui-soft ui-danger" data-test="soft-danger">danger</button>
      <button class="ui-button ui-control-sm ui-soft ui-success" aria-expanded="true" data-test="soft-sm">small</button>
      <span class="ui-badge ui-soft ui-danger" data-test="badge">badge</span>
      <input class="ui-field ui-entry ui-control-default" data-test="field-default" />
      <button class="ui-field ui-picker ui-control-default" data-test="picker-default">default</button>
      <button class="ui-field ui-picker ui-control-sm" data-test="picker-sm">sm</button>
      <input class="ui-field ui-entry ui-control-sm" data-test="field-sm" />
      <button class="ui-toggle ui-control-sm" data-test="toggle-sm">toggle</button>
      <div class="ui-menu ui-action-menu" data-test="menu">
        <div class="ui-menu-item" data-highlighted data-test="menu-item">Item</div>
        <div class="ui-menu-item" data-variant="destructive" data-highlighted data-test="menu-destructive">Delete</div>
        <div class="ui-menu-item" data-variant="destructive" data-disabled data-highlighted data-test="menu-destructive-disabled">Disabled</div>
      </div>
    </div>`

  for (const deviceScaleFactor of [1, 2]) {
    const browser = await launch(deviceScaleFactor)
    try {
      const page = await browser.newPage({ deviceScaleFactor, reducedMotion: "reduce" })
      for (const scheme of ["light", "dark"]) {
        await page.setContent(`<!DOCTYPE html><html class="${scheme}"><body>
        ${fixtureMarkup("compiled-neutral", "neutral")}
        ${fixtureMarkup("runtime-neutral", "rt-neutral")}
        ${fixtureMarkup("compiled-linear", "linear")}
        ${fixtureMarkup("runtime-linear", "rt-linear")}
        ${fixtureMarkup("runtime-custom", "rt-custom")}
      </body></html>`)
        await page.addStyleTag({
          content: [
            coreCss,
            linearCompiledCss,
            runtimeNeutralCss,
            runtimeLinearCss,
            overrideCss,
          ].join("\n"),
        })

        const result = await page.evaluate(() => {
          const readScope = (id) => {
            const root = document.getElementById(id)
            const style = (testId, pseudo) =>
              getComputedStyle(root.querySelector(`[data-test="${testId}"]`), pseudo)
            const soft = (testId) => {
              const s = style(testId)
              return {
                border: s.borderTopColor,
                width: s.borderTopWidth,
                bg: s.backgroundColor,
                shadow: s.boxShadow,
                clip: s.backgroundClip,
              }
            }
            return {
              small: soft("soft-sm"),
              badge: soft("badge"),
              defaultFieldWidth: style("field-default").borderTopWidth,
              smallFieldWidth: style("field-sm").borderTopWidth,
              disabledHighlight: style("menu-destructive-disabled", "::before").content,
              softDefault: soft("soft-default"),
              softSuccess: soft("soft-success"),
              softWarning: soft("soft-warning"),
              softDanger: soft("soft-danger"),
              pickerDefaultRadius: style("picker-default").borderTopLeftRadius,
              pickerSmRadius: style("picker-sm").borderTopLeftRadius,
              fieldSmRadius: style("field-sm").borderTopLeftRadius,
              toggleSmRadius: style("toggle-sm").borderTopLeftRadius,
              menuOuterRadius: style("menu").borderTopLeftRadius,
              menuHighlightRadius: style("menu-item", "::before").borderTopLeftRadius,
              menuHighlightLeft: style("menu-item", "::before").left,
              destructiveHighlightBg: style("menu-destructive", "::before").backgroundColor,
              destructiveColor: style("menu-destructive").color,
              destructiveDisabledColor: style("menu-destructive-disabled").color,
            }
          }
          return {
            compiledNeutral: readScope("compiled-neutral"),
            runtimeNeutral: readScope("runtime-neutral"),
            compiledLinear: readScope("compiled-linear"),
            runtimeLinear: readScope("runtime-linear"),
            custom: readScope("runtime-custom"),
          }
        })

        assertComputedParity(
          result.runtimeNeutral,
          result.compiledNeutral,
          `Neutral mismatch (${scheme} ${deviceScaleFactor}x)`,
        )
        assertComputedParity(
          result.runtimeLinear,
          result.compiledLinear,
          `Linear mismatch (${scheme} ${deviceScaleFactor}x)`,
        )
        // Verify exact target values for Linear and Neutral.
        assert.equal(result.runtimeNeutral.menuOuterRadius, "8px")
        assert.equal(result.runtimeNeutral.menuHighlightRadius, "4px")
        assert.equal(result.runtimeNeutral.pickerSmRadius, "8px")
        assert.equal(result.runtimeLinear.menuOuterRadius, "12px")
        assert.equal(result.runtimeLinear.menuHighlightRadius, "8px")
        assert.equal(result.runtimeLinear.menuHighlightLeft, "6px")
        assert.equal(result.runtimeLinear.pickerDefaultRadius, "8px")
        assert.equal(result.runtimeLinear.pickerSmRadius, "6px")
        assert.equal(result.runtimeLinear.fieldSmRadius, "6px")
        assert.equal(result.runtimeLinear.toggleSmRadius, "6px")
        assert.equal(result.runtimeLinear.small.width, "1px")
        assert.equal(
          result.runtimeLinear.softSuccess.width,
          deviceScaleFactor === 2 ? "0.5px" : "1px",
        )
        assert.equal(result.runtimeLinear.disabledHighlight, "none")
        assert.equal(result.runtimeNeutral.disabledHighlight, "none")
        assert.equal(result.custom.toggleSmRadius, "9999px")
        assert.equal(result.custom.menuHighlightRadius, scheme === "light" ? "10px" : "7px")
        assert.equal(
          result.custom.pickerSmRadius,
          scheme === "light" ? "7px" : deviceScaleFactor === 2 ? "4px" : "5px",
        )
        assert.notEqual(
          result.runtimeLinear.destructiveDisabledColor,
          result.runtimeLinear.destructiveColor,
        )
      }
    } finally {
      await browser.close()
    }
  }
})

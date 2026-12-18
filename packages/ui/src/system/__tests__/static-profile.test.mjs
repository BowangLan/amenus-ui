import assert from "node:assert/strict"
import { test } from "node:test"

import {
  discoverJsonProfiles,
  renderJsonProfileStyles,
} from "../../../../../scripts/json-profiles.mts"
import { translateProfile } from "../translate.ts"
import { launch } from "../../../../../apps/studio/tests/docs-page.mjs"

test("JSON builds use the runtime translator and reject an incomplete installed catalog", () => {
  const profiles = discoverJsonProfiles()
  const ids = profiles.map(({ id }) => id).filter((id) => id !== "neutral")
  assert.throws(() => renderJsonProfileStyles(ids.slice(1)), /catalog mismatch/)
  const rendered = renderJsonProfileStyles()
  assert.deepEqual(
    rendered.profiles.map(({ profile }) => profile.id),
    ids,
  )
  for (const { profile, css } of rendered.profiles) {
    assert.equal(css, translateProfile(profile, { scope: profile.id, documentRoot: true }))
    assert.match(css, new RegExp(`data-design-system="${profile.id}"`))
  }
})

test("static and runtime compose across named, nested, unscoped and portal roots", async () => {
  const profiles = discoverJsonProfiles()
  const ids = profiles.map(({ id }) => id).filter((id) => id !== "neutral")
  const rendered = renderJsonProfileStyles(ids)
  const linear = profiles.find(({ id }) => id === "linear")
  const neutral = profiles.find(({ id }) => id === "neutral")
  for (const scale of [1, 2]) {
    const browser = await launch(scale)
    try {
      const page = await browser.newPage({ deviceScaleFactor: scale, reducedMotion: "reduce" })
      const staticSheet = [rendered.base, ...rendered.profiles.map(({ css }) => css)].join("\n")
      const runtimeSheet =
        translateProfile(linear, { scope: "runtime-linear" }) +
        translateProfile(neutral, { scope: "runtime-neutral" })
      const button = '<button class="ui-button ui-control-default ui-solid">Control</button>'
      for (const scheme of ["light", "dark"]) {
        await page.setContent(`<!doctype html><html class="${scheme}"><body>
          <section id="unscoped">${button}</section>
          <section id="static" data-design-system="linear">${button}
            <section id="nested-static" data-design-system="neutral">${button}</section>
          </section>
          <section id="runtime" data-design-system="runtime-linear">${button}
            <section id="nested-runtime" data-design-system="runtime-neutral">${button}</section>
          </section>
          <div id="portal" data-design-system="linear" data-design-system-portal>${button}</div>
        </body></html>`)
        await page.addStyleTag({ content: staticSheet + runtimeSheet })
        const result = await page.evaluate(() => {
          const read = (id) => {
            const el = document.querySelector("#" + id)
            const style = getComputedStyle(el)
            const control = getComputedStyle(el.querySelector("button"))
            return [
              style.getPropertyValue("--background").trim(),
              style.getPropertyValue("--ui-control").trim(),
              control.borderRadius,
              control.backgroundColor,
            ]
          }
          return Object.fromEntries(
            ["unscoped", "static", "runtime", "nested-static", "nested-runtime", "portal"].map(
              (id) => [id, read(id)],
            ),
          )
        })
        assert.deepEqual(result.static, result.runtime, `Linear ${scheme} ${scale}x`)
        assert.deepEqual(result.portal, result.static, `Portal ${scheme} ${scale}x`)
        assert.deepEqual(result["nested-static"], result["nested-runtime"])
        assert.deepEqual(result.unscoped, result["nested-static"])
        assert.notDeepEqual(result.static, result["nested-static"])
        if (scheme === "light") {
          const implicitLight = await page.evaluate(() => {
            document.documentElement.classList.remove("light")
            document.documentElement.dataset.designSystem = "linear"
            const style = getComputedStyle(document.documentElement)
            return [style.colorScheme, style.fontSize]
          })
          assert.deepEqual(implicitLight, ["light", "16px"])
        }
      }
    } finally {
      await browser.close()
    }
  }
})

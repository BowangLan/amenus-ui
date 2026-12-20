import { existsSync, readFileSync } from "node:fs"
import { createRequire } from "node:module"
import { join } from "node:path"
import { parseArgs } from "node:util"

import { discoverJsonProfiles, renderJsonProfileStyles } from "./json-profiles.mts"
import { profilesDir } from "./profiles.mts"
import { checkScheme, contract, scales } from "./profile-contract.mjs"
import { renderRecipeStyles } from "../packages/ui/src/system/recipes/index.ts"
import { translateProfile } from "../packages/ui/src/system/translate.ts"

const studioRequire = createRequire(new URL("../apps/studio/package.json", import.meta.url))
const read = (path) => readFileSync(path, "utf8")
const roles = new Set(Object.values(contract).flat())

async function checkProfiles() {
  const {
    values: { profile, contrast },
  } = parseArgs({ options: { profile: { type: "string" }, contrast: { type: "boolean" } } })
  const Color = contrast && (await import("colorjs.io")).default
  const inputs = discoverJsonProfiles()
  if (profile !== undefined && !inputs.some(({ id }) => id === profile))
    throw new Error(`Unknown profile "${profile}"`)
  const translated = renderJsonProfileStyles()
  const sources = [{ label: "neutral", id: null, css: translated.base, subset: contract }]
  for (const { profile: input, css } of translated.profiles) {
    if (profile !== undefined && profile !== input.id) continue
    if (!read(join(profilesDir, input.id, "spec.md")).trim())
      throw new Error(`${input.id}/spec.md is empty`)
    sources.push({
      label: input.id,
      id: input.id,
      css: translated.base + "\n" + css,
      subset: contract,
    })
  }
  for (const input of inputs) {
    if (profile !== undefined && input.id !== profile) continue
    sources.push({
      label: `runtime ${input.id}`,
      id: null,
      css: translateProfile(input) + translateProfile(input, { scope: "neutral" }),
      subset: contract,
    })
  }
  // Render each interaction state deterministically in the browser. The same
  // selectors retain specificity without a synthetic pointer or transition.
  const recipes = renderRecipeStyles()
  const states = (css) => css.replaceAll(":active", "[data-contract-pressed]")
  const { chromium } = studioRequire("playwright-core")
  const browser = await chromium.launch(
    process.env.CHROME_PATH
      ? { executablePath: process.env.CHROME_PATH }
      : existsSync(chromium.executablePath())
        ? {}
        : { channel: "chrome" },
  )
  const errors = []
  try {
    for (const deviceScaleFactor of [1, 2]) {
      const page = await browser.newPage({ deviceScaleFactor })
      await page.route("**/*", (route) => route.abort())
      for (const { id, label, css, subset } of sources) {
        await page.setContent("<!DOCTYPE html><body></body>")
        await page.addStyleTag({ content: states(css) })
        for (const scheme of ["light", "dark"]) {
          const { errors: problems, samples } = await page.evaluate(checkScheme, {
            contrast,
            id,
            scheme,
            contract: subset,
            scales,
            recipes: states(recipes),
          })
          if (contrast) {
            const rgb = (bytes) =>
              new Color(
                "srgb",
                bytes.slice(0, 3).map((n) => n / 255),
              )
            for (const sample of samples) {
              const { surface, ink, ratio, floor } = sample
              const lc = rgb(surface).contrast(rgb(ink), "APCA")
              console.log(
                `[${label} ${scheme} ${deviceScaleFactor}x] ${sample.label}: ${ratio.toFixed(2)}:1 (floor ${floor}), Lc ${lc.toFixed(1)}`,
              )
            }
          }
          for (const problem of problems)
            errors.push(`[${label} ${scheme} ${deviceScaleFactor}x] ${problem}`)
        }
      }
      await page.close()
    }
  } finally {
    await browser.close()
  }
  if (errors.length) throw new Error(errors.join("\n"))
  console.log(
    `Validated ${roles.size} roles in light and dark at 1x and 2x for ${sources.map(({ label }) => label).join(", ")}`,
  )
}

checkProfiles().catch((error) => {
  console.error(error.message)
  process.exitCode = 1
})

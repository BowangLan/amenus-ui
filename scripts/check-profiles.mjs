import { existsSync, readdirSync, readFileSync } from "node:fs"
import { createRequire } from "node:module"
import { join } from "node:path"
import { parseArgs } from "node:util"
import { discoverProfiles, profilesDir, generateBase, generateProfile } from "./profiles.mts"
import { darkScope, systemScope, schemeSelectors } from "./profile-compiler.mts"
import { checkScheme, contract, scales } from "./profile-contract.mjs"

const studioRequire = createRequire(new URL("../apps/studio/package.json", import.meta.url))
const postcss = studioRequire("postcss")
const read = (path) => readFileSync(path, "utf8")
const roles = new Set(Object.values(contract).flat())

// Recipes also have optional hooks with their own var() fallbacks.
const recipeRoles = new Set(
  [...read(join(profilesDir, "..", "recipes.css")).matchAll(/var\(\s*(--ui-[\w-]+)/g)].map(
    (match) => match[1],
  ),
)

function checkScope(id, css) {
  const root = postcss.parse(css, { from: join(profilesDir, id, "profile.generated.css") })
  const scope = `[data-design-system="${id}"]`
  let overrides = 0
  const references = new Set([...css.matchAll(/var\(\s*(--[\w-]+)/g)].map((match) => match[1]))
  function visit(parent, layer, scoped) {
    for (const node of parent.nodes) {
      const fail = (message) => {
        throw node.error(message)
      }
      if (node.type === "comment") continue
      if (node.type === "atrule") {
        if (!node.nodes) fail(`Unsupported @${node.name}`)
        if (node.name === "layer" && !layer && ["base", "components"].includes(node.params)) {
          visit(node, node.params, false)
        } else if (node.name === "scope") {
          const component = !layer && node.params === `(${scope}) to ([data-design-system])`
          const scheme = layer === "base" && [darkScope, systemScope].includes(node.params)
          if (!component && !scheme) fail(`Invalid @scope ${node.params}`)
          visit(node, layer, scoped)
        } else if (["media", "supports", "container"].includes(node.name)) {
          visit(node, layer, scoped)
        } else fail(`Unsupported @${node.name} ${node.params}`)
      } else if (node.type === "rule") {
        if (!layer) fail("Expected @layer base or components")
        if (layer === "base") {
          const selector = parent.name === "scope" ? `:where(:scope)${scope}, ${scope}` : scope
          let owner = parent
          while (owner.name === "media") owner = owner.parent
          const nested = owner.name === "layer" && owner.parent.name === "scope"
          const allowed = nested
            ? [
                schemeSelectors.dark,
                schemeSelectors.system,
                `${schemeSelectors.light}, ${schemeSelectors.system}`,
              ]
            : [selector]
          if (!allowed.includes(node.selector)) fail(`Invalid token scope ${node.selector}`)
        } else if (!scoped) {
          if (node.selector !== ":scope" || parent.parent?.name !== "scope")
            fail(`Missing component scope for ${node.selector}`)
        } else {
          for (const selector of node.selectors) {
            if (/data-design-system|&|^\s*[+~]/.test(selector.replace(/^&/, "")))
              fail(`Selector escapes profile scope: ${selector}`)
          }
        }
        visit(node, layer, true)
      } else if (node.type === "decl") {
        if (!scoped) fail(`Unscoped declaration ${node.prop}`)
        if (layer === "base") {
          if (!node.prop.startsWith("--") || node.important)
            fail(`Expected an overridable custom property, got ${node.prop}`)
          if (roles.has(node.prop)) overrides++
          else if (
            node.prop.startsWith("--ui-") &&
            !references.has(node.prop) &&
            !recipeRoles.has(node.prop)
          )
            fail(`Unknown role ${node.prop}`)
        }
      }
    }
  }
  visit(root, null, false)
  if (!overrides) throw new Error(`${id}/profile.generated.css has no base contract overrides`)
}

function loadProfile(profile) {
  const { id, name, fonts = [] } = profile
  const dir = join(profilesDir, id)
  if (
    typeof name !== "string" ||
    !name.trim() ||
    !Array.isArray(fonts) ||
    fonts.some((font) => typeof font !== "string")
  ) {
    throw new Error(`${id}/profile.json requires a display name and optional array of font IDs`)
  }
  if (!read(join(dir, "spec.md")).trim()) throw new Error(`${id}/spec.md is empty`)
  const css = generateProfile(profile)
  checkScope(id, css)
  return { id, css }
}

// Runtime profiles currently implement a subset of the public CSS contract.
// Validate their own output in isolation so neutral defaults cannot hide bugs.
async function runtimeProfiles(selected) {
  const directory = new URL("../packages/ui/src/system/profiles/", import.meta.url)
  if (!existsSync(directory)) return []
  const { translateProfile } = await import("../packages/ui/src/system/translate.ts")
  return readdirSync(directory)
    .filter((name) => name.endsWith(".json") && (!selected || name === selected + ".json"))
    .map((name) => {
      const profile = JSON.parse(read(new URL(name, directory)))
      const css = translateProfile(profile) + translateProfile(profile, { scope: "neutral" })
      const emitted = new Set()
      postcss.parse(css).walkRules(":root", (rule) => {
        rule.each((node) => {
          if (node.type === "decl") emitted.add(node.prop)
        })
      })
      if (!emitted.has("--background")) throw new Error(`${name}: missing root tokens`)
      const subset = Object.fromEntries(
        Object.entries(contract).map(([type, names]) => [
          type,
          names.filter((token) => emitted.has(token)),
        ]),
      )
      const count = Object.values(subset).flat().length
      return { label: `runtime ${name} (${count} roles)`, id: null, css, subset }
    })
}

async function checkProfiles() {
  const {
    values: { profile, contrast },
  } = parseArgs({ options: { profile: { type: "string" }, contrast: { type: "boolean" } } })
  const Color = contrast && (await import("colorjs.io")).default
  const selected =
    profile === "neutral"
      ? []
      : discoverProfiles().filter(({ id }) => profile === undefined || profile === id)
  if (profile !== undefined && profile !== "neutral" && !selected.length)
    throw new Error(`Unknown profile "${profile}"`)
  const base = generateBase()
  postcss.parse(base).walkAtRules("layer", (layer) => {
    if (layer.params !== "base") return
    layer.walkDecls(/^--/, ({ prop }) => {
      if (!roles.has(prop))
        throw new Error(`Missing contract type for ${prop} in base.generated.css`)
    })
  })
  const sources = [{ id: null, css: "" }, ...selected.map(loadProfile)].map(({ id, css }) => ({
    label: id ?? "neutral",
    id,
    css: base + "\n" + css,
    subset: contract,
  }))
  sources.push(...(await runtimeProfiles(profile)))
  // Render each interaction state deterministically in the browser. The same
  // selectors retain specificity without a synthetic pointer or transition.
  const recipes = read(join(profilesDir, "..", "recipes.css"))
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

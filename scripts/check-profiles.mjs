import { existsSync, readFileSync } from "node:fs"
import { createRequire } from "node:module"
import { join } from "node:path"
import { parseArgs } from "node:util"
import { discoverProfiles, profilesDir, generateBase, generateProfile } from "./profiles.mts"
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
  const scope = new RegExp(
    `^\\[data-design-system=(?:"${id}"|'${id}'|${id})\\](?:\\.(?:dark|light))?`,
  )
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
        } else if (["media", "supports", "container"].includes(node.name)) {
          visit(node, layer, scoped)
        } else fail(`Unsupported @${node.name} ${node.params}`)
      } else if (node.type === "rule") {
        if (!layer) fail("Expected @layer base or components")
        for (const selector of node.selectors) {
          const prefix = scoped ? "&" : selector.match(scope)?.[0]
          if (!prefix) fail(`Expected [data-design-system="${id}"] scope, got ${selector}`)
          if (layer === "base") {
            if (scoped ? !/^&\.(dark|light)$/.test(selector) : selector !== prefix)
              fail(`Invalid token scope ${selector}`)
          } else {
            // Component rules can be nested, or use the scoped descendant form.
            const tail = selector.startsWith(prefix) ? selector.slice(prefix.length) : selector
            if (
              (!scoped && tail && !/^[\s>]/.test(tail)) ||
              /data-design-system|&|^[^\s>]*\s*[+~]/.test(tail)
            )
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

async function checkProfiles() {
  const {
    values: { profile },
  } = parseArgs({ options: { profile: { type: "string" } } })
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
  const sources = [{ id: null, css: "" }, ...selected.map(loadProfile)]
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
      for (const { id, css } of sources) {
        await page.setContent("<!DOCTYPE html><body></body>")
        await page.addStyleTag({ content: base + "\n" + css })
        for (const scheme of ["light", "dark"]) {
          const problems = await page.evaluate(checkScheme, { id, scheme, contract, scales })
          for (const problem of problems)
            errors.push(`[${id ?? "neutral"} ${scheme} ${deviceScaleFactor}x] ${problem}`)
        }
      }
      await page.close()
    }
  } finally {
    await browser.close()
  }
  if (errors.length) throw new Error(errors.join("\n"))
  console.log(
    `Validated ${roles.size} roles in light and dark at 1x and 2x for ${sources.map(({ id }) => id ?? "neutral").join(", ")}`,
  )
}

checkProfiles().catch((error) => {
  console.error(error.message)
  process.exitCode = 1
})

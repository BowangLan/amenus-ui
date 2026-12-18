import { renderJsonProfileStyles } from "./json-profiles.mts"
import { darkScope, systemScope, schemeSelectors } from "./profile-compiler.mts"
import { generateProfileStyles, profilesDir } from "./profiles.mts"
import { readdirSync, readFileSync } from "node:fs"
import { createRequire } from "node:module"
import { join } from "node:path"
import { fileURLToPath } from "node:url"
import { cn } from "../packages/ui/src/lib/utils.ts"

const rootDir = fileURLToPath(new URL("..", import.meta.url))
const stylesDir = join(rootDir, "packages/ui/src/styles")
const componentsDir = join(rootDir, "packages/ui/src/components")

const studioRequire = createRequire(join(rootDir, "apps/studio/package.json"))
const postcss = studioRequire("postcss")

const failures = []

function fail(check, message) {
  failures.push(`[${check}] ${message}`)
}

// ---------------------------------------------------------------------------
// Check 1: cn custom theme merge unit check
// ---------------------------------------------------------------------------
function checkCnMerge() {
  const cases = []
  const core = postcss.parse(readFileSync(join(stylesDir, "core.css"), "utf8"))
  core.walkAtRules("theme", (theme) => {
    if (theme.params !== "inline") return
    theme.walkDecls(/^--(?:text|shadow|radius)-/, ({ prop }) => {
      const [, kind, name] = prop.match(/^--(text|shadow|radius)-(.+)$/)
      if (name.includes("--")) return // paired line heights, tracking and weight
      const prefix = kind === "radius" ? "rounded" : kind
      const utility = `${prefix}-${name}`
      const fallback = `${prefix}-${name === "sm" ? "lg" : "sm"}`
      const sibling = { text: "text-foreground", shadow: "shadow-black", radius: "border" }[kind]
      cases.push(
        [`${utility} ${sibling}`, `${utility} ${sibling}`],
        [`${utility} ${fallback}`, fallback],
        [`${fallback} ${utility}`, utility],
      )
    })
  })
  for (const [input, expected] of cases) {
    const actual = cn(input)
    if (actual !== expected) {
      fail(
        "cn-merge",
        `cn(${JSON.stringify(input)}) === ${JSON.stringify(actual)}, expected ${JSON.stringify(expected)}`,
      )
    }
  }
}

// ---------------------------------------------------------------------------
// Check 2: Layer Isolation Linter (PostCSS AST check)
// ---------------------------------------------------------------------------
function splitTopLevelSelectors(selector) {
  const parts = []
  let depth = 0
  let start = 0
  for (let i = 0; i < selector.length; i++) {
    const ch = selector[i]
    if (ch === "(" || ch === "[") depth++
    else if (ch === ")" || ch === "]") depth = Math.max(0, depth - 1)
    else if (ch === "," && depth === 0) {
      parts.push(selector.slice(start, i).trim())
      start = i + 1
    }
  }
  const tail = selector.slice(start).trim()
  if (tail) parts.push(tail)
  return parts
}

function expandSelectorList(selector) {
  const expanded = []
  for (const part of splitTopLevelSelectors(selector)) {
    const wrapped = part.match(/^:(?:is|where)\(([\s\S]*)\)$/)
    if (wrapped) {
      expanded.push(...expandSelectorList(wrapped[1]))
    } else {
      expanded.push(part)
    }
  }
  return expanded
}

function hasBareRootOrDark(selector) {
  for (const part of expandSelectorList(selector)) {
    if (/:root\b/.test(part) && !part.includes("[data-design-system")) {
      return `bare :root selector "${part}"`
    }
    if (/^\.dark(?:\s|$|>|\+|~|:)/.test(part) || part === ".dark") {
      return `bare .dark selector "${part}"`
    }
  }
  return null
}

function getAncestorInfo(node) {
  let layer = null
  let inRetinaMedia = false
  let cur = node.parent
  while (cur) {
    if (cur.type === "atrule") {
      if (cur.name === "layer" && !layer) {
        layer = cur.params.trim()
      }
      if (cur.name === "media" && /min-resolution\s*:\s*2dppx/i.test(cur.params)) {
        inRetinaMedia = true
      }
    }
    cur = cur.parent
  }
  return { layer, inRetinaMedia }
}

function checkLayerIsolation() {
  // 2a. Shared CSS must leave fonts opt-in
  for (const filename of ["core.css", "globals.css"]) {
    const filePath = join(stylesDir, filename)
    const root = postcss.parse(readFileSync(filePath, "utf8"), { from: filePath })
    root.walkAtRules("import", (atRule) => {
      if (/@fontsource|fonts\//.test(atRule.params)) {
        fail(
          "layer-isolation",
          `${filename}:${atRule.source?.start?.line ?? "?"} imports a font (fonts must stay opt-in)`,
        )
      }
    })
  }

  // 2b. Profiles AST rules
  for (const { id } of generateProfileStyles("legacy")) {
    const filename = `${id}/profile.generated.css`
    const filePath = join(profilesDir, filename)
    const root = postcss.parse(readFileSync(filePath, "utf8"), { from: filePath })

    const provider = `[data-design-system="${id}"]`
    root.walkAtRules("scope", (scope) => {
      if (
        ![darkScope, systemScope, `(${provider}) to ([data-design-system])`].includes(scope.params)
      )
        fail("layer-isolation", `profiles/${filename} has unexpected @scope ${scope.params}`)
    })

    root.walkRules((rule) => {
      const line = rule.source?.start?.line ?? "?"
      const { layer, inRetinaMedia } = getAncestorInfo(rule)

      let parent = rule.parent
      while (parent?.name === "media") parent = parent.parent
      const nestedScheme =
        parent?.name === "layer" &&
        parent.parent?.name === "scope" &&
        parent.parent.params === `(${provider}) to ([data-design-system])` &&
        [
          schemeSelectors.dark,
          schemeSelectors.system,
          `${schemeSelectors.light}, ${schemeSelectors.system}`,
        ].includes(rule.selector)
      if (
        layer === "base" &&
        !nestedScheme &&
        ![provider, `:where(:scope)${provider}, ${provider}`].includes(rule.selector)
      )
        fail(
          "layer-isolation",
          `profiles/${filename} has unexpected base selector ${rule.selector}`,
        )

      // Top-level rules (not nested inside another rule) must never touch bare :root or bare .dark
      if (!nestedScheme && rule.parent?.type !== "rule") {
        const bare = hasBareRootOrDark(rule.selector)
        if (bare) {
          const context = inRetinaMedia ? " inside @media (min-resolution: 2dppx)" : ""
          fail("layer-isolation", `profiles/${filename}:${line} declares ${bare}${context}`)
        }
      }

      // No svg.lucide selector overrides
      if (/\bsvg\.lucide\b/.test(rule.selector)) {
        fail(
          "layer-isolation",
          `profiles/${filename}:${line} uses forbidden selector "${rule.selector}"`,
        )
      }

      // Every rule in a profile must live inside @layer base or @layer components
      if (layer !== "base" && layer !== "components") {
        fail(
          "layer-isolation",
          `profiles/${filename}:${line} rule "${rule.selector}" is outside @layer base / @layer components`,
        )
      }
    })

    root.walkDecls((decl) => {
      const line = decl.source?.start?.line ?? "?"
      const { layer } = getAncestorInfo(decl)

      // No CSS d: path(...) rewrites
      if (decl.prop === "d" && /\bpath\s*\(/i.test(decl.value)) {
        fail(
          "layer-isolation",
          `profiles/${filename}:${line} uses forbidden CSS d: path(...) rewrite`,
        )
      }

      // No custom properties outside @layer base or @layer components
      if (decl.prop.startsWith("--") && layer !== "base" && layer !== "components") {
        fail(
          "layer-isolation",
          `profiles/${filename}:${line} defines custom property "${decl.prop}" outside @layer base / @layer components`,
        )
      }
    })
  }
}

// ---------------------------------------------------------------------------
// Check 3: Component Bypass Audit (Static scan on packages/ui/src/components/*.tsx)
// ---------------------------------------------------------------------------
const PALETTE_RE =
  /\b(?:bg|text|border|ring|fill|stroke)-(?:(?:emerald|amber|slate|gray|zinc|neutral|stone|red|orange|yellow|lime|green|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose)-\d+|white|black)(?:\/\d+)?\b/g

function checkComponentBypasses() {
  const files = readdirSync(componentsDir)
    .filter((name) => name.endsWith(".tsx"))
    .sort()

  const ts = studioRequire("typescript")
  let durationCount = 0

  for (const filename of files) {
    const src = readFileSync(join(componentsDir, filename), "utf8")

    if (/\bfrom\s+["']cn["']/.test(src)) {
      fail("component-bypass", `${filename} imports from "cn" instead of "@amenus/ui/lib/utils"`)
    }

    const matches = [...new Set(src.match(PALETTE_RE) ?? [])]
    if (matches.length > 0) {
      fail(
        "component-bypass",
        `${filename} uses hardcoded Tailwind palette classes: ${matches.join(", ")}`,
      )
    }

    // Inspect literal class tokens, excluding object keys and comments.
    const file = ts.createSourceFile(filename, src, ts.ScriptTarget.Latest)
    function visit(node) {
      if (ts.isStringLiteralLike(node) || ts.isTemplateLiteralToken(node)) {
        for (const token of node.text.split(/\s+/)) {
          if (!/(?:^|:)dark:.+/.test(token)) continue
          // Blend mode is an image effect, not a profile color.
          if (filename === "avatar.tsx" && token === "dark:after:mix-blend-lighten") continue
          fail("component-bypass", `${filename} should use a local scheme role for ${token}`)
        }
      }
      ts.forEachChild(node, visit)
    }
    visit(file)
    durationCount += (src.match(/\bduration-\d+\b/g) ?? []).length
  }

  console.log(
    `Advisory: ${durationCount} numeric duration-* utilities across ${files.length} components`,
  )
}

// Blocks compose components. Keep control geometry and interaction states in
// the primitives so a profile or pointer change reaches every use of a role.
function checkBlockStyles() {
  const blocksDir = join(rootDir, "packages/ui/src/blocks")
  const componentStyle =
    /(?:^|:)(?:ui-|pointer-(?:fine|coarse):|(?:dark|hover|focus-visible|active|disabled):|(?:size|p[xysetblr]?|rounded|bg|font|border|ring|shadow)(?:-|$)|text-(?!start$|end$|center$|left$|right$))/
  for (const filename of readdirSync(blocksDir).filter((name) => name.endsWith(".tsx"))) {
    const source = readFileSync(join(blocksDir, filename), "utf8")
    for (const [, value] of source.matchAll(/\b(?:className|\w+ClassName)=["']([^"']+)["']/g)) {
      for (const token of value.split(/\s+/)) {
        if (/(?:^|:)gap(?:-[xy])?-(?:[1-9]|0\.)/.test(token)) {
          fail("block-spacing", filename + " should use a --ui-space-* role for " + token)
        }
      }
      const styles = value.split(/\s+/).filter((token) => componentStyle.test(token))
      if (styles.length) {
        fail(
          "block-style",
          filename +
            " should delegate these utilities to a component or recipe: " +
            styles.join(" "),
        )
      }
    }
  }
}

checkBlockStyles()
checkCnMerge()
checkLayerIsolation()
const translated = renderJsonProfileStyles(generateProfileStyles("legacy").map(({ id }) => id))
for (const { id, css } of [
  { id: "neutral", css: translated.base },
  ...translated.profiles.map(({ profile, css }) => ({ id: profile.id, css })),
]) {
  const document = postcss.parse(css)
  document.walkRules((rule) => {
    if (getAncestorInfo(rule).layer !== "amenus")
      fail("layer-isolation", `JSON profile ${id}: rule outside @layer amenus: ${rule.selector}`)
    if (id !== "neutral" && hasBareRootOrDark(rule.selector)?.startsWith("bare :root"))
      fail("layer-isolation", `JSON profile ${id}: root-scoped rule: ${rule.selector}`)
  })
}
generateProfileStyles()
checkComponentBypasses()

if (failures.length > 0) {
  console.error(
    `Architecture check failed (${failures.length} issue${failures.length === 1 ? "" : "s"}):`,
  )
  for (const msg of failures) {
    console.error(`  - ${msg}`)
  }
  process.exit(1)
}

console.log("Architecture checks passed")

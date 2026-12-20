import { renderJsonProfileStyles } from "./json-profiles.mts"
import { generateProfileStyles } from "./profiles.mts"
import { existsSync, readdirSync, readFileSync } from "node:fs"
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
}

// ---------------------------------------------------------------------------
// Check 3: Component Bypass Audit (Static scan on packages/ui/src/components/*.tsx)
// ---------------------------------------------------------------------------
const PALETTE_RE =
  /\b(?:bg|text|border|ring|fill|stroke)-(?:(?:emerald|amber|slate|gray|zinc|neutral|stone|red|orange|yellow|lime|green|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose)-\d+|white|black)(?:\/\d+)?\b/g

// Runtime custom-property assignments are not token reads. Exceptions list
// the specific profile token owned by the component that reads it.
const componentOwnedReads = new Map([["sidebar.tsx", new Set(["--ui-sidebar-width"])]])

function profileBackedUtilities() {
  const classes = new Set()
  const core = postcss.parse(readFileSync(join(stylesDir, "core.css"), "utf8"))
  core.walkAtRules("theme", (theme) =>
    theme.walkDecls((decl) => {
      if (!decl.value.includes("var(")) return
      const [, kind, name] = decl.prop.match(/^--([^-]+)-(.+)$/) ?? []
      if (!name || name.includes("--")) return
      const prefixes =
        kind === "color"
          ? [
              "bg",
              "text",
              "border",
              "ring",
              "outline",
              "fill",
              "stroke",
              "divide",
              "accent",
              "decoration",
              "from",
              "via",
              "to",
              "caret",
              "shadow",
              "placeholder",
            ]
          : [kind === "radius" ? "rounded" : kind]
      for (const prefix of prefixes) {
        classes.add(prefix + "-" + (kind === "font" ? name.replace(/^weight-/, "") : name))
      }
    }),
  )
  return classes
}

function checkComponentBypasses() {
  const files = readdirSync(componentsDir)
    .filter((name) => name.endsWith(".tsx"))
    .sort()

  const ts = studioRequire("typescript")
  for (const obsolete of ["styles/recipes.css", "lib/foundation.ts"]) {
    if (existsSync(join(componentsDir, "..", obsolete))) {
      fail("component-bypass", `${obsolete} must not author component styles after the cutover`)
    }
  }
  const profileUtilities = profileBackedUtilities()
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
        for (const [, role] of node.text.matchAll(/var\(\s*(--[\w-]+)/g)) {
          if (!componentOwnedReads.get(filename)?.has(role))
            fail("component-bypass", `${filename} must bind ${role} through its recipe`)
        }
        for (const token of node.text.split(/\s+/)) {
          const utility = token
            .split(":")
            .at(-1)
            ?.replace(/^!/, "")
            .split("/")[0]
            ?.replace(/!$/, "")
          if (profileUtilities.has(utility)) {
            fail("component-bypass", `${filename} must bind ${token} through its recipe`)
          }
          if (
            /(?:^|[:\s])(?:bg|text|border|ring|shadow|rounded|gap|[pm][xysebt]?|size|min-[hw]|max-[hw]|[hw])-.*(?:--(?:ui-|_)[\w-]+|foreground|background|popover|muted)/.test(
              token,
            )
          ) {
            fail("component-bypass", `${filename} must bind ${token} through its recipe`)
          }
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

// The home page shows blocks by group. A block without a group would not appear.
function checkBlockGroups() {
  const blocksDir = join(rootDir, "packages/ui/src/blocks")
  const blocks = readdirSync(blocksDir, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name)
  const source = readFileSync(
    join(rootDir, "apps/studio/src/components/showcase/block-groups.ts"),
    "utf8",
  )
  const listed = Array.from(source.matchAll(/blocks:\s*\[([^\]]*)\]/g)).flatMap(([, list]) =>
    Array.from(list.matchAll(/"([\w-]+)"/g), (match) => match[1]),
  )
  for (const id of blocks) {
    const count = listed.filter((name) => name === id).length
    if (count !== 1) {
      fail(
        "block-groups",
        id +
          (count ? " is listed in " + count + " groups" : " is not in a group") +
          " in block-groups.ts",
      )
    }
  }
  for (const id of listed) {
    if (!blocks.includes(id)) fail("block-groups", id + " in block-groups.ts has no block folder")
  }
}

// Blocks compose components. Keep control geometry and interaction states in
// the primitives so a profile or pointer change reaches every use of a role.
function checkBlockStyles() {
  const blocksDir = join(rootDir, "packages/ui/src/blocks")
  const componentStyle =
    /(?:^|:)(?:ui-|pointer-(?:fine|coarse):|(?:dark|hover|focus-visible|active|disabled):|(?:size|p[xysetblr]?|rounded|bg|font|border|ring|shadow)(?:-|$)|text-(?!start$|end$|center$|left$|right$))/
  // Blocks are folders of variants: <block>/<variant>.tsx.
  for (const filename of readdirSync(blocksDir, { recursive: true }).filter((name) =>
    name.endsWith(".tsx"),
  )) {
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
checkBlockGroups()
checkCnMerge()
checkLayerIsolation()
const translated = renderJsonProfileStyles()
for (const { id, css } of [
  { id: "neutral", css: translated.base },
  ...translated.profiles.map(({ profile, css }) => ({ id: profile.id, css })),
]) {
  const document = postcss.parse(css)
  const provider = `[data-design-system="${id}"]`
  const boundaries = new Set([`(${provider}) to ([data-design-system])`])
  if (id === "neutral")
    boundaries.add("(:where(:root:not([data-design-system]))) to ([data-design-system])")
  boundaries.add('(.dark:not(.light)) to (.light, :is(.system, [data-color-scheme="system"]))')
  boundaries.add(
    '(:is(.system, [data-color-scheme="system"]):not(.light, .dark)) to (.light, .dark)',
  )
  document.walkAtRules("scope", (atRule) => {
    if (!boundaries.has(atRule.params))
      fail("layer-isolation", `JSON profile ${id}: unexpected scope: ${atRule.params}`)
  })
  document.walkRules((rule) => {
    if (getAncestorInfo(rule).layer !== "amenus")
      fail("layer-isolation", `JSON profile ${id}: rule outside @layer amenus: ${rule.selector}`)
    if (id !== "neutral" && hasBareRootOrDark(rule.selector)?.startsWith("bare :root"))
      fail("layer-isolation", `JSON profile ${id}: root-scoped rule: ${rule.selector}`)
    if (/\bsvg\.lucide\b/.test(rule.selector))
      fail("layer-isolation", `JSON profile ${id}: forbidden selector: ${rule.selector}`)
  })
  document.walkDecls((declaration) => {
    if (declaration.prop === "d" && /\bpath\s*\(/i.test(declaration.value))
      fail("layer-isolation", `JSON profile ${id}: forbidden CSS path rewrite`)
    if (declaration.prop.startsWith("--") && getAncestorInfo(declaration).layer !== "amenus")
      fail("layer-isolation", `JSON profile ${id}: custom property outside @layer amenus`)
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

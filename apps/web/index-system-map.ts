import { readFileSync, readdirSync } from "node:fs"
import { fileURLToPath } from "node:url"
import { parse, type Container } from "postcss"
import type { Plugin } from "vite"
import {
  actionMenuItemVariants,
  controlSizes,
  emphasis,
  fieldVariants,
  intents,
  overlayVariants,
  pickerTriggerVariants,
} from "../../packages/ui/src/lib/foundation.ts"
import { systems } from "./src/components/showcase/design-systems.ts"

type Properties = Record<string, string>
type Recipes = Record<string, string[]>

function declarations(block: Container) {
  const values: Properties = {}
  block.each((node) => {
    if (node.type === "decl" && node.prop.startsWith("--")) values[node.prop] = node.value
  })
  return values
}

// Expand the shared helpers used by the catalog. Map every supported variant,
// including states that aren't mounted in the default preview.
function sharedClasses(source: string) {
  const classes = []
  if (source.includes("surfaceVariants")) classes.push(...Object.values(emphasis))
  if (/\b(surfaceVariants|intents)\b/.test(source)) classes.push(...Object.values(intents))
  if (source.includes("pickerTriggerVariants")) classes.push(pickerTriggerVariants())
  if (/import \{[^}]*\bfieldVariants\b[^}]*\} from "@amenus\/ui\/lib\/foundation"/.test(source)) {
    if (source.includes('surface: "picker"')) classes.push(fieldVariants({ surface: "picker" }))
    else if (source.includes("surface: variant"))
      classes.push(fieldVariants({ surface: "group" }), fieldVariants({ surface: "composer" }))
    else classes.push(fieldVariants())
  }
  if (source.includes("controlLayout") || classes.some((value) => value.includes("ui-field")))
    classes.push(...Object.values(controlSizes))
  for (const surface of ["menu", "list", "dialog", "popover"] as const) {
    if (source.includes(`overlayVariants({ surface: "${surface}"`))
      classes.push(overlayVariants({ surface }))
  }
  if (source.includes("actionMenuItemVariants")) {
    classes.push(
      actionMenuItemVariants({
        indicator: source.includes('indicator: "start"') ? "start" : "end",
      }),
    )
  }
  return classes.join(" ")
}

function indexSources(watch: (path: string) => void) {
  const root = fileURLToPath(new URL("../../packages/ui/src/", import.meta.url))
  const read = (path: string) => {
    watch(root + path)
    return readFileSync(root + path, "utf8")
  }
  const tokens = new Set<string>()
  const roles = new Set<string>()
  const profiles: Record<string, Properties> = {}
  for (const system of Object.keys(systems)) {
    const sheet = parse(read(`styles/systems/${system}.css`))
    const block = sheet.nodes.find(
      (node) => node.type === "rule" && node.selector.startsWith(":root"),
    )
    if (block?.type !== "rule") throw new Error(`Missing root roles in ${system}`)
    profiles[system] = declarations(block)
    Object.keys(profiles[system]).forEach((key) => roles.add(key))
    parse(read(`styles/tokens/${system}.css`)).walkDecls(/^--/, (decl) => {
      tokens.add(decl.prop)
    })
  }

  // Follow the package's Tailwind aliases as well as explicit var() references.
  const utilities: Recipes = {}
  parse(read("styles/globals.css")).walkAtRules("theme", (theme) => {
    for (const [prop, value] of Object.entries(declarations(theme))) {
      const name = prop.replace(/--line-height$/, "").replace(/^--[^-]+-/, "")
      const prefixes = prop.startsWith("--color-")
        ? ["bg", "text", "border", "ring", "outline", "fill", "stroke", "divide", "accent"]
        : [prop.startsWith("--radius-") ? "rounded" : prop.split("-")[2]!]
      for (const prefix of prefixes) {
        const key = prefix + "-" + name
        ;(utilities[key] ??= []).push(...(value.match(/--[\w-]+/g) ?? []))
      }
    }
  })
  function refs(text: string) {
    const result = new Set(text.match(/--[\w-]+/g))
    for (const word of text.match(/[a-z][\w-]+/g) ?? []) {
      if (Object.hasOwn(utilities, word)) utilities[word]?.forEach((ref) => result.add(ref))
    }
    return [...result].filter((ref) => tokens.has(ref) || roles.has(ref))
  }

  // Index top-level selectors and include their nested states. This is a
  // source reference map, not an attempt to simulate the browser cascade.
  const selectors: Recipes = {}
  const overrides: Record<string, Recipes> = {}
  const hooks = /\.ui-[\w-]+|\[data-slot="[\w-]+"\]/g
  const sheet = parse(read("styles/recipes.css"))
  function addRule(key: string, block: Container, target = selectors) {
    const body: string[] = []
    block.walkDecls((decl) => {
      body.push(decl.value)
    })
    block.walkAtRules("apply", (at) => {
      body.push(at.params)
    })
    const values = refs(body.join(" "))
    target[key] = [...new Set([...(target[key] ?? []), ...values])]
  }
  sheet.walkAtRules("utility", (rule) => addRule("." + rule.params, rule))
  sheet.walkRules((rule) => {
    if (rule.parent?.type !== "atrule" || rule.parent.name !== "layer") return
    for (const selector of rule.selectors) {
      const owner = selector.startsWith(".ui-control-default:where")
        ? selector.slice(selector.indexOf("("))
        : selector.split(/:(?:where|not|is)\(/)[0]!
      for (const key of owner.match(hooks) ?? []) addRule(key, rule)
    }
  })
  for (const system of Object.keys(systems)) {
    const rules: Recipes = {}
    parse(read(`styles/systems/${system}.css`)).walkRules((rule) => {
      if (rule.parent?.type !== "rule" || !rule.parent.selector.startsWith(":root")) return
      for (const selector of rule.selectors) {
        const [owner] = selector.split(/:(?:not|has)\(/)
        for (const key of owner?.match(hooks) ?? []) {
          if (!key.startsWith(".ui-control-")) addRule(key, rule, rules)
        }
      }
    })
    overrides[system] = rules
  }

  const components: Record<
    string,
    { imports: string[]; helpers: string[]; recipes: Recipes; overrides: Recipes }
  > = {}
  for (const file of readdirSync(root + "components").filter((file) => file.endsWith(".tsx"))) {
    const source = read("components/" + file)
    const classes = sharedClasses(source) + " " + source
    const recipes: Recipes = {}
    const keys = new Set([
      ...(classes.match(/(?<![\w-])ui-[\w-]+/g) ?? []).map((key) => "." + key),
      ...(source.match(/data-slot="[\w-]+"/g) ?? []).map((key) => "[" + key + "]"),
    ])
    for (const name of keys) {
      if (selectors[name]?.length) recipes[name] = selectors[name]
    }
    const scoped: Recipes = {}
    for (const [system, rules] of Object.entries(overrides)) {
      scoped[system] = [...new Set([...keys].flatMap((key) => rules[key] ?? []))]
    }
    const helpers =
      source
        .match(/import \{([^}]*)\} from "@amenus\/ui\/lib\/foundation"/)?.[1]
        ?.split(",")
        .map((name) => name.trim())
        .filter((name) => name && !name.startsWith("type ")) ?? []
    if (helpers.includes("joinedControlEdges")) recipes.joinedControlEdges = []
    const direct = refs(classes)
    if (direct.length) recipes["Utilities"] = direct
    const imports = [...source.matchAll(/from "@amenus\/ui\/components\/([\w-]+)"/g)].map(
      (match) => match[1]!,
    )
    components[file.slice(0, -4)] = { imports, helpers, recipes, overrides: scoped }
  }
  return { profiles, components, tokens: [...tokens] }
}

export type SystemMap = ReturnType<typeof indexSources>

export function systemMap(): Plugin {
  const id = "virtual:system-map"
  return {
    name: "amenus-system-map",
    resolveId(source) {
      if (source === id) return "\0" + id
    },
    load(source) {
      if (source === "\0" + id)
        return "export default " + JSON.stringify(indexSources((path) => this.addWatchFile(path)))
    },
  }
}

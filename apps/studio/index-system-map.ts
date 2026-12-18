import { previewSources } from "./index-previews.ts"
import { readFileSync, readdirSync } from "node:fs"
import { fileURLToPath } from "node:url"
import { parse, type Container, type Rule } from "postcss"
import type { Plugin } from "vite"
import {
  actionMenuItemVariants,
  controlSizes,
  emphasis,
  fieldVariants,
  intents,
  overlayVariants,
  pickerTriggerVariants,
  toolbarVariants,
} from "../../packages/ui/src/lib/foundation.ts"
import {
  inspectProfilePaletteDependencies,
  inspectProfileTokens,
  profilePaletteDependencies,
} from "../../packages/ui/src/system/translate.ts"
import type { Profile } from "../../packages/ui/src/system/types.ts"
import { generateProfileStyles } from "../../scripts/profiles.mts"

type Properties = Record<string, string>
type Recipes = Record<string, string[]>
type OverrideRule = { groups: string[][]; refs: string[]; impactRefs: string[] }

const hookPattern = /\.ui-[\w-]+|\[data-(?:slot|sidebar)="[\w-]+"\]/g
const modifierHooks = new Set([
  ...Object.values(controlSizes).map((name) => "." + name),
  ".ui-control-icon",
  ...Object.values(emphasis).map((name) => "." + name),
  ...Object.values(intents).map((name) => "." + name),
])

function isRoleProp(prop: string) {
  return prop === "--radius" || prop.startsWith("--ui-")
}

function declarations(block: Container) {
  const values: Properties = {}
  block.each((node) => {
    if (node.type === "decl" && node.prop.startsWith("--")) values[node.prop] = node.value
  })
  return values
}

function stripFunctionalPseudos(selector: string, pseudos: RegExp) {
  let out = ""
  let i = 0
  while (i < selector.length) {
    const match = selector.slice(i).match(pseudos)
    if (match && match.index === 0) {
      let depth = 1
      let j = i + match[0].length
      while (j < selector.length && depth > 0) {
        if (selector[j] === "(") depth++
        else if (selector[j] === ")") depth--
        j++
      }
      i = j
    } else {
      out += selector[i]
      i++
    }
  }
  return out
}

function splitTopLevel(input: string, delimiter: "," | "combinator") {
  const parts: string[] = []
  let depth = 0
  let inBracket = 0
  let start = 0
  for (let i = 0; i < input.length; i++) {
    const ch = input[i]!
    if (ch === "(") depth++
    else if (ch === ")") depth--
    else if (ch === "[") inBracket++
    else if (ch === "]") inBracket--
    else if (depth === 0 && inBracket === 0) {
      if (delimiter === "," && ch === ",") {
        parts.push(input.slice(start, i).trim())
        start = i + 1
      } else if (delimiter === "combinator" && /[\s>+~]/.test(ch)) {
        const piece = input.slice(start, i).trim()
        if (piece) parts.push(piece)
        start = i + 1
      }
    }
  }
  const tail = input.slice(start).trim()
  if (tail) parts.push(tail)
  return parts
}

function expandCompound(compound: string): string[][] {
  const match = compound.match(/:(?:is|where)\(/)
  if (!match || match.index === undefined) {
    const found = compound.match(hookPattern)
    return found ? [[...new Set(found)]] : [[]]
  }
  const start = match.index
  const openEnd = start + match[0].length
  let depth = 1
  let end = openEnd
  while (end < compound.length && depth > 0) {
    if (compound[end] === "(") depth++
    else if (compound[end] === ")") depth--
    end++
  }
  const before = compound.slice(0, start)
  const inner = compound.slice(openEnd, end - 1)
  const after = compound.slice(end)
  const outerGroups = expandCompound(before + after)
  const result: string[][] = []
  for (const branch of splitTopLevel(inner, ",")) {
    const subCompounds = splitTopLevel(branch, "combinator")
    if (subCompounds.length <= 1) {
      for (const outer of outerGroups) {
        for (const group of expandCompound(branch)) {
          result.push([...new Set([...outer, ...group])])
        }
      }
    } else {
      for (const outer of outerGroups) {
        for (const sub of subCompounds) {
          for (const group of expandCompound(sub)) {
            if (group.length || outer.length) result.push([...new Set([...outer, ...group])])
          }
        }
      }
    }
  }
  return result
}

function selectorHookGroups(selector: string): string[][] {
  const cleaned = stripFunctionalPseudos(selector, /^:(?:not|has)\(/)
  const groups: string[][] = []
  for (const branch of splitTopLevel(cleaned, ",")) {
    for (const compound of splitTopLevel(branch, "combinator")) {
      for (const group of expandCompound(compound)) {
        if (group.length > 0) groups.push(group)
      }
    }
  }
  return groups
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
  if (/import \{[^}]*\btoolbarVariants\b[^}]*\} from "@amenus\/ui\/lib\/foundation"/.test(source)) {
    classes.push(toolbarVariants(), ...Object.values(controlSizes))
  }
  if (source.includes("controlLayout")) classes.push("ui-control-icon")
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
  if (
    /import \{[^}]*\btoggleVariants\b[^}]*\} from "@amenus\/ui\/components\/toggle"/.test(source)
  ) {
    classes.push(
      "ui-toggle",
      "ui-toggle-outline",
      "ui-control-icon",
      "font-medium",
      "border-destructive",
      ...Object.values(controlSizes),
      ...Object.values(intents),
    )
  }
  if (
    /import \{[^}]*\bbuttonVariants\b[^}]*\} from "@amenus\/ui\/components\/button"/.test(source)
  ) {
    classes.push(
      "ui-button",
      "ui-control-icon",
      "font-medium",
      "border-destructive",
      ...Object.values(emphasis),
      ...Object.values(intents),
      ...Object.values(controlSizes),
    )
  }
  return classes.join(" ")
}

export function indexSources(watch: (path: string) => void = () => {}) {
  const root = fileURLToPath(new URL("../../packages/ui/src/", import.meta.url))
  const read = (path: string, dir = root) => {
    watch(dir + path)
    return readFileSync(dir + path, "utf8")
  }
  const tokens = new Set<string>()
  const roles = new Set<string>()
  const base: Properties = {}
  const values: Record<string, Properties> = { neutral: {} }
  const darkValues: Record<string, Properties> = { neutral: {} }
  const retina: Record<string, Properties> = {}
  const retinaDark: Record<string, Properties> = {}
  const scopedValues: Record<string, Recipes> = { neutral: {} }
  function recordScoped(system: string, name: string, value: string) {
    const table = (scopedValues[system] ??= {})
    const choices = (table[name] ??= [])
    if (!choices.includes(value)) choices.push(value)
  }
  const profiles: Record<string, Properties> = {}
  const profileSheets = new Map<string, ReturnType<typeof parse>>()

  const systems = generateProfileStyles().map(({ id }) => id)
  const profileSources: Record<string, string> = {}
  const profileDependenciesByProfile: Record<string, Record<string, string[]>> = {}
  const jsonMode = process.env.AMENUS_PROFILE_ENGINE === "json"

  function indexJsonProfile(system: string, sheet: ReturnType<typeof parse>) {
    const file = `system/profiles/${system}.json`
    const profile = JSON.parse(read(file)) as Profile
    const declared = inspectProfileTokens(profile)
    profileSources[system] = file
    profileDependenciesByProfile[system] = inspectProfilePaletteDependencies(profile)
    values[system] = declared.light
    darkValues[system] = declared.dark
    retina[system] = declared.retina
    retinaDark[system] = declared.retinaDark
    for (const [prop, value] of Object.entries(declared.light)) {
      if (isRoleProp(prop)) {
        roles.add(prop)
        if (system === "neutral") base[prop] = value
        else profiles[system]![prop] = value
      } else {
        tokens.add(prop)
      }
    }
    sheet.walkRules((rule) => {
      if (!selectorHookGroups(rule.selector).length) return
      for (const [prop, value] of Object.entries(declarations(rule))) {
        if (isRoleProp(prop)) {
          roles.add(prop)
          recordScoped(system, prop, value)
        }
      }
    })
  }

  // 1. Parse neutral base contract.
  const neutralSheet = parse(read("styles/base.generated.css"))
  if (jsonMode) {
    indexJsonProfile("neutral", neutralSheet)
    profileSheets.set("neutral", neutralSheet)
  } else
    neutralSheet.walkAtRules("layer", (layer) => {
      if (
        layer.params !== "base" ||
        (layer.parent?.type === "atrule" && layer.parent.name === "scope")
      )
        return
      layer.walkRules((rule) => {
        for (const [prop, value] of Object.entries(declarations(rule))) {
          const dense = layer.parent?.type === "atrule" && layer.parent.params.includes("2dppx")
          const dark =
            rule.selector.includes(".dark") ||
            (rule.parent?.type === "atrule" && rule.parent.name === "scope")
          const table = dense ? (dark ? retinaDark : retina) : dark ? darkValues : values
          ;(table.neutral ??= {})[prop] = value
          if (dense || dark) continue
          if (isRoleProp(prop)) {
            base[prop] = value
            roles.add(prop)
          } else {
            tokens.add(prop)
          }
        }
      })
    })

  // 2. Parse every installed profile.
  for (const system of systems) {
    profiles[system] = {}
    values[system] = {}
    darkValues[system] = {}
    const relPath = `styles/profiles/${system}/profile.generated.css`
    const profileSheet = parse(read(relPath))
    profileSheets.set(system, profileSheet)
    if (jsonMode) {
      indexJsonProfile(system, profileSheet)
      continue
    }
    profileSheet.walkAtRules("layer", (layer) => {
      if (
        layer.parent?.type === "atrule" &&
        layer.parent.name === "scope" &&
        layer.params === "base"
      )
        return
      if (layer.params === "base") {
        layer.walkRules((rule) => {
          const isDark =
            rule.selector.includes(".dark") ||
            (rule.parent?.type === "atrule" && rule.parent.name === "scope")
          const dense = layer.parent?.type === "atrule" && layer.parent.params.includes("2dppx")
          const table = dense ? (isDark ? retinaDark : retina) : isDark ? darkValues : values
          const props = declarations(rule)
          Object.assign((table[system] ??= {}), props)
          for (const [prop, value] of Object.entries(props)) {
            if (isRoleProp(prop)) {
              roles.add(prop)
              if (!isDark) profiles[system]![prop] = value
            } else {
              tokens.add(prop)
            }
          }
        })
      } else if (layer.params === "components") {
        // Collect scoped --ui-* custom properties defined inside @layer components.
        layer.walkDecls(/^--ui-/, (decl) => {
          roles.add(decl.prop)
          recordScoped(system, decl.prop, decl.value)
          if (!Object.hasOwn(profiles[system]!, decl.prop) && !Object.hasOwn(base, decl.prop)) {
            profiles[system]![decl.prop] = decl.value
          }
        })
      }
    })
  }

  // Parse recipes.css early so any scoped --ui-* declarations are registered as roles.
  const recipesSheet = parse(read("styles/recipes.css"))
  neutralSheet.walkAtRules("layer", (layer) => {
    if (layer.params === "components") recipesSheet.append(layer.clone())
  })
  recipesSheet.walkDecls(/^--ui-/, (decl) => {
    roles.add(decl.prop)
    recordScoped("neutral", decl.prop, decl.value)
  })

  // Follow the package's Tailwind aliases as well as explicit var() references.
  const utilities: Recipes = {}
  const themeValues: Properties = {}
  const core = parse(read("styles/core.css"))
  core.walkAtRules("theme", (theme) => {
    for (const [prop, value] of Object.entries(declarations(theme))) {
      themeValues[prop] = value
      const name = prop
        .replace(/--line-height$/, "")
        .replace(/^--font-weight-/, "")
        .replace(/^--[^-]+-/, "")
      const prefixes = prop.startsWith("--color-")
        ? ["bg", "text", "border", "ring", "outline", "fill", "stroke", "divide", "accent"]
        : [
            prop.startsWith("--radius-")
              ? "rounded"
              : prop.startsWith("--font-weight-")
                ? "font"
                : prop.split("-")[2]!,
          ]
      for (const prefix of prefixes) {
        const key = prefix + "-" + name
        ;(utilities[key] ??= []).push(prop)
      }
    }
  })
  function refs(text: string, includeTheme = false) {
    const result = new Set(text.match(/--[\w-]+/g))
    for (const word of text.match(/[a-z][\w-]+/g) ?? []) {
      if (Object.hasOwn(utilities, word)) utilities[word]?.forEach((ref) => result.add(ref))
    }
    if (!includeTheme) {
      for (const ref of result) {
        themeValues[ref]?.match(/--[\w-]+/g)?.forEach((name) => result.add(name))
      }
    }
    return [...result].filter(
      (ref) =>
        tokens.has(ref) || roles.has(ref) || (includeTheme && Object.hasOwn(themeValues, ref)),
    )
  }
  function collectRuleRefs(block: Container, includeTheme = false) {
    const body: string[] = []
    block.walkDecls((decl) => {
      if (isRoleProp(decl.prop)) body.push(decl.prop)
      body.push(decl.value)
    })
    block.walkAtRules("apply", (at) => {
      body.push(at.params)
    })
    return refs(body.join(" "), includeTheme)
  }

  // Index top-level selectors and include their nested states. This is a
  // source reference map, not an attempt to simulate the browser cascade.
  const selectors: Recipes = {}
  const impactRecipes: Recipes = {}
  const globalRefs: string[] = []
  core.walkAtRules("layer", (layer) => {
    if (layer.params === "base") globalRefs.push(...collectRuleRefs(layer, true))
  })
  function addRule(key: string, values: string[], target = selectors) {
    target[key] = [...new Set([...(target[key] ?? []), ...values])]
  }
  recipesSheet.walkAtRules("utility", (rule) => {
    addRule("." + rule.params, collectRuleRefs(rule))
    addRule("." + rule.params, collectRuleRefs(rule, true), impactRecipes)
  })
  recipesSheet.walkRules((rule) => {
    if (rule.parent?.type !== "atrule" || rule.parent.name !== "layer") return
    const values = collectRuleRefs(rule)
    const impactRefs = collectRuleRefs(rule, true)
    for (const group of selectorHookGroups(rule.selector)) {
      for (const key of group) addRule(key, impactRefs, impactRecipes)
      const owners = group.filter((hook) => !modifierHooks.has(hook))
      const targets = owners.length > 0 ? owners : group
      for (const key of targets) addRule(key, values)
    }
  })

  // Index profile @layer components refinements with compound-group matching.
  const overrides: Record<string, OverrideRule[]> = {}
  for (const [system, profileSheet] of profileSheets) {
    const rules: OverrideRule[] = []
    const indexRefinement = (rule: Rule) => {
      const groups = selectorHookGroups(rule.selector)
      const values = collectRuleRefs(rule)
      if (groups.length)
        rules.push({ groups, refs: values, impactRefs: collectRuleRefs(rule, true) })
    }
    if (jsonMode) profileSheet.walkRules(indexRefinement)
    else
      profileSheet.walkAtRules("layer", (layer) => {
        if (layer.params !== "components") return
        layer.each((node) => {
          if (node.type !== "rule") return
          if (selectorHookGroups(node.selector).length > 0) {
            indexRefinement(node)
            return
          }
          node.each((child) => {
            if (child.type === "rule") indexRefinement(child)
          })
        })
      })
    overrides[system] = rules
  }

  // Follow internal foundation dependencies as well as imports in consumers.
  const foundation = read("lib/foundation.ts").replace(/\/\/.*$/gm, "")
  const helpers: Recipes = {}
  const helperNames = [...foundation.matchAll(/^export (?:const|function) (\w+)/gm)]
  for (const [i, match] of helperNames.entries()) {
    const body = foundation.slice(match.index, helperNames[i + 1]?.index)
    helpers[match[1]!] = helperNames
      .map((entry) => entry[1]!)
      .filter((name) => name !== match[1] && new RegExp("\\b" + name + "\\b").test(body))
  }

  function inspect(source: string) {
    const classes = sharedClasses(source) + " " + source
    const recipes: Recipes = {}
    const keys = new Set([
      ...(classes.match(/(?<![\w-])ui-[\w-]+/g) ?? []).map((key) => "." + key),
      ...(source.match(/data-(?:slot|sidebar)="[\w-]+"/g) ?? []).map((key) => "[" + key + "]"),
      ...[...source.matchAll(/\b(slot|sidebar):\s*"([\w-]+)"/g)].map(
        (match) => `[data-${match[1]}="${match[2]}"]`,
      ),
    ])
    for (const name of keys) {
      if (selectors[name]?.length) recipes[name] = selectors[name]
    }
    const scoped: Recipes = {}
    const refinements: Recipes = {}
    const hooks = new Set([...keys].filter((key) => Object.hasOwn(impactRecipes, key)))
    for (const system of jsonMode ? ["neutral", ...systems] : systems) {
      const matched = new Set<string>()
      for (const rule of overrides[system] ?? []) {
        const groups = rule.groups.filter((group) => group.every((hook) => keys.has(hook)))
        if (!groups.length) continue
        for (const hook of groups.flat()) hooks.add(hook)
        ;(refinements[system] ??= []).push(...rule.impactRefs)
        for (const ref of rule.refs) matched.add(ref)
      }
      refinements[system] = [...new Set(refinements[system])]
      scoped[system] = [...matched]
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
    const imports = [...source.matchAll(/from\s+["']@amenus\/ui\/components\/([\w-]+)["']/g)].map(
      (match) => match[1]!,
    )
    return {
      imports,
      helpers,
      recipes,
      overrides: scoped,
      hooks: [...hooks],
      direct: refs(classes, true),
      refinements,
    }
  }
  function scan(dir: string) {
    return Object.fromEntries(
      readdirSync(root + dir)
        .filter((file) => file.endsWith(".tsx"))
        .map((file) => [file.slice(0, -4), inspect(read(dir + "/" + file))]),
    )
  }
  const components = scan("components")
  const blocks = scan("blocks")
  const docsDir = fileURLToPath(new URL("./src/components/showcase/", import.meta.url))
  const componentDetailDir = fileURLToPath(
    new URL("./src/pages/component-detail/", import.meta.url),
  )
  const docs = {
    catalog: inspect(read("home-page.tsx", docsDir)),
    stage: inspect(read("page.tsx", componentDetailDir)),
  }
  const previews = Object.fromEntries(
    readdirSync(docsDir)
      .filter((file) => file.endsWith(".tsx"))
      .flatMap((file) => {
        const source = read(file, docsDir)
        return source.includes("ShowcaseItem[]")
          ? previewSources(source).map(([id, body]) => [id, inspect(body)])
          : []
      }),
  )
  const impact = {
    previews,
    docs,
    retina,
    retinaDark,
    scopedValues,
    roles: [...roles],
    values,
    darkValues,
    themeValues,
    globalRefs,
    helpers,
    recipes: impactRecipes,
    blocks,
  }
  return {
    base,
    profiles,
    profileSources,
    components,
    tokens: [...tokens],
    impact,
    profileDependencies: jsonMode ? profilePaletteDependencies : {},
    profileDependenciesByProfile,
  }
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

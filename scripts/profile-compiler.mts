import type { ComponentOverrides } from "./profile-fields.generated.d.ts"
export type { ComponentOverrides } from "./profile-fields.generated.d.ts"

import { controls } from "./profile-recipes/controls.mts"
import { details } from "./profile-recipes/details.mts"
import { actions } from "./profile-recipes/actions.mts"
import { surfaces } from "./profile-recipes/surfaces.mts"

export type Recipe = {
  selector: string | readonly string[]
  declarations: Readonly<Record<string, string>>
  requires?: readonly string[]
  when?: Readonly<Record<string, string>>
}

// Keep general metrics before state and variant overrides. Recipes never see profile IDs.
const recipes: readonly Recipe[] = [...details, ...actions, ...surfaces, ...controls]

const placeholder = /\$([\w.-]+)/g

// Discover fields from templates including rules produced by size and intent loops.
export function componentFields() {
  const fields = new Map<string, Set<string>>()
  for (const rule of recipes) {
    for (const [path, value] of Object.entries(rule.when ?? {})) {
      if (!fields.has(path)) fields.set(path, new Set())
      fields.get(path)!.add(value)
    }
    for (const template of Object.values(rule.declarations)) {
      for (const [, path] of template.matchAll(placeholder)) {
        if (!fields.has(path!)) fields.set(path!, new Set())
      }
    }
  }
  return fields
}

const modes = ["standard", "dark", "retina", "retinaDark"] as const
type TokenMap = Record<`--${string}`, string>
export type ProfileConfig = {
  id: string
  name: string
  fonts?: string[]
  tokens: Partial<Record<(typeof modes)[number], TokenMap>>
  components?: ComponentOverrides
}

function entries(value: unknown, path: string) {
  if (!value || typeof value !== "object" || Array.isArray(value))
    throw new Error(`Expected an object at ${path}`)
  return Object.entries(value as Record<string, unknown>)
}

function cssValue(value: unknown, path: string): string {
  if (typeof value !== "string" || !value.trim() || /[{};\\]|\/\*|!\s*important/i.test(value))
    throw new Error(`Expected one CSS value at ${path}`)
  return value.trim()
}

function componentRules(profile: ProfileConfig) {
  const values = new Map<string, string>()
  function collect(obj: unknown, prefix = "") {
    const fields = entries(obj, "components." + prefix)
    if (prefix && !fields.length) throw new Error(`Empty components.${prefix.slice(0, -1)}`)
    for (const [key, value] of fields) {
      const path = prefix + key
      if (!/^[a-zA-Z][\w-]*$/.test(key)) throw new Error(`Invalid component field ${path}`)
      if (typeof value === "string") values.set(path, cssValue(value, path))
      else collect(value, path + ".")
    }
  }
  if (profile.components !== undefined) collect(profile.components)
  const used = new Set<string>()
  const rules: string[] = []
  for (const recipe of recipes) {
    const conditions = Object.entries(recipe.when ?? {})
    if (!conditions.every(([path, expected]) => values.get(path) === expected)) continue
    for (const key of recipe.requires ?? []) {
      if (!values.has(key))
        throw new Error(
          `${profile.id}: ${conditions.map(([k, v]) => k + "=" + v).join(", ")} requires components.${key}`,
        )
    }
    const declarations: string[] = []
    for (const [property, template] of Object.entries(recipe.declarations)) {
      const refs = Array.from(template.matchAll(placeholder), (match) => match[1]!)
      if (!refs.length && !conditions.length) throw new Error(`Ungated declaration ${property}`)
      if (!refs.every((path) => values.has(path))) continue
      refs.forEach((path) => used.add(path))
      const value = template.replace(placeholder, (_, path) => values.get(path)!)
      declarations.push(`${property}: ${value};`)
    }
    if (!declarations.length) continue
    conditions.forEach(([path]) => used.add(path))
    const selectors = typeof recipe.selector === "string" ? [recipe.selector] : [...recipe.selector]
    if (profile.id === "neutral") {
      const first = selectors.findIndex((selector) => !selector.startsWith("@"))
      selectors[first] = selectors[first]!.replace(/^&\s+/, "")
    }
    rules.push(
      selectors.reduceRight((body, selector) => `${selector} { ${body} }`, declarations.join(" ")),
    )
  }
  for (const key of values.keys()) {
    if (!used.has(key))
      throw new Error(
        `${profile.id}: unknown, incomplete or inactive components.${key} (${values.get(key)})`,
      )
  }
  if (!rules.length) return ""
  const body = rules.join("\n")
  const neutral = profile.id === "neutral"
  const root = neutral
    ? ':root:not([data-design-system]), [data-design-system="neutral"]'
    : `[data-design-system="${profile.id}"]`
  const content = neutral ? body : `:scope {\n${body}\n}`
  return `@scope (${root}) to ([data-design-system]) {\n@layer components {\n${content}\n}\n}\n`
}

// A scheme applies up to the next explicit boundary. Unlike an ancestor
// combinator, this works for any number of alternating light and dark scopes.
const system = ':is(.system, [data-color-scheme="system"])'
export const darkScope = `(.dark:not(.light)) to (.light, ${system})`
export const systemScope = `(${system}:not(.light, .dark)) to (.light, .dark)`

export const schemeSelectors = {
  light: ".light",
  dark: ".dark:not(.light)",
  system: `${system}:not(.light, .dark)`,
}

// Class-only scheme changes below a provider need fresh aliases too. Rebind
// just the affected dependency graph, preserving unrelated local overrides.
function nestedSchemes(profile: ProfileConfig, defaults: TokenMap) {
  const { id, tokens } = profile
  if (!tokens.dark && !tokens.retinaDark) return ""
  const owner =
    id === "neutral"
      ? ':root:not([data-design-system]), [data-design-system="neutral"]'
      : `[data-design-system="${id}"]`
  const light = { ...defaults, ...tokens.standard }
  const dark = { ...light, ...tokens.dark }
  const dense = { ...light, ...tokens.retina }
  const denseDark = { ...dense, ...tokens.dark, ...tokens.retinaDark }
  const keys = new Set(Object.keys({ ...tokens.dark, ...tokens.retinaDark }))
  const variants = [light, dark, dense, denseDark]
  const aliases = new Map<string, Set<string>>()
  for (const variant of variants) {
    for (const [name, value] of Object.entries(variant)) {
      for (const [, dependency] of value.matchAll(/var\(\s*(--[\w-]+)/g)) {
        if (!aliases.has(dependency!)) aliases.set(dependency!, new Set())
        aliases.get(dependency!)!.add(name)
      }
    }
  }
  // Set iteration also visits each newly discovered alias.
  for (const key of keys) {
    for (const alias of aliases.get(key) ?? []) keys.add(alias)
  }
  const declarations = (values: TokenMap, previous?: TokenMap) =>
    [...keys]
      .flatMap((key) => {
        const name = key as keyof TokenMap
        if (previous && previous[name] === values[name]) return []
        return [`  ${name}: ${values[name] ?? "initial"};`]
      })
      .join("\n")
  const rules = (day: string, night: string) => {
    const selectors = schemeSelectors
    return (
      (day ? `${selectors.light}, ${selectors.system} {\n${day}\n}\n` : "") +
      (night
        ? `${selectors.dark} {\n${night}\n}\n@media (prefers-color-scheme: dark) {\n${selectors.system} {\n${night}\n}\n}\n`
        : "")
    )
  }
  const base = rules(declarations(light), declarations(dark))
  const retina = rules(declarations(dense, light), declarations(denseDark, dark))
  const media = retina ? `@media (min-resolution: 2dppx) {\n${retina}}\n` : ""
  return `@scope (${owner}) to ([data-design-system]) {\n@layer base {\n${base}${media}}\n}\n`
}

export function compileProfile(profile: ProfileConfig, defaults: TokenMap = {}) {
  const { id, tokens } = profile
  if (typeof id !== "string" || !/^[a-z][a-z0-9-]*$/.test(id)) throw new Error("Invalid profile ID")
  if (typeof profile.name !== "string" || !profile.name.trim())
    throw new Error("Expected a profile name")
  for (const key of Object.keys(profile))
    if (!["id", "name", "fonts", "tokens", "components"].includes(key))
      throw new Error(`Unknown profile field ${key}`)
  for (const [mode] of entries(tokens, "tokens"))
    if (!modes.some((m) => m === mode)) throw new Error(`Unknown token mode ${mode}`)
  const neutral = id === "neutral"
  // Re-evaluate aliases (including transitive ones) against this provider's
  // overrides, even for sparse profiles nested under a different provider.
  const scope = neutral ? ":where(:root, [data-design-system])" : `[data-design-system="${id}"]`
  let css = "/* Generated from JSON by scripts/profile-compiler.mts. */\n"
  if (neutral)
    css += `@layer base {
  :root { color-scheme: light; }
  ${system}:not(.light, .dark) { color-scheme: light dark; }
  .dark { color-scheme: dark; }
  .light { color-scheme: light; }
}\n`
  for (const mode of modes) {
    if (tokens[mode] === undefined) continue
    const declarations = entries(tokens[mode], mode).map(([key, value]) => {
      if (!/^--[\w-]+$/.test(key)) throw new Error(`Invalid token name ${key}`)
      if (["--leading-normal", "--ui-control-leading", "--ui-field-leading"].includes(key))
        throw new Error(`${id}: control text uses leading-normal, cannot override ${key}`)
      return `  ${key}: ${cssValue(value, key)};`
    })
    if (!declarations.length) continue
    const dark = mode === "dark" || mode === "retinaDark"
    // A bare selector in @scope only targets descendants. Include a provider
    // on the scheme boundary itself without increasing selector specificity.
    const selector = dark ? `:where(:scope)${scope}, ${scope}` : scope
    const rule = `${selector} {\n${declarations.join("\n")}\n}\n`
    const content = dark
      ? `@scope ${darkScope} {\n${rule}}\n@media (prefers-color-scheme: dark) {\n@scope ${systemScope} {\n${rule}}\n}\n`
      : rule
    const layer = `@layer base {\n${content}}\n`
    css += mode.startsWith("retina") ? `@media (min-resolution: 2dppx) {\n${layer}}\n` : layer
  }
  return css + nestedSchemes(profile, defaults) + componentRules(profile)
}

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
    // Neutral applies without an attribute, including explicit neutral roots.
    // Exclude descendants of named profiles, even inside a neutral document.
    if (profile.id === "neutral") {
      const first = selectors.findIndex((selector) => !selector.startsWith("@"))
      selectors[first] =
        `:is(${selectors[first]!.replace(/^&\s+/, "")}):not([data-design-system]:not([data-design-system="neutral"]) *)`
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
  return `@layer components {\n${profile.id === "neutral" ? body : `[data-design-system="${profile.id}"] {\n${body}\n}`}\n}\n`
}

export function compileProfile(profile: ProfileConfig) {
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
  const scope = neutral ? ":root" : `[data-design-system="${id}"]`
  let css = "/* Generated from JSON by scripts/profile-compiler.mts. */\n"
  if (neutral)
    css +=
      "@layer base { :root { color-scheme: light; } .dark { color-scheme: dark; } .light { color-scheme: light; } }\n"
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
    const layer = `@layer base {\n${scope}${dark ? ".dark" : ""} {\n${declarations.join("\n")}\n}\n}\n`
    css += mode.startsWith("retina") ? `@media (min-resolution: 2dppx) {\n${layer}}\n` : layer
  }
  return css + componentRules(profile)
}

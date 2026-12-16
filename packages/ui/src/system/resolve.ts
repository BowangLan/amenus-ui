import { assertValidProfile } from "#system/schema"
import type { Profile, FontSpec, ShadowLayer } from "./types.js"

type Resolved<T> = T extends
  | string
  | number
  | readonly unknown[]
  | FontSpec
  | { light: unknown }
  | { "1x": unknown }
  | { mix: unknown }
  | { alpha: unknown }
  | { calc: unknown }
  ? string
  : { readonly [K in keyof T]: K extends "mode" | "layout" | "alignment" ? T[K] : Resolved<T[K]> }
export type ResolvedTokens = Resolved<
  Omit<Profile, "$schema" | "version" | "name" | "fonts" | "id" | "defs">
>

function quadrant(profile: Profile, scheme: "light" | "dark", dpi: "1x" | "2x"): ResolvedTokens {
  const cache = new Map<string, string>()
  function css(value: unknown): string {
    if (typeof value === "number") return String(value)
    if (typeof value === "string") {
      if (!value.startsWith("{")) return value
      const cached = cache.get(value)
      if (cached !== undefined) return cached
      const target = value
        .slice(1, -1)
        .split(".")
        .reduce<unknown>((node, key) => (node as Record<string, unknown>)[key], profile)
      const result = css(target)
      cache.set(value, result)
      return result
    }
    if (Array.isArray(value)) {
      if (typeof value[0] === "string")
        return value
          .map((family) => (/^[a-zA-Z_-][\w-]*$/.test(family) ? family : JSON.stringify(family)))
          .join(", ")
      return value
        .map((layer: ShadowLayer) =>
          [
            ...(layer.inset ? ["inset"] : []),
            css(layer.x),
            css(layer.y),
            css(layer.blur),
            ...(layer.spread === undefined ? [] : [css(layer.spread)]),
            css(layer.color),
          ].join(" "),
        )
        .join(", ")
    }
    const node = value as Record<string, unknown>
    if (scheme in node) return css(node[scheme])
    if (dpi in node) return css(node[dpi])
    if ("mix" in node || "alpha" in node) {
      const args = (node.mix ?? node.alpha) as unknown[]
      const pct = Number((Number(args.at(-1)) * 100).toFixed(12))
      return `color-mix(in oklab, ${css(args[0])} ${pct}%, ${"mix" in node ? css(args[1]) : "transparent"})`
    }
    if ("calc" in node) {
      const expression = node.calc as Record<string, unknown>
      const operand = (x: unknown) => css(x).replace(/^calc\(/, "(")
      return `calc(${operand(expression.left)} ${expression.op} ${operand(expression.right)})`
    }
    return `${css(node.weight)} ${css(node.size)}/${css(node.lineHeight)} ${css(node.family)}`
  }
  function walk(value: unknown): unknown {
    if (
      !value ||
      typeof value !== "object" ||
      Array.isArray(value) ||
      ["light", "1x", "mix", "alpha", "calc", "family"].some((key) => Object.hasOwn(value, key))
    )
      return css(value)
    return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, walk(item)]))
  }
  const {
    color,
    intent,
    typography,
    spacing,
    radius,
    shadow,
    motion,
    interaction,
    control,
    components,
  } = profile
  return walk({
    color,
    intent,
    typography,
    spacing,
    radius,
    shadow,
    motion,
    interaction,
    control,
    components,
  }) as ResolvedTokens
}

export function resolveProfile(profile: Profile, validate = true) {
  if (validate) assertValidProfile(profile)
  return {
    light: { "1x": quadrant(profile, "light", "1x"), "2x": quadrant(profile, "light", "2x") },
    dark: { "1x": quadrant(profile, "dark", "1x"), "2x": quadrant(profile, "dark", "2x") },
  }
}

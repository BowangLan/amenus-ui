/** Trusted recipe source. Profile data can supply values, never selectors or property names. */
export type Declaration = readonly [property: `--${string}` | Lowercase<string>, value: string]

export type Rule = {
  selector: string
  media?: string
  container?: string
  supports?: string
  scope?: string
  layer?: "states"
  declarations: readonly Declaration[]
}

type Keyframes = { name: string; frames: readonly Rule[] }

export const token = <const Name extends `--${string}`>(name: Name) => `var(${name})` as const

type Paint = readonly Declaration[]
type Slot = { selector: string; base: Paint }
type Variant<Slots extends Record<string, Slot>> = {
  slot: keyof Slots & string
  attribute: `data-${string}`
  options: Record<string, Paint>
}

export function defineRecipe<
  const Slots extends Record<string, Slot>,
  const Variants extends Record<string, Variant<Slots>>,
>(recipe: {
  slots: Slots
  variants: Variants
  defaults: { [Key in keyof Variants]?: keyof Variants[Key]["options"] & string }
  states?: readonly Rule[]
  keyframes?: readonly Keyframes[]
}) {
  return recipe
}

export type RecipeVariants<Recipe extends { variants: Record<string, { options: object }> }> = {
  [Key in keyof Recipe["variants"]]?: (keyof Recipe["variants"][Key]["options"] & string) | null
}

export function renderRule({ selector, declarations, media, scope, container, supports }: Rule) {
  const rule = `${selector} {\n${declarations.map(([property, value]) => `  ${property}: ${value};`).join("\n")}\n}`
  const scoped = scope ? `@scope ${scope} {\n${rule}\n}` : rule
  const contained = container ? `@container ${container} {\n${scoped}\n}` : scoped
  const supported = supports ? `@supports ${supports} {\n${contained}\n}` : contained
  return media ? `@media ${media} {\n${supported}\n}` : supported
}

export function renderRecipe(
  recipe: {
    slots: Record<string, Slot>
    variants: Record<string, Variant<Record<string, Slot>>>
    defaults: Record<string, string | undefined>
    states?: readonly Rule[]
    keyframes?: readonly Keyframes[]
  },
  layer: "components" | "states" = "components",
) {
  if (layer === "states")
    return (recipe.states ?? [])
      .filter((rule) => rule.layer === layer)
      .map(renderRule)
      .join("\n")
  const rules: Rule[] = Object.values(recipe.slots).map(({ selector, base }) => ({
    selector,
    declarations: base,
  }))
  for (const { slot, attribute, options } of Object.values(recipe.variants)) {
    const target = recipe.slots[slot]
    if (!target) throw new TypeError(`Unknown recipe slot: ${slot}`)
    for (const [option, declarations] of Object.entries(options)) {
      rules.push({
        selector: `${target.selector}[${attribute}="${option}"]`,
        declarations,
      })
    }
  }
  rules.push(...(recipe.states ?? []).filter((rule) => !rule.layer))
  return [
    ...rules.map(renderRule),
    ...(recipe.keyframes ?? []).map(
      ({ name, frames }) => `@keyframes ${name} {\n${frames.map(renderRule).join("\n")}\n}`,
    ),
  ].join("\n")
}

/** A shared rule can preserve native CSS nesting without expanding selectors. */
export type RuleTree =
  | (Rule & { children?: readonly RuleTree[] })
  | { condition: `@media ${string}` | `@supports ${string}`; rules: readonly RuleTree[] }

export function renderRuleTree(node: RuleTree): string {
  if ("condition" in node)
    return `${node.condition} {\n${node.rules.map(renderRuleTree).join("\n")}\n}`
  if (!node.children?.length) return renderRule(node)
  return `${node.selector} {\n${node.declarations.map(([property, value]) => `  ${property}: ${value};`).join("\n")}\n${node.children.map(renderRuleTree).join("\n")}\n}`
}

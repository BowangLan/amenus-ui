import type { SystemMap } from "../../index-system-map.ts"

export function inventory(data: SystemMap) {
  const { roles, themeValues, recipes, helpers, blocks } = data.impact
  const sources = [...Object.values(data.components), ...Object.values(blocks)]
  return {
    Tokens: data.tokens,
    "Profile roles": roles,
    "Theme aliases": Object.keys(themeValues),
    Recipes: [...new Set([...Object.keys(recipes), ...sources.flatMap((source) => source.hooks)])],
    Foundation: Object.keys(helpers),
    Components: Object.keys(data.components),
  }
}

export function profileTokens(data: SystemMap, profile: string, dark: boolean, scale: number) {
  const { values, darkValues } = data.impact
  return {
    ...(!data.profileSources[profile] && values.neutral),
    ...values[profile],
    ...(dark && darkValues[profile]),
    ...(scale >= 2 && data.impact.retina[profile]),
    ...(scale >= 2 && dark && data.impact.retinaDark[profile]),
  }
}

// Reverse the source references once per profile. Breadth-first traversal gives
// one short explanation per consumer, even for cyclic aliases and imports.
export function createImpactGraph(data: SystemMap, profile: string, dark: boolean, scale = 1) {
  const { themeValues, globalRefs, recipes, helpers, blocks, docs, previews } = data.impact
  const properties = { ...themeValues, ...profileTokens(data, profile, dark, scale) }
  // A scoped role can have several declarations depending on the variant.
  const scoped: Record<string, string[]> = {}
  for (const system of new Set(data.profileSources[profile] ? [profile] : [profile, "neutral"])) {
    for (const [name, choices] of Object.entries(data.impact.scopedValues[system] ?? {})) {
      if (!(name in properties)) (scoped[name] ??= []).push(...choices)
    }
  }
  const inputs = new Map<string, Set<string>>()
  const consumers = new Map<string, Set<string>>()
  function add(target: string, refs: string[]) {
    for (const ref of refs) {
      if (!inputs.has(target)) inputs.set(target, new Set())
      inputs.get(target)!.add(ref)
      if (!consumers.has(ref)) consumers.set(ref, new Set())
      consumers.get(ref)!.add(target)
    }
  }
  for (const [name, value] of Object.entries(properties)) add(name, value.match(/--[\w-]+/g) ?? [])
  if (data.profileSources[profile]) {
    const dependencies = data.profileDependenciesByProfile?.[profile] ?? data.profileDependencies
    for (const [name, refs] of Object.entries(dependencies ?? {})) add(name, refs)
  }
  for (const [name, choices] of Object.entries(scoped))
    add(name, choices.join(" ").match(/--[\w-]+/g) ?? [])
  for (const [name, refs] of Object.entries({ ...recipes, ...helpers })) add(name, refs)
  add("Base styles", globalRefs)
  function connect(id: string, source: SystemMap["components"][string]) {
    add(id, [
      ...source.direct,
      ...source.hooks,
      ...source.helpers,
      ...source.imports,
      "Base styles",
    ])
    if (source.refinements[profile]?.length) {
      const rule = profile + " styles for " + id
      add(rule, source.refinements[profile])
      add(id, [rule])
    }
  }
  for (const [id, source] of Object.entries({ ...data.components, ...docs })) connect(id, source)
  // The sidebar block and sidebar component share a slug, but have distinct dependencies.
  for (const [id, source] of Object.entries(blocks)) connect(id + " block", source)
  for (const [id, source] of Object.entries(previews)) connect(id + " preview", source)
  function walk(item: string, edges: Map<string, Set<string>>) {
    const paths = new Map<string, string[]>([[item, [item]]])
    for (const [name, path] of paths) {
      for (const target of edges.get(name) ?? []) {
        if (!paths.has(target)) paths.set(target, [...path, target])
      }
    }
    return paths
  }
  function trace(item: string) {
    const paths = walk(item, consumers)
    const upstream = walk(item, inputs)
    const valuePaths = (routes: Map<string, string[]>) =>
      [...routes]
        .filter(([name]) => name !== item && name.startsWith("--"))
        .map(([id, path]) => ({ id, path }))
    function matches(group: object, includePreviews = false) {
      return Object.keys(group).flatMap((id) => {
        const path =
          paths.get(group === blocks ? id + " block" : id) ??
          (includePreviews ? paths.get(id + " preview") : undefined)
        return path || item === "all" || (group === blocks && item === id)
          ? [{ id, path: path ?? [id] }]
          : []
      })
    }
    return {
      item,
      profile,
      scheme: dark ? "dark" : "light",
      declared: Object.hasOwn(properties, item) ? properties[item] : undefined,
      sources: valuePaths(upstream).map(({ id, path }) => ({ id, path: path.reverse() })),
      derived: valuePaths(paths),
      dependencies: [...paths.keys()].filter(
        (key) => key !== item && (/^(--|\.|\[)/.test(key) || Object.hasOwn(helpers, key)),
      ),
      components: matches(data.components, true),
      blocks: matches(blocks),
      docs: matches(docs),
    }
  }

  return { properties, scoped, trace }
}

export function traceImpact(
  data: SystemMap,
  item: string,
  profile: string,
  dark: boolean,
  scale = 1,
) {
  return createImpactGraph(data, profile, dark, scale).trace(item)
}

export function impactUrl(item: string, profile: string, dark: boolean, view?: string) {
  return (
    "/impact/" +
    encodeURIComponent(item) +
    "?" +
    new URLSearchParams({
      profile,
      scheme: dark ? "dark" : "light",
      ...(view && { view }),
    })
  )
}

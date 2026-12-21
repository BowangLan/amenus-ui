import systemMapData from "virtual:system-map"
import type { ComponentMeta } from "../../../../index-component-meta"
import { profileTokens } from "../../../lib/impact"
import {
  KNOWN_ROLES,
  KNOWN_TOKENS,
  POSITION_PROPERTIES,
  PROPERTY_CATEGORIES,
  cleanSelectorDisplay,
  extractActiveVarRefs,
  isColorString,
  matchRulesForElement,
  parsePx,
  traceVariableChain,
} from "./css-tracer"
import { computeContrastInfo, measureElementGeometry, resolvePartName } from "./geometry"
import { buildOverviewMetrics } from "./metrics"
import type { ElementInspection, LocalVarOverride, PropertyTrace } from "./types"

export function inspectElement(
  element: Element,
  canvasEl: Element,
  specimenRoot: Element,
  system: string,
  dark: boolean,
  meta?: ComponentMeta,
  zoom = 1,
): ElementInspection {
  const geometry = measureElementGeometry(element, canvasEl, specimenRoot, zoom)
  const computed = getComputedStyle(element)
  const dpr = typeof window !== "undefined" ? window.devicePixelRatio || 1 : 1
  const profileMap = {
    ...systemMapData.impact.themeValues,
    ...profileTokens(systemMapData, system, dark, dpr),
  }
  const neutralMap = {
    ...systemMapData.impact.themeValues,
    ...(!systemMapData.profileSources[system] &&
      profileTokens(systemMapData, "neutral", dark, dpr)),
  }

  // Collect scoped custom properties from ancestors up to specimenRoot (including live overrides on specimenRoot)
  const chainEls: Element[] = []
  let cur: Element | null = element
  while (cur && specimenRoot.contains(cur) && cur !== specimenRoot) {
    chainEls.unshift(cur)
    cur = cur.parentElement
  }

  const localVars = new Map<string, { value: string; selector: string; onSelf: boolean }>()
  if (specimenRoot instanceof HTMLElement) {
    for (let i = 0; i < specimenRoot.style.length; i++) {
      const prop = specimenRoot.style[i]!
      if (prop.startsWith("--") && !prop.startsWith("--tw-")) {
        localVars.set(prop, {
          value: specimenRoot.style.getPropertyValue(prop).trim(),
          selector: "live override",
          onSelf: false,
        })
      }
    }
  }
  for (const el of chainEls) {
    const isSelf = el === element
    const matched = matchRulesForElement(el)
    for (const rule of matched) {
      for (const decl of rule.declarations) {
        if (decl.prop.startsWith("--") && !decl.prop.startsWith("--tw-")) {
          localVars.set(decl.prop, {
            value: decl.value,
            selector: cleanSelectorDisplay(rule.selector),
            onSelf: isSelf,
          })
        }
      }
    }
    if (el instanceof HTMLElement) {
      for (let i = 0; i < el.style.length; i++) {
        const prop = el.style[i]!
        if (prop.startsWith("--") && !prop.startsWith("--tw-")) {
          localVars.set(prop, {
            value: el.style.getPropertyValue(prop).trim(),
            selector: "inline style",
            onSelf: isSelf,
          })
        }
      }
    }
  }

  // Match CSS declarations directly on the hovered element
  const selfRules = matchRulesForElement(element)
  const winningProp = new Map<string, { selector: string; value: string; important: boolean }>()

  for (const rule of selfRules) {
    for (const decl of rule.declarations) {
      if (decl.prop.startsWith("--")) continue
      const existing = winningProp.get(decl.prop)
      if (!existing || decl.important || !existing.important) {
        winningProp.set(decl.prop, {
          selector: cleanSelectorDisplay(rule.selector),
          value: decl.value,
          important: decl.important,
        })
      }
    }
  }

  const hasVisibleBorder =
    geometry.border.top > 0 ||
    geometry.border.right > 0 ||
    geometry.border.bottom > 0 ||
    geometry.border.left > 0
  const hasVisibleOutline = computed.outlineStyle !== "none" && parsePx(computed.outlineWidth) > 0

  const propertyTraces: PropertyTrace[] = []
  for (const [prop, info] of winningProp.entries()) {
    // Skip inactive universal reset rules (e.g. `* { margin: 0; padding: 0; border: 0 solid; border-color: var(--border); outline-color: ... }`)
    if (info.selector === "*") {
      if (prop === "outline-color" && !hasVisibleOutline) continue
      if (
        prop === "border-color" &&
        (!hasVisibleBorder || computed.borderTopColor === "rgba(0, 0, 0, 0)")
      ) {
        continue
      }
      if (/^0(?:px)?(?:\s+solid)?$/i.test(info.value.trim())) continue
    }
    if (prop === "outline-color" && !hasVisibleOutline) continue

    const refs = extractActiveVarRefs(info.value, computed)
    const computedVal = computed.getPropertyValue(prop).trim()
    if (refs.length === 0 && !POSITION_PROPERTIES.includes(prop)) {
      if (
        !computedVal ||
        computedVal === "0px" ||
        computedVal === "none" ||
        computedVal === "normal" ||
        computedVal === "auto" ||
        computedVal === "rgba(0, 0, 0, 0)"
      ) {
        continue
      }
      if (
        ![
          "height",
          "min-height",
          "width",
          "padding",
          "padding-inline",
          "padding-block",
          "padding-top",
          "padding-right",
          "padding-bottom",
          "padding-left",
          "gap",
          "row-gap",
          "column-gap",
          "border",
          "border-width",
          "background",
          "background-color",
          "background-image",
          "box-shadow",
          "border-radius",
          "font-size",
          "font-weight",
          "line-height",
        ].includes(prop)
      ) {
        continue
      }
    }

    const tokenChains = refs.map((ref) =>
      traceVariableChain(ref, element, computed, localVars, profileMap, neutralMap),
    )

    const isColor =
      prop !== "box-shadow" &&
      prop !== "background-image" &&
      (prop.includes("color") ||
        prop === "background" ||
        isColorString(computedVal) ||
        tokenChains.some((chain) => chain.some((step) => step.isColor)))

    propertyTraces.push({
      property: prop,
      category: PROPERTY_CATEGORIES[prop] ?? "Sizing",
      selector: info.selector,
      rawValue: info.value,
      computedValue: computedVal || info.value,
      isColor,
      tokens: tokenChains,
    })
  }

  const categoryOrder: Record<PropertyTrace["category"], number> = {
    Sizing: 0,
    Spacing: 1,
    Color: 2,
    "Radius & Border": 3,
    Typography: 4,
    Effects: 5,
  }
  propertyTraces.sort(
    (a, b) =>
      (b.tokens.length > 0 ? 1 : 0) - (a.tokens.length > 0 ? 1 : 0) ||
      categoryOrder[a.category] - categoryOrder[b.category] ||
      a.property.localeCompare(b.property),
  )

  const localOverrides: LocalVarOverride[] = []
  for (const [name, entry] of localVars.entries()) {
    if (!entry.onSelf) continue
    if (!name.startsWith("--ui-") && !KNOWN_TOKENS.has(name) && !KNOWN_ROLES.has(name)) continue
    const liveVal = computed.getPropertyValue(name).trim() || entry.value
    localOverrides.push({
      name,
      selector: entry.selector,
      declared: entry.value,
      computed: liveVal,
      isColor: isColorString(liveVal) || isColorString(entry.value),
      chain: traceVariableChain(name, element, computed, localVars, profileMap, neutralMap),
    })
  }

  const slot = element.getAttribute("data-slot") ?? element.getAttribute("data-sidebar")
  const classes = [...element.classList]
  const hooks = classes.filter((cls) => cls.startsWith("ui-")).map((cls) => `.${cls}`)

  const ancestors = chainEls.map((el) => {
    const elSlot = el.getAttribute("data-slot") ?? el.getAttribute("data-sidebar")
    const resolved = resolvePartName(el, meta)
    return {
      label: resolved ?? `<${el.tagName.toLowerCase()}>`,
      slot: elSlot,
      element: el,
    }
  })

  const metrics = buildOverviewMetrics(
    geometry,
    propertyTraces,
    selfRules,
    element,
    computed,
    localVars,
    profileMap,
    ancestors,
  )

  return {
    tagName: element.tagName.toLowerCase(),
    slot,
    partName: resolvePartName(element, meta),
    hooks,
    classes,
    geometry,
    contrast: computeContrastInfo(element),
    metrics,
    propertyTraces,
    localOverrides,
    ancestors,
  }
}

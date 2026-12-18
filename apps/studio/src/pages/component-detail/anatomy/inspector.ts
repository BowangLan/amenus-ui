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
  formatPx,
  isColorString,
  matchRulesForElement,
  parsePx,
  traceVariableChain,
} from "./css-tracer"
import { computeContrastInfo, measureElementGeometry, resolvePartName } from "./geometry"
import { buildOverviewMetrics, primaryTokenFromTrace } from "./metrics"
import type {
  AnatomyPartSpec,
  BoxRect,
  DiscoveredPart,
  ElementInspection,
  LocalVarOverride,
  PropertyTrace,
} from "./types"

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

function summarizePartSpecs(
  element: Element,
  canvasEl: Element,
  specimenRoot: Element,
  system: string,
  dark: boolean,
  meta?: ComponentMeta,
  zoom = 1,
): AnatomyPartSpec[] {
  const inspection = inspectElement(element, canvasEl, specimenRoot, system, dark, meta, zoom)
  const specs: AnatomyPartSpec[] = []
  const { geometry, propertyTraces } = inspection

  const fillTrace = propertyTraces.find(
    (t) =>
      (t.property === "background-color" || t.property === "background") && t.tokens.length > 0,
  )
  const textColorTrace = propertyTraces.find((t) => t.property === "color" && t.tokens.length > 0)
  const fontSizeTrace = propertyTraces.find((t) => t.property === "font-size")
  const radiusTrace = propertyTraces.find(
    (t) => t.property.includes("radius") && t.tokens.length > 0,
  )
  const spacingTrace = propertyTraces.find(
    (t) => (t.property.startsWith("padding") || t.property.includes("gap")) && t.tokens.length > 0,
  )
  const heightTrace = propertyTraces.find(
    (t) => (t.property === "height" || t.property === "min-height") && t.tokens.length > 0,
  )

  const fillStep = primaryTokenFromTrace(fillTrace)
  const textStep = primaryTokenFromTrace(textColorTrace)
  const heightStep = primaryTokenFromTrace(heightTrace)
  const radiusStep = primaryTokenFromTrace(radiusTrace)
  const spacingStep = primaryTokenFromTrace(spacingTrace)

  if (fillStep) {
    specs.push({
      label: "Fill",
      value: fillStep.token,
      token: fillStep.inImpact ? fillStep.token : undefined,
      isColor: true,
    })
  }
  if (textStep) {
    specs.push({
      label: "Text",
      value: textStep.token,
      token: textStep.inImpact ? textStep.token : undefined,
      isColor: true,
    })
  } else if (fontSizeTrace) {
    const fsStep = primaryTokenFromTrace(fontSizeTrace)
    specs.push({
      label: "Type",
      value: `${formatPx(parsePx(geometry.fontSize))}px / ${geometry.fontWeight}`,
      token: fsStep?.inImpact ? fsStep.token : undefined,
    })
  }
  if (heightStep) {
    specs.push({
      label: "Height",
      value: `${heightStep.token} (${formatPx(geometry.cssSize.height)}px)`,
      token: heightStep.inImpact ? heightStep.token : undefined,
    })
  }
  if (radiusStep) {
    specs.push({
      label: "Radius",
      value: `${radiusStep.token} (${geometry.borderRadius})`,
      token: radiusStep.inImpact ? radiusStep.token : undefined,
    })
  }
  if (spacingStep) {
    specs.push({
      label: spacingTrace?.property.includes("gap") ? "Gap" : "Padding",
      value: spacingStep.token,
      token: spacingStep.inImpact ? spacingStep.token : undefined,
    })
  }

  if (specs.length === 0) {
    specs.push({
      label: "Size",
      value: `${formatPx(geometry.cssSize.width)} × ${formatPx(geometry.cssSize.height)} px`,
    })
  }

  return specs.slice(0, 3)
}

function inferPartKind(element: Element, slot: string | null): DiscoveredPart["kind"] {
  const tag = element.tagName.toLowerCase()
  if (tag === "svg") return "icon"
  if (
    slot &&
    /(title|description|label|error|caption|value|text|heading|shortcut|placeholder)/.test(slot)
  ) {
    return "text"
  }
  if (tag === "p" || tag === "span" || tag === "label" || tag === "input" || tag === "textarea") {
    return "text"
  }
  return "component"
}

export function discoverAnatomyParts(
  specimenRoot: Element,
  canvasEl: Element,
  system: string,
  dark: boolean,
  meta?: ComponentMeta,
  zoom = 1,
): DiscoveredPart[] {
  const safeZoom = zoom > 0 ? zoom : 1
  const canvasRect = canvasEl.getBoundingClientRect()
  const parts: DiscoveredPart[] = []
  const seenSlots = new Set<string>()
  const seenElements = new Set<Element>()

  function isVisible(el: Element): BoxRect | null {
    const cs = getComputedStyle(el)
    if (cs.display === "none" || cs.visibility === "hidden" || parsePx(cs.opacity) === 0) {
      return null
    }
    const r = el.getBoundingClientRect()
    if (r.width < 2 || r.height < 2) return null
    // Skip sr-only elements
    if (r.width <= 1.5 && r.height <= 1.5) return null
    return {
      x: r.left - canvasRect.left,
      y: r.top - canvasRect.top,
      width: r.width,
      height: r.height,
    }
  }

  // Pass 1: Collect distinct visible elements with data-slot or data-sidebar
  const slotted = specimenRoot.querySelectorAll("[data-slot], [data-sidebar]")
  for (const el of slotted) {
    if (parts.length >= 10) break
    const slot = el.getAttribute("data-slot") ?? el.getAttribute("data-sidebar")
    if (!slot || seenSlots.has(slot)) continue
    const rect = isVisible(el)
    if (!rect) continue
    seenSlots.add(slot)
    seenElements.add(el)

    const metaPart = meta?.parts.find((p) => p.slots.includes(slot))
    const hooks = [...el.classList].filter((c) => c.startsWith("ui-")).map((c) => `.${c}`)
    parts.push({
      id: `slot-${slot}`,
      index: parts.length + 1,
      element: el,
      name: metaPart?.name ?? resolvePartName(el, meta) ?? slot,
      kind: inferPartKind(el, slot),
      slot,
      hooks,
      rect,
      specs: summarizePartSpecs(el, canvasEl, specimenRoot, system, dark, meta, safeZoom),
      metaPart,
    })
  }

  // Pass 2: If fewer than 7 parts, also surface key visible icons (<svg>) inside the component
  if (parts.length < 7) {
    const svgs = specimenRoot.querySelectorAll("svg")
    let iconCount = 0
    for (const svg of svgs) {
      if (parts.length >= 9 || iconCount >= 2) break
      if (seenElements.has(svg)) continue
      const rect = isVisible(svg)
      if (!rect || rect.width / safeZoom > 48) continue
      seenElements.add(svg)
      iconCount++
      parts.push({
        id: `icon-${iconCount}`,
        index: parts.length + 1,
        element: svg,
        name: iconCount === 1 ? "Icon" : `Icon ${iconCount}`,
        kind: "icon",
        slot: null,
        hooks: [],
        rect,
        specs: [
          {
            label: "Size",
            value: `${formatPx(rect.width / safeZoom)} × ${formatPx(rect.height / safeZoom)} px`,
          },
        ],
      })
    }
  }

  // Pass 3: Fallback if component has no data-slot at all (e.g., DirectionProvider wrapper)
  if (parts.length === 0) {
    const firstChild = specimenRoot.firstElementChild
    if (firstChild) {
      const rect = isVisible(firstChild)
      if (rect) {
        parts.push({
          id: "root-0",
          index: 1,
          element: firstChild,
          name:
            meta?.parts.find((p) => p.kind === "component")?.name ??
            firstChild.tagName.toLowerCase(),
          kind: "component",
          slot: null,
          hooks: [...firstChild.classList].filter((c) => c.startsWith("ui-")).map((c) => `.${c}`),
          rect,
          specs: summarizePartSpecs(
            firstChild,
            canvasEl,
            specimenRoot,
            system,
            dark,
            meta,
            safeZoom,
          ),
        })
      }
    }
  }

  return parts
}

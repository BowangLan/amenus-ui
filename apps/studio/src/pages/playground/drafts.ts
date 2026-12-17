// Keep edits on the document across Studio routes, including portaled content.
// The selector makes profile and scheme changes work without a React subscription.
export type Overrides = Record<string, string>
const key = "amenus.playground.v1"
let drafts = new Map<string, Overrides>()
let style: HTMLStyleElement | undefined

export function selectorFor(profile: string, dark: boolean) {
  return `:root[data-design-system="${profile}"]${dark ? ".dark" : ":not(.dark)"}`
}

export function playgroundDrafts() {
  return drafts
}

function renderDrafts() {
  style?.remove()
  if (!drafts.size) return
  style = document.createElement("style")
  document.head.append(style)
  const sheet = style.sheet!
  for (const [selector, draft] of drafts) {
    const index = sheet.insertRule(selector + " {}")
    const rule = sheet.cssRules[index] as CSSStyleRule
    for (const [name, value] of Object.entries(draft)) rule.style.setProperty(name, value)
  }
}

export function saveDraft(selector: string, draft: Overrides) {
  drafts = new Map(drafts)
  if (Object.keys(draft).length) drafts.set(selector, draft)
  else drafts.delete(selector)
  renderDrafts()
  try {
    if (drafts.size) sessionStorage.setItem(key, JSON.stringify([...drafts]))
    else sessionStorage.removeItem(key)
  } catch {
    // Embedded previews can disable storage. Navigation still keeps live edits.
  }
  return drafts
}

export function restorePlayground() {
  try {
    const saved = sessionStorage.getItem(key)
    if (!saved) return
    for (const [selector, draft] of JSON.parse(saved)) {
      if (!/^:root\[data-design-system="[a-z0-9-]+"\](?:\.dark|:not\(\.dark\))$/.test(selector))
        continue
      if (
        Object.entries(draft).every(
          ([name, value]) => /^--[\w-]+$/.test(name) && typeof value === "string",
        )
      )
        drafts.set(selector, draft)
    }
    renderDrafts()
  } catch {
    // Ignore unreadable saved sessions.
  }
}

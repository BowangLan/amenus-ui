export const systems = {
  linear: "Linear",
  chatgpt: "ChatGPT",
  notion: "Notion",
  luma: "Luma",
  cult: "Cult UI",
}
const storageKey = "amenus.designSystem"

export function restoreDesignSystem() {
  try {
    const saved = localStorage.getItem(storageKey)
    if (saved && Object.hasOwn(systems, saved))
      document.documentElement.dataset.designSystem = saved
  } catch {
    // Storage can be unavailable in embedded previews.
  }
}

export function applyDesignSystem(system: string) {
  document.documentElement.dataset.designSystem = system
  try {
    localStorage.setItem(storageKey, system)
  } catch {
    // The selected profile still applies for this session.
  }
}

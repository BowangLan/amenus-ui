import profiles from "virtual:profiles"

export const systems: Record<string, string> = { neutral: "Neutral base", ...profiles }
const storageKey = "amenus.designSystem"

export function restoreDesignSystem() {
  document.documentElement.dataset.designSystem = "neutral"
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

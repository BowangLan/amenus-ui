import profiles, { loadProfileFonts } from "virtual:profiles"

export const systems: Record<string, string> = { neutral: "Neutral base", ...profiles }
const storageKey = "amenus.designSystem"

function ensureFullStylesheet() {
  if (typeof document === "undefined") return
  const link = document.getElementById("studio-full-css") as HTMLLinkElement | null
  if (link && link.media !== "all") link.media = "all"
}

export function ensureProfileAssets(system: string) {
  if (system !== "neutral") ensureFullStylesheet()
  loadProfileFonts(system)
}

export function restoreDesignSystem() {
  document.documentElement.dataset.designSystem = "neutral"
  try {
    const saved = localStorage.getItem(storageKey)
    if (saved && Object.hasOwn(systems, saved))
      document.documentElement.dataset.designSystem = saved
  } catch {
    // Storage can be unavailable in embedded previews.
  }
  ensureProfileAssets(document.documentElement.dataset.designSystem ?? "neutral")
}

export function applyDesignSystem(system: string) {
  if (!Object.hasOwn(systems, system)) throw new TypeError("Unknown design system: " + system)
  ensureProfileAssets(system)
  document.documentElement.dataset.designSystem = system
  try {
    localStorage.setItem(storageKey, system)
  } catch {
    // The selected profile still applies for this session.
  }
}

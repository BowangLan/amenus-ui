import { StrictMode } from "react"
import { createRoot } from "react-dom/client"

import { App } from "./app"
import { restoreDesignSystem, systems } from "./components/showcase/design-systems"
import "./index.css"

restoreDesignSystem()
// Deep links from an impact review should not overwrite the saved catalog preference.
const params = new URLSearchParams(location.search)
const profile = params.get("profile")
if (profile && (profile === "neutral" || Object.hasOwn(systems, profile))) {
  document.documentElement.dataset.designSystem = profile
}
const scheme = params.get("scheme")
if (scheme === "light" || scheme === "dark")
  document.documentElement.classList.toggle("dark", scheme === "dark")

const root = document.getElementById("root")
if (!root) throw new Error("Missing app root")

createRoot(root).render(
  <StrictMode>
    <App />
  </StrictMode>,
)

import { StrictMode } from "react"
import { createRoot } from "react-dom/client"

import { App } from "./app"
import { restoreDesignSystem } from "./components/showcase/design-systems"
import "./index.css"

restoreDesignSystem()

const root = document.getElementById("root")
if (!root) throw new Error("Missing app root")

createRoot(root).render(
  <StrictMode>
    <App />
  </StrictMode>,
)

import type { ComponentType } from "react"
import { getItemById } from "./index"

const previews = import.meta.glob<ComponentType>("../../../../../packages/ui/src/blocks/*.tsx", {
  eager: true,
  import: "default",
})
const sources = import.meta.glob<string>("../../../../../packages/ui/src/blocks/*.tsx", {
  eager: true,
  query: "?raw",
  import: "default",
})

// Set the reading order independently of the file names.
const order = [
  "workspace-sidebar",
  "contribution-history",
  "savings-goal",
  "team-access",
  "palette-browser",
  "launch-checklist",
  "notification-settings",
  "team-chat",
  "invoice-history",
  "file-browser",
  "note-editor",
  "device-pairing",
  "build-monitor",
  "workspace-setup",
  "city-picker",
  "help-center",
]

export const blocks = Object.entries(previews)
  .map(([path, Preview]) => {
    const source = sources[path]!
    const id = path
      .split("/")
      .pop()!
      .replace(/\.tsx$/, "")
    const title = id.charAt(0).toUpperCase() + id.slice(1).replaceAll("-", " ")
    const imports = Array.from(
      source.matchAll(/from\s+["']@amenus\/ui\/components\/([\w-]+)["']/g),
      (match) => match[1]!,
    )
    const components = [...new Set(imports)].sort().map((name) => {
      const item = getItemById(name)
      if (!item) throw new Error("Missing component preview for " + name + " in " + id)
      return item
    })
    return { id, title, Preview, source, components }
  })
  .sort((a, b) => order.indexOf(a.id) - order.indexOf(b.id))

export type Block = (typeof blocks)[number]

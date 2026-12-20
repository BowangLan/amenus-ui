import { execFileSync } from "node:child_process"
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs"
import { join } from "node:path"
import { generateProfileStyles } from "./profiles.mts"
import { statusBadgeRecipe } from "../packages/ui/src/system/recipes/status-badge.ts"

const registry = JSON.parse(readFileSync("registry.json", "utf8"))
const core = registry.items.find((item) => item.name === "amenus-core")
for (const { id } of generateProfileStyles()) {
  const path = `profiles/${id}/profile.generated.css`
  core.files.push({
    path: `packages/ui/src/styles/${path}`,
    type: "registry:file",
    target: `styles/amenus/${path}`,
  })
}

const dir = mkdtempSync("node_modules/.registry-")
try {
  // Registry installs copy components, not the workspace recipe compiler. Project
  // this recipe's public contract from the same definition that generates its CSS.
  const badge = registry.items.find((item) => item.name === "status-badge")
  const source = badge.files[0]
  const definitions = Object.keys(statusBadgeRecipe.variants.tone.options).map((key) =>
    JSON.stringify(key),
  )
  const component = readFileSync(source.path, "utf8")
    .replace(/^import .*"@amenus\/ui\/system\/recipes\/.*"\n/gm, "")
    .replace(
      "RecipeVariants<typeof statusBadgeRecipe>",
      `{ tone?: ${definitions.join(" | ")} | null }`,
    )
    .replace("statusBadgeRecipe.defaults.tone", JSON.stringify(statusBadgeRecipe.defaults.tone))
  source.path = join(dir, "status-badge.tsx")
  writeFileSync(source.path, component)
  const file = join(dir, "registry.json")
  writeFileSync(file, JSON.stringify(registry))
  execFileSync("shadcn", ["build", file, "--output", "apps/studio/public/r"], { stdio: "inherit" })
} finally {
  rmSync(dir, { recursive: true, force: true })
}

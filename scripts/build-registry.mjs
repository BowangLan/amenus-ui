import { execFileSync } from "node:child_process"
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs"
import { join } from "node:path"
import { generateProfileStyles } from "./profiles.mts"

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
  const file = join(dir, "registry.json")
  writeFileSync(file, JSON.stringify(registry))
  execFileSync("shadcn", ["build", file, "--output", "apps/studio/public/r"], { stdio: "inherit" })
} finally {
  rmSync(dir, { recursive: true, force: true })
}

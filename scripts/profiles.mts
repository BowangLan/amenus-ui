import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs"
import { join } from "node:path"
import { fileURLToPath } from "node:url"

import { renderRecipeStyles } from "../packages/ui/src/system/recipes/index.ts"
import { discoverJsonProfiles, renderJsonProfileStyles } from "./json-profiles.mts"

const stylesDir = fileURLToPath(new URL("../packages/ui/src/styles/", import.meta.url))
export const profilesDir = join(stylesDir, "profiles")

export function discoverProfiles() {
  return discoverJsonProfiles().filter(({ id }) => id !== "neutral")
}

function writeStyle(file: string, css: string) {
  if (!existsSync(file) || readFileSync(file, "utf8") !== css) writeFileSync(file, css)
}

// Studio, registry and CSS consumers use the same translator as DesignSystem.
export function generateProfileStyles() {
  const translated = renderJsonProfileStyles()
  writeStyle(join(stylesDir, "component-recipes.generated.css"), renderRecipeStyles())
  writeStyle(join(stylesDir, "base.generated.css"), translated.base)
  for (const { profile, css } of translated.profiles) {
    const dir = join(profilesDir, profile.id)
    mkdirSync(dir, { recursive: true })
    writeStyle(join(dir, "profile.generated.css"), css)
  }
  const profiles = translated.profiles.map(({ profile }) => profile)
  writeStyle(
    join(stylesDir, "profiles.generated.css"),
    "/* Generated from installed JSON profiles. */\n" +
      profiles.map(({ id }) => `@import "./profiles/${id}/profile.generated.css";\n`).join(""),
  )
  return profiles
}

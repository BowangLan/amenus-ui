import { existsSync, readFileSync, readdirSync, writeFileSync } from "node:fs"
import { join } from "node:path"
import { fileURLToPath } from "node:url"

import { compileProfile, type ProfileConfig } from "./profile-compiler.mts"

const stylesDir = fileURLToPath(new URL("../packages/ui/src/styles/", import.meta.url))
export const profilesDir = join(stylesDir, "profiles")

export const neutralFile = join(stylesDir, "neutral.json")

export function discoverProfiles(): ProfileConfig[] {
  if (!existsSync(profilesDir)) return []
  return readdirSync(profilesDir, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name)
    .sort()
    .map((id) => {
      const file = join(profilesDir, id, "profile.json")
      const profile: ProfileConfig = JSON.parse(readFileSync(file, "utf8"))
      if (id === "neutral" || profile?.id !== id || !/^[a-z][a-z0-9-]*$/.test(id))
        throw new Error(`Invalid profile ID in ${file}`)
      if (typeof profile.name !== "string" || !profile.name.trim())
        throw new Error(`Expected a display name in ${file}`)
      if (profile.fonts !== undefined && !Array.isArray(profile.fonts))
        throw new Error(`Expected an array of font IDs in ${file}`)
      for (const font of profile.fonts ?? []) {
        if (
          typeof font !== "string" ||
          !/^[a-z][a-z0-9-]*$/.test(font) ||
          !existsSync(join(stylesDir, "fonts", font + ".css"))
        )
          throw new Error(`Unknown font "${font}" in ${file}`)
      }
      return profile
    })
}

function writeStyle(file: string, css: string) {
  if (!existsSync(file) || readFileSync(file, "utf8") !== css) writeFileSync(file, css)
}

export function generateBase() {
  const neutral: ProfileConfig = JSON.parse(readFileSync(neutralFile, "utf8"))
  if (neutral.id !== "neutral") throw new Error("Expected neutral base")
  const css = compileProfile(neutral)
  writeStyle(join(stylesDir, "base.generated.css"), css)
  return css
}

export function generateProfile(profile: ProfileConfig) {
  const neutral: ProfileConfig = JSON.parse(readFileSync(neutralFile, "utf8"))
  const css = compileProfile(profile, neutral.tokens.standard)
  writeStyle(join(profilesDir, profile.id, "profile.generated.css"), css)
  return css
}

// Ordinary CSS consumers need neither a JS runtime nor a Vite plugin.
export function generateProfileStyles() {
  generateBase()
  const profiles = discoverProfiles()
  for (const profile of profiles) generateProfile(profile)
  const css =
    "/* Generated from installed profiles. */\n" +
    profiles.map(({ id }) => `@import "./profiles/${id}/profile.generated.css";\n`).join("")
  writeStyle(join(stylesDir, "profiles.generated.css"), css)
  return profiles
}

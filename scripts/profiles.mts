import { existsSync, readFileSync, readdirSync, writeFileSync } from "node:fs"
import { join } from "node:path"
import { fileURLToPath } from "node:url"

const stylesDir = fileURLToPath(new URL("../packages/ui/src/styles/", import.meta.url))
export const profilesDir = join(stylesDir, "profiles")

type Profile = { id: string; name: string; fonts?: string[] }

export function discoverProfiles(): Profile[] {
  if (!existsSync(profilesDir)) return []
  return readdirSync(profilesDir, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name)
    .sort()
    .map((id) => {
      const file = join(profilesDir, id, "profile.json")
      const profile: Profile = JSON.parse(readFileSync(file, "utf8"))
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

// Keep the public CSS entry usable by ordinary CSS consumers without a Vite plugin.
export function generateProfileStyles() {
  const profiles = discoverProfiles()
  const file = join(stylesDir, "profiles.generated.css")
  const css =
    "/* Generated from installed profiles. */\n" +
    profiles.map(({ id }) => `@import "./profiles/${id}/profile.css";\n`).join("")
  if (!existsSync(file) || readFileSync(file, "utf8") !== css) writeFileSync(file, css)
  return profiles
}

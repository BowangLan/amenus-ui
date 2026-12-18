import { existsSync, readFileSync, readdirSync } from "node:fs"
import { join } from "node:path"
import { fileURLToPath } from "node:url"

import { assertValidProfile } from "../packages/ui/src/system/schema.ts"
import { translateProfile } from "../packages/ui/src/system/translate.ts"
import type { Profile } from "../packages/ui/src/system/types.ts"

export const jsonProfilesDir = fileURLToPath(
  new URL("../packages/ui/src/system/profiles/", import.meta.url),
)
const fontsDir = fileURLToPath(new URL("../packages/ui/src/styles/fonts/", import.meta.url))

export function discoverJsonProfiles(): Profile[] {
  return readdirSync(jsonProfilesDir)
    .filter((file) => file.endsWith(".json"))
    .sort()
    .map((file) => {
      const profile: unknown = JSON.parse(readFileSync(join(jsonProfilesDir, file), "utf8"))
      assertValidProfile(profile)
      if (file !== profile.id + ".json") throw new Error(`Profile ID does not match ${file}`)
      for (const font of profile.fonts) {
        if (!/^[a-z][a-z0-9-]*$/.test(font) || !existsSync(join(fontsDir, font + ".css")))
          throw new Error(`Unknown font "${font}" in ${file}`)
      }
      return profile
    })
}

export function renderJsonProfileStyles(expectedIds?: readonly string[]) {
  const profiles = discoverJsonProfiles()
  const byId = new Map(profiles.map((profile) => [profile.id, profile]))
  const namedIds = expectedIds ?? profiles.filter(({ id }) => id !== "neutral").map(({ id }) => id)
  const expected = new Set(["neutral", ...namedIds])
  const missing = [...expected].filter((id) => !byId.has(id))
  const extra = profiles.map(({ id }) => id).filter((id) => !expected.has(id))
  if (missing.length || extra.length)
    throw new Error(
      `JSON profile catalog mismatch; missing: ${missing.join(", ") || "none"}; extra: ${extra.join(", ") || "none"}`,
    )
  const neutral = byId.get("neutral")!
  const render = (profile: Profile) =>
    translateProfile(profile, { scope: profile.id, documentRoot: true })
  return {
    base: translateProfile(neutral, { unscopedRoot: true }) + render(neutral),
    profiles: namedIds.map((id) => {
      const profile = byId.get(id)!
      return { profile, css: render(profile) }
    }),
  }
}

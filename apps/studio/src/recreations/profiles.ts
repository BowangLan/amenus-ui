import { assertValidProfile, type Profile } from "@amenus/ui/system"

export const recreationProfiles = new Map<string, Profile>()

for (const profile of Object.values(
  import.meta.glob("../../../../packages/ui/src/system/profiles/*.json", {
    eager: true,
    import: "default",
  }),
)) {
  assertValidProfile(profile)
  recreationProfiles.set(profile.id, profile)
}

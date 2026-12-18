declare module "virtual:profiles" {
  const profiles: Record<string, string>
  export const profileEngine: "legacy" | "json"
  export function loadProfileFonts(id: string): void
  export default profiles
}

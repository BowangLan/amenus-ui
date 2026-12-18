declare module "virtual:profiles" {
  const profiles: Record<string, string>
  export function loadProfileFonts(id: string): void
  export default profiles
}

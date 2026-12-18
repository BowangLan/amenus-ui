import { createHash } from "node:crypto"
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  renameSync,
  rmSync,
} from "node:fs"
import { join, relative } from "node:path"
import { fileURLToPath } from "node:url"
import { build } from "vite"
import { generateProfileStyles } from "../../../scripts/profiles.mts"

const root = fileURLToPath(new URL("../", import.meta.url))
export const captures = join(root, "dist-impact")

// Include uncommitted and untracked source, not just HEAD. The generated profile
// entry must reflect discovery before hashing, just as it does during a build.
export function buildKey() {
  generateProfileStyles()
  const hash = createHash("sha256").update(
    [process.version, process.platform, process.arch].join("/"),
  )
  function add(path) {
    hash
      .update(path)
      .update("\0")
      .update(readFileSync(join(root, path)))
      .update("\0")
  }
  for (const dir of [
    "src",
    "../../packages/ui/src",
    "../../packages/foundation-docs/src",
    "../../packages/typescript-config",
  ]) {
    const files = readdirSync(join(root, dir), { recursive: true, withFileTypes: true })
      .filter((entry) => entry.isFile() || entry.isSymbolicLink())
      .map((entry) => relative(root, join(entry.parentPath, entry.name)))
      .sort()
    for (const path of files) add(path)
  }
  for (const path of [
    "index.html",
    "package.json",
    "tsconfig.json",
    "vite.config.ts",
    "ssr-plugin.ts",
    "index-catalog-meta.ts",
    "index-previews.ts",
    "index-component-meta.ts",
    "index-system-map.ts",
    "../../scripts/profiles.mts",
    "../../scripts/json-profiles.mts",
    "../../package.json",
    "../../pnpm-lock.yaml",
    "../../packages/ui/package.json",
    "../../packages/ui/tsconfig.json",
  ])
    add(path)
  for (const name of [".env", ".env.local", ".env.production", ".env.production.local"])
    if (existsSync(join(root, name))) add(name)
  for (const name of Object.keys(process.env)
    .filter((key) => key.startsWith("VITE_") || key === "AMENUS_PROFILE_ENGINE")
    .sort())
    hash.update(name + "=" + process.env[name] + "\0")
  return hash.digest("hex")
}

export async function verificationBuild() {
  const key = buildKey()
  const cache = join(captures, ".builds")
  const dist = join(cache, key)
  if (existsSync(join(dist, "index.html"))) {
    console.log("Reusing production build", key.slice(0, 12))
    return { key, dist }
  }
  mkdirSync(cache, { recursive: true })
  const temporary = mkdtempSync(join(cache, "tmp-"))
  try {
    console.log("Building production docs", key.slice(0, 12))
    await build({ root, logLevel: "error", build: { outDir: temporary, copyPublicDir: false } })
    if (buildKey() !== key)
      throw new Error("Build inputs changed during verification. Rerun with stable sources.")
    try {
      renameSync(temporary, dist)
    } catch (error) {
      if (!existsSync(join(dist, "index.html"))) throw error
    }
  } finally {
    rmSync(temporary, { recursive: true, force: true })
  }
  return { key, dist }
}

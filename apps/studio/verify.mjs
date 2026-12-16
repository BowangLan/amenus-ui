import assert from "node:assert/strict"
import { execFileSync } from "node:child_process"
import { fileURLToPath } from "node:url"
import { parseArgs } from "node:util"
import { indexSources } from "./index-system-map.ts"
import { capture } from "./tests/capture-impact.mjs"
import { checkCatalog } from "./tests/catalog-geometry.mjs"
import { docsPage, launch, origin } from "./tests/docs-page.mjs"
import { verificationBuild } from "./tests/verification-build.mjs"
import { verificationPlan } from "./tests/verification-plan.mjs"

const flags = { type: "boolean" }
const text = { type: "string" }
const options = {
  quick: flags,
  affected: flags,
  full: flags,
  profile: text,
  block: text,
  capture: text,
  compare: text,
  resume: flags,
  workers: text,
  help: flags,
}
const args = process.argv.slice(2)
// Allow a CSS custom property as the first positional argument.
const first = args[0]?.split("=")[0]
const target =
  first?.startsWith("--") && !Object.hasOwn(options, first.slice(2)) ? args.shift() : undefined
const { values, positionals } = parseArgs({ args, allowPositionals: true, options })
if (values.help || process.argv.length === 2) {
  console.log(`pnpm verify <component|block|impact-item> --quick [--profile neutral] [--block id]
pnpm verify <item> --affected [--profile id] [--block id]
pnpm verify --full
Options: --capture name [--resume] --compare baseline --workers 1..4
Quick and affected default to neutral. Affected samples additional consumers.
Full runs all system checks and captures every preview in both schemes.`)
  process.exit(0)
}
const modes = ["quick", "affected", "full"].filter((name) => values[name])
assert(modes.length === 1, "Choose exactly one of --quick, --affected, --full")
const [mode] = modes
const full = mode === "full"
assert(
  positionals.length + (target ? 1 : 0) === (full ? 0 : 1),
  "Use one target for --quick or --affected, and none for --full",
)
assert(
  !full || (!values.profile && !values.block),
  "Full verification covers every profile and block",
)
assert(!values.resume || values.capture, "Use --resume with --capture name")
const item = full ? "all" : (target ?? positionals[0])
const reports = verificationPlan(indexSources(), item, mode, values.profile, values.block)
const ids = [...new Set(reports.flatMap((r) => r.components.map((c) => c.id)))]
const profiles = [...new Set(reports.map((r) => r.profile))]
const blocks = [...new Set(reports.flatMap((r) => r.blocks.map((b) => b.id)))]
console.log(mode, item, "·", profiles.join(", "), "· both schemes")
console.log("Components:", ids.join(", "), "\nBlocks:", blocks.join(", "))
if (!full) console.log("Sample only. All consumers:", reports.map((r) => r.url).join(" "))
const root = fileURLToPath(new URL("../../", import.meta.url))
function run(script, ...args) {
  execFileSync(process.execPath, ["--experimental-strip-types", script, ...args], {
    cwd: root,
    stdio: "inherit",
  })
}
if (mode !== "quick") run("scripts/check-architecture.mjs")
const build = await verificationBuild()
if (full) {
  run("scripts/check-profiles.mjs")
  run("apps/studio/tests/design-systems.mjs", "--all-profiles")
}
if (mode === "affected" && ids.length) {
  const browser = await launch(1)
  try {
    const errors = []
    const page = await docsPage(browser, 1, errors, build.dist)
    await checkCatalog(page, origin, profiles, ids)
    assert.deepEqual(errors, [])
  } finally {
    await browser.close()
  }
}
await capture(reports, { ...values, build, widths: full ? [1440] : [1440, 375], check: !full })
console.log("Verification completed in " + (performance.now() / 1000).toFixed(1) + "s")

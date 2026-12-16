import { parseArgs } from "node:util"
import { indexSources } from "./index-system-map.ts"
import { inventory, traceImpact, impactUrl } from "./src/lib/impact.ts"

const args = process.argv.slice(2)
const item = args.shift()
if (!item || item === "--help") {
  console.log(`pnpm impact list [filter]
pnpm impact <item|all> [--profile <id>|neutral|all] [--scheme light|dark] [--json]
  [--capture <name> [--compare <previous>] [--width 1440] [--scale 1|2] [--workers 2] [--resume]]

Use exact names, e.g. --ui-check, --primary, .ui-button, controlSizes, input.
Defaults to neutral and both schemes. Use --profile all for the full matrix. Capture builds Studio and writes
PNG files and a review page under apps/studio/dist-impact/<name>/.`)
  process.exit(0)
}
const string = { type: "string" }
const { values, positionals } = parseArgs({
  args: item === "list" ? ["--", ...args] : args,
  allowPositionals: true,
  options: {
    profile: string,
    scheme: string,
    capture: string,
    compare: string,
    width: string,
    scale: string,
    workers: string,
    resume: { type: "boolean" },
    json: { type: "boolean" },
  },
})
function fail(message) {
  console.error(message)
  process.exit(1)
}
const data = indexSources()
const groups = inventory(data)
if (item === "list") {
  const term = positionals.join(" ").toLowerCase()
  for (const [group, names] of Object.entries(groups)) {
    const matches = names.filter((name) => name.toLowerCase().includes(term)).sort()
    if (matches.length) console.log(group + "\n  " + matches.join("\n  "))
  }
  process.exit(0)
}
if (positionals.length) fail("Unexpected arguments. See pnpm impact --help")
if (item !== "all" && !Object.values(groups).flat().includes(item))
  fail("Unknown item. Run pnpm impact list to see exact names.")
if (
  !values.capture &&
  (values.compare || values.width || values.scale || values.workers || values.resume)
)
  fail("Use --capture <name> for screenshot options.")
if (values.json && values.capture) fail("Choose --json or --capture.")
function selected(value, options) {
  if (!value) return options
  if (!options.includes(value)) fail("Expected one of " + options.join(", "))
  return [value]
}
const profiles = selected(
  values.profile === "all" ? undefined : (values.profile ?? "neutral"),
  Object.keys(data.impact.values),
)
const schemes = selected(values.scheme, ["light", "dark"])
const reports = profiles.flatMap((profile) =>
  schemes.map((scheme) => ({
    ...traceImpact(data, item, profile, scheme === "dark", Number(values.scale ?? 1)),
    url: impactUrl(item, profile, scheme === "dark"),
  })),
)
if (values.json) console.log(JSON.stringify(reports, null, 2))
else {
  for (const report of reports) {
    console.log("\n" + report.url)
    if (report.declared) console.log(item + " = " + report.declared)
    if (report.dependencies.length)
      console.log("Downstream styles · " + report.dependencies.join(", "))
    for (const group of ["components", "blocks", "docs"]) {
      console.log(group + " · " + report[group].length)
      for (const match of report[group]) console.log("  " + match.path.join(" → "))
    }
  }
  if (values.capture) {
    const { capture } = await import("./tests/capture-impact.mjs")
    await capture(reports, values)
  }
}

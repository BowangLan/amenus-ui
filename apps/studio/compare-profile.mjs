import assert from "node:assert/strict"
import { existsSync, mkdtempSync, readFileSync, rmSync, statSync } from "node:fs"
import { tmpdir } from "node:os"
import { join } from "node:path"
import { fileURLToPath, pathToFileURL } from "node:url"
import { parseArgs } from "node:util"
import { build } from "vite"
import { discoverProfiles, profilesDir } from "../../scripts/profiles.mts"
import { docsPage, launch, origin } from "./tests/docs-page.mjs"

const { positionals, values } = parseArgs({
  allowPositionals: true,
  options: { source: { type: "string" }, help: { type: "boolean" } },
})
const usage = "pnpm compare:profile <id> --source <file>"
if (values.help) {
  console.log(usage)
  process.exit(0)
}
const [id] = positionals
assert(positionals.length === 1 && values.source, usage)
const root = fileURLToPath(new URL("./", import.meta.url))
const dir = join(profilesDir, id)
assert(
  discoverProfiles().some((profile) => profile.id === id),
  "Unknown profile " + id,
)
const reference = join(dir, "reference.json")
assert(existsSync(reference), "No reference.json for " + id)
const { rows } = JSON.parse(readFileSync(reference, "utf8"))
assert(Array.isArray(rows) && rows.length, "Expected row mappings in reference.json")
assert(statSync(values.source).isFile(), "Expected a local source file")

// Only compare relative geometry. Never record the archive's text or absolute position.
async function geometry(locator, { count, controlMetrics = false }) {
  await locator.nth(count - 1).waitFor({ state: "visible" })
  return locator.evaluateAll(
    (elements, { count, controlMetrics }) => {
      const firstTop = elements[0].getBoundingClientRect().top
      return elements.slice(0, count).map((element) => {
        const { top, height } = element.getBoundingClientRect()
        const box = { top: top - firstTop, height }
        if (!controlMetrics) return box
        const { paddingInlineStart, paddingInlineEnd, fontSize, fontWeight } =
          getComputedStyle(element)
        return { ...box, paddingInlineStart, paddingInlineEnd, fontSize, fontWeight }
      })
    },
    { count, controlMetrics },
  )
}

const dist = mkdtempSync(join(tmpdir(), "amenus-compare-"))
let browser
try {
  await build({
    root,
    logLevel: "error",
    build: { outDir: dist, copyPublicDir: false, emptyOutDir: true },
  })
  browser = await launch(2)
  const errors = []
  const target = await docsPage(browser, 2, errors, dist)
  const source = await browser.newPage({
    javaScriptEnabled: false,
    deviceScaleFactor: 2,
    viewport: { width: 1440, height: 1100 },
  })
  source.setDefaultTimeout(5000)
  await source.route(/^https?:/, (route) => route.abort())
  await source.goto(pathToFileURL(values.source).href)
  for (const mapping of rows) {
    const { path, catalog, count } = mapping
    assert(Number.isSafeInteger(count) && count > 0 && path.startsWith("/"), "Invalid row mapping")
    await target.goto(origin + path + "?profile=" + encodeURIComponent(id))
    assert.equal(await target.locator("html").getAttribute("data-design-system"), id)
    const expected = await geometry(source.locator(mapping.source), mapping)
    const actual = await geometry(target.locator(catalog), mapping)
    assert.deepEqual(actual, expected, catalog + " vs archived " + mapping.source)
    console.log("Matched archive geometry for " + catalog)
  }
  assert.deepEqual(errors, [])
} finally {
  await browser?.close()
  rmSync(dist, { recursive: true, force: true })
}

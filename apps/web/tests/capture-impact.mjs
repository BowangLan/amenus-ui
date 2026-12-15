import assert from "node:assert/strict"
import { mkdirSync, readFileSync, writeFileSync, rmSync } from "node:fs"
import { join } from "node:path"
import { fileURLToPath } from "node:url"
import { build } from "vite"
import { docsPage, launch, origin } from "./docs-page.mjs"

const root = fileURLToPath(new URL("../", import.meta.url))
const captures = join(root, "dist-impact")

export async function capture(reports, options) {
  const { capture: name, compare } = options
  for (const label of [name, compare].filter((value) => value !== undefined)) {
    assert.match(
      label,
      /^[a-zA-Z0-9_-]+$/,
      "Use letters, digits, underscores and hyphens for capture names",
    )
  }
  const width = Number(options.width ?? 1440)
  const scale = Number(options.scale ?? 1)
  assert(Number.isInteger(width) && width >= 320 && width <= 3840, "Width must be 320–3840")
  assert([1, 2].includes(scale), "Scale must be 1 or 2")
  const settings = { width, scale, urls: reports.map((report) => report.url) }
  let previous
  if (compare) {
    previous = JSON.parse(readFileSync(join(captures, compare, "manifest.json"), "utf8"))
    assert.deepEqual(
      settings,
      previous.settings,
      "Compare the same item, profiles, schemes, width and scale",
    )
  }
  mkdirSync(captures, { recursive: true })
  const dir = join(captures, name)
  mkdirSync(dir) // Never silently replace a baseline.
  const dist = join(dir, "dist")
  await build({ root, logLevel: "error", build: { outDir: dist, copyPublicDir: false } })
  const browser = await launch(scale)
  const files = []
  try {
    for (const report of reports) {
      const errors = []
      const page = await docsPage(browser, scale, errors, dist)
      await page.setViewportSize({ width, height: 1000 })
      await page.emulateMedia({ reducedMotion: "reduce" })
      await page.clock.setFixedTime(new Date("2026-06-15T12:00:00Z"))
      async function open(path, selector) {
        await page.goto(origin + path + "?profile=" + report.profile + "&scheme=" + report.scheme)
        assert.deepEqual(
          await page.evaluate(() => [
            document.documentElement.dataset.designSystem,
            document.documentElement.classList.contains("dark"),
          ]),
          [report.profile, report.scheme === "dark"],
        )
        await page.locator(selector).first().waitFor()
        await page.addStyleTag({
          content:
            "header.sticky {position: static} * {transition: none !important; animation: none !important}",
        })
        await page.evaluate(async () => {
          await document.fonts.ready
          await new Promise((resolve) =>
            requestAnimationFrame(() => requestAnimationFrame(resolve)),
          )
        })
      }
      async function save(id, locator) {
        const file = report.profile + "-" + report.scheme + "-" + id + ".png"
        await locator.screenshot({ path: join(dir, file), animations: "disabled" })
        files.push(file)
      }
      const hasDoc = (id) => report.docs.some((entry) => entry.id === id)
      if (report.blocks.length || hasDoc("catalog")) {
        await open("/", 'article > a[href^="/blocks/"]')
        if (hasDoc("catalog"))
          await save("catalog", page.locator('[data-slot="sidebar-wrapper"]').first())
        for (const { id } of report.blocks) {
          await save("block-" + id, page.locator(`article:has(> a[href="/blocks/${id}"])`))
        }
      }
      if (hasDoc("stage")) {
        await open("/components/button", '[aria-label="Iteration toolbar"]')
        await save("stage", page.locator("#root > div:has(> header)").first())
      }
      for (const { id } of report.components) {
        const stage = '[aria-label="Live component stage"]'
        await open("/components/" + id, stage)
        await save("component-" + id, page.locator(stage))
      }
      await page.close()
      assert.deepEqual(errors, [], report.url)
    }
  } finally {
    await browser.close()
    rmSync(dist, { recursive: true, force: true })
  }
  writeFileSync(join(dir, "manifest.json"), JSON.stringify({ settings, files, reports }, null, 2))
  writeReport(dir, name, compare, { settings, reports, files }, previous)
}

export function writeReport(dir, name, compare, { settings, reports, files }, previous) {
  const { width, scale } = settings
  const rows = [...new Set([...files, ...(previous?.files ?? [])])]
    .map((file) => {
      const before = previous?.files.includes(file) && "../" + compare + "/" + file
      const after = files.includes(file) && file
      const status = !previous
        ? "Captured"
        : !before
          ? "Added"
          : !after
            ? "Removed"
            : readFileSync(join(dir, before)).equals(readFileSync(join(dir, file)))
              ? "Unchanged"
              : "Changed"
      return { file, before, after, status }
    })
    .sort((a, b) => Number(a.status === "Unchanged") - Number(b.status === "Unchanged"))
  if (previous)
    for (const row of rows) {
      if (row.status !== "Unchanged") console.log(row.status + " · " + row.file)
    }
  const summary = previous
    ? rows.filter((row) => row.status !== "Unchanged").length +
      " of " +
      rows.length +
      " changed, added or removed"
    : rows.length + " captures"
  const picture = (path, label) =>
    path
      ? `<figure><figcaption>${label}</figcaption><img loading="lazy" src="${path}" alt="${label}"></figure>`
      : "<p>No capture</p>"
  const item = reports[0].item.replaceAll("&", "&amp;").replaceAll("<", "&lt;")
  const html = `<!doctype html>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Impact · ${item} · ${name}</title>
<style>
  body { font:14px system-ui; background:#202124; color:white; margin:24px }
  h1,h2 { overflow-wrap:anywhere }
  h2 { font-size:16px }
  label { margin-right:16px }
  section { border-top:1px solid #555; margin-top:24px }
  div { display:flex; align-items:start; gap:16px; overflow:auto }
  figure { margin:0; min-width:0 }
  figcaption { margin-bottom:8px }
  img { display:block; max-width:100% }
  #changes:checked ~ section.same { display:none }
  #actual:checked ~ section figure { flex:none }
  #actual:checked ~ section img { max-width:none }
  #difference:checked ~ section.pair div { display:grid; isolation:isolate; background:black }
  #difference:checked ~ section.pair figure { grid-area:1/1; justify-self:start; max-width:100% }
  #difference:checked ~ section.pair figcaption { display:none }
  #difference:checked ~ section.pair figure + figure { mix-blend-mode:difference }
</style>
<h1>${item}</h1>
<p>${compare ? compare + " → " : ""}${name} · ${summary} · ${width}px · ${scale}×</p>
<input type="checkbox" id="actual"><label for="actual">Actual pixels</label>
${
  compare
    ? `<input type="checkbox" id="changes"><label for="changes">Changes only</label>
<input type="checkbox" id="difference"><label for="difference">Difference overlay (black means unchanged)</label>`
    : ""
}
${rows
  .map(
    ({ file, before, after, status }) => `
<section class="${before && after ? "pair" : ""} ${status === "Unchanged" ? "same" : ""}">
  <h2>${file} · ${status}</h2>
  <div>${compare ? picture(before, compare) : ""}${picture(after, name)}</div>
</section>`,
  )
  .join("")}`
  writeFileSync(join(dir, "index.html"), html)
  console.log(summary + "\n" + join(dir, "index.html"))
}

import assert from "node:assert/strict"
import { createHash } from "node:crypto"
import { existsSync, mkdirSync, readFileSync, writeFileSync, renameSync, rmSync } from "node:fs"
import { join } from "node:path"
import { docsPage, launch, origin } from "./docs-page.mjs"
import { captureJobs } from "./verification-plan.mjs"
import { captures, verificationBuild } from "./verification-build.mjs"
import { measureControls } from "./catalog-geometry.mjs"
import { controlSizes } from "./styles.mjs"
import { checkButtonStates } from "./button-states.mjs"

const readJSON = (path) => JSON.parse(readFileSync(path, "utf8"))
function save(path, contents) {
  const tmp = path + "." + process.pid + ".tmp"
  writeFileSync(tmp, contents)
  renameSync(tmp, path)
}

async function render(page, job, dir, check, completed) {
  const { route, scheme, views } = job
  const first = views[0]
  await page.setViewportSize({ width: first.width, height: 1000 })
  await page.goto(origin + route + "?profile=" + first.profile + "&scheme=" + scheme)
  await page.locator(first.shots[0].selector).first().waitFor()
  await page.addStyleTag({
    content:
      "header.sticky {position: static} * {transition: none !important; animation: none !important}",
  })
  let current = first.profile
  for (const { profile, width, shots } of views) {
    if (current !== profile) {
      await page.getByLabel("Design system", { exact: true }).selectOption(profile)
      current = profile
    }
    if (page.viewportSize().width !== width || page.viewportSize().height !== 1000)
      await page.setViewportSize({ width, height: 1000 })
    await page.evaluate(() => window.scrollTo(0, 0))
    const actual = await page.evaluate(async () => {
      await document.fonts.ready
      await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)))
      return [
        document.documentElement.dataset.designSystem,
        document.documentElement.classList.contains("dark"),
      ]
    })
    assert.deepEqual(actual, [profile, scheme === "dark"])
    for (const { id, selector, file } of shots) {
      const target = page.locator(selector).first()
      if (check && id.startsWith("component-")) {
        assert.deepEqual(await target.evaluate(measureControls, await controlSizes(page)), [], file)
      }
      if (id.startsWith("block-")) {
        // A block page has one horizontal profile strip per variant inside
        // Studio's vertical scroller. Capture the requested profile in each
        // strip and expand the viewport so later variants aren't clipped.
        const height = await target.evaluate((root, profile) => {
          for (const article of root.querySelectorAll(
            "section[data-variant] > [role=region] > article",
          )) {
            article.style.display =
              article
                .querySelector(":scope > [data-design-system]")
                ?.getAttribute("data-design-system") === profile
                ? "flex"
                : "none"
            article.style.width = "100%"
          }
          return Math.ceil(root.scrollHeight + innerHeight - root.parentElement.clientHeight)
        }, profile)
        if (height > page.viewportSize().height) await page.setViewportSize({ width, height })
      }
      if (check && id.startsWith("block-")) {
        const fits = await target.evaluate((article) => {
          const box = article.getBoundingClientRect()
          return (
            box.width > 0 &&
            box.left >= 0 &&
            box.right <= innerWidth &&
            [...article.querySelectorAll('[data-slot="card"]')].every(
              (card) => card.scrollWidth <= card.clientWidth + 1,
            )
          )
        })
        assert(fits, file + " overflows its viewport or card")
      }
      if (!existsSync(join(dir, file))) {
        const image = await target.screenshot({ animations: "disabled" })
        save(join(dir, file), image)
      }
      completed()
    }
    if (check && route === "/components/button" && width === first.width)
      await checkButtonStates(page)
  }
}

export async function capture(reports, options) {
  const { compare } = options
  const widths = options.widths ?? [Number(options.width ?? 1440)]
  const scale = Number(options.scale ?? 1)
  const workers = Number(options.workers ?? 2)
  assert(
    widths.every((w) => Number.isInteger(w) && w >= 320 && w <= 3840),
    "Width must be 320–3840",
  )
  assert([1, 2].includes(scale), "Scale must be 1 or 2")
  assert(Number.isInteger(workers) && workers >= 1 && workers <= 4, "Workers must be 1–4")
  for (const label of [options.capture, compare])
    if (label !== undefined)
      assert.match(
        label,
        /^[a-zA-Z0-9_-]+$/,
        "Use letters, digits, underscores and hyphens for capture names",
      )
  const settings = { width: widths[0], scale, urls: reports.map((report) => report.url) }
  if (widths.length > 1) {
    settings.widths = widths
    settings.sample = options.quick ? "quick" : "affected"
    if (options.block) settings.block = options.block
  }
  const previous = compare ? readJSON(join(captures, compare, "manifest.json")) : undefined
  if (previous)
    assert.deepEqual(
      settings,
      previous.settings,
      "Compare the same item, profiles, schemes, width and scale",
    )
  const { dist, key } = options.build ?? (await verificationBuild())
  const jobs = captureJobs(reports, widths)
  const files = jobs.flatMap((job) => job.views.flatMap((view) => view.shots.map((s) => s.file)))
  assert(files.length, "No screenshots selected")
  const browser = await launch(scale)
  try {
    const identity = {
      key,
      settings,
      files,
      browser: browser.version(),
      executable: process.env.CHROME_PATH,
      runner: [
        "capture-impact.mjs",
        "docs-page.mjs",
        "verification-plan.mjs",
        "button-states.mjs",
      ].map((file) => readFileSync(new URL(file, import.meta.url), "utf8")),
    }
    const fingerprint = createHash("sha256").update(JSON.stringify(identity)).digest("hex")
    const name = options.capture ?? "verify-" + fingerprint.slice(0, 16)
    const dir = join(captures, name)
    const marker = join(dir, "fingerprint")
    mkdirSync(captures, { recursive: true })
    if (existsSync(dir)) {
      assert(
        options.resume || !options.capture,
        "Capture already exists. Use a new name or --resume.",
      )
      assert(
        existsSync(marker) && readFileSync(marker, "utf8") === fingerprint,
        "Sources or settings changed. Choose a new capture name.",
      )
      console.log("Reusing matching captures from", name)
    } else {
      mkdirSync(dir)
      writeFileSync(marker, fingerprint)
    }
    let count = 0
    function completed() {
      count++
      if (count % 50 === 0) console.log("Verified " + count + "/" + files.length + " images")
    }
    async function worker() {
      const errors = []
      const page = await docsPage(browser, scale, errors, dist)
      await page.emulateMedia({ reducedMotion: "reduce" })
      await page.clock.setFixedTime(new Date("2026-06-15T12:00:00Z"))
      while (jobs.length) {
        const job = jobs.shift()
        if (
          !options.check &&
          job.views.every((v) => v.shots.every((s) => existsSync(join(dir, s.file))))
        ) {
          for (const view of job.views) count += view.shots.length
          continue
        }
        try {
          await render(page, job, dir, options.check, completed)
          assert.deepEqual(errors, [])
        } catch (error) {
          // A page error can arrive after a PNG was written. Invalidate that
          // route so resuming cannot silently accept the failed render.
          for (const view of job.views)
            for (const shot of view.shots) rmSync(join(dir, shot.file), { force: true })
          throw new Error(job.route + " " + job.scheme + " failed", { cause: error })
        }
      }
      await page.close()
    }
    await Promise.all(Array.from({ length: Math.min(workers, jobs.length) }, worker))
    const manifest = { settings, files, reports }
    save(join(dir, "manifest.json"), JSON.stringify(manifest, null, 2))
    writeReport(dir, name, compare, manifest, previous)
    return name
  } finally {
    await browser.close()
  }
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
<p>${compare ? compare + " → " : ""}${name} · ${summary} · ${settings.widths?.join(" / ") ?? width}px · ${scale}×</p>
<input type="checkbox" id="actual"><label for="actual">Actual pixels</label>
${
  compare
    ? `<input type="checkbox" id="changes" checked><label for="changes">Changes only</label>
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

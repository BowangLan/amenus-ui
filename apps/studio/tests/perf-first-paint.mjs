import assert from "node:assert/strict"
import { spawn } from "node:child_process"
import { existsSync } from "node:fs"
import { createServer } from "node:net"
import { fileURLToPath } from "node:url"
import { parseArgs } from "node:util"
import { launch } from "./docs-page.mjs"

const studioRoot = fileURLToPath(new URL("../", import.meta.url))
const viteBin = fileURLToPath(new URL("../node_modules/.bin/vite", import.meta.url))

const rawArgs = process.argv.slice(2)
const args = rawArgs[0] === "--" ? rawArgs.slice(1) : rawArgs

const { values } = parseArgs({
  args,
  options: {
    mode: { type: "string", default: "all" },
    runs: { type: "string", default: "5" },
    latency: { type: "string", default: "30" },
    budget: { type: "string", default: "500" },
    assert: { type: "boolean", default: false },
  },
})

const mode = values.mode
const runs = Math.max(1, Number(values.runs))
const latencyMs = Math.max(0, Number(values.latency))
const budgetMs = Number(values.budget)

function getFreePort() {
  return new Promise((resolve, reject) => {
    const srv = createServer()
    srv.unref()
    srv.on("error", reject)
    srv.listen(0, "127.0.0.1", () => {
      const addr = srv.address()
      const port = typeof addr === "object" && addr ? addr.port : 0
      srv.close(() => resolve(port))
    })
  })
}

async function startVite(kind, port) {
  const args = [
    ...(kind === "preview" ? ["preview"] : []),
    "--host",
    "127.0.0.1",
    "--port",
    String(port),
    "--strictPort",
  ]
  const proc = spawn(viteBin, args, {
    cwd: studioRoot,
    stdio: ["ignore", "pipe", "pipe"],
  })
  let output = ""
  await new Promise((resolve, reject) => {
    const onData = (chunk) => {
      output += chunk.toString()
      if (output.includes(`:${port}/`)) resolve()
    }
    proc.stdout.on("data", onData)
    proc.stderr.on("data", onData)
    proc.on("exit", (code) => reject(new Error(`vite ${kind} exited ${code}: ${output}`)))
    setTimeout(() => reject(new Error(`vite ${kind} startup timeout: ${output}`)), 25000)
  })
  return proc
}

async function measureOnce(browser, url, opts = {}) {
  const { context: existingContext, latency = 0, downloadKbps = -1 } = opts
  const context =
    existingContext ?? (await browser.newContext({ viewport: { width: 1440, height: 900 } }))
  const page = await context.newPage()
  const cdp = await context.newCDPSession(page)
  if (latency > 0 || downloadKbps > 0) {
    await cdp.send("Network.enable")
    await cdp.send("Network.emulateNetworkConditions", {
      offline: false,
      latency,
      downloadThroughput: downloadKbps > 0 ? (downloadKbps * 1024) / 8 : -1,
      uploadThroughput: -1,
    })
  }
  const pageErrors = []
  const consoleErrors = []
  page.on("pageerror", (error) => pageErrors.push(error.message))
  page.on("console", (msg) => {
    if (msg.type() === "error") consoleErrors.push(msg.text().slice(0, 180))
  })
  await page.addInitScript(() => {
    performance.setResourceTimingBufferSize(2000)
    window.__studioPerf = { cls: 0, lcp: 0 }
    try {
      new PerformanceObserver((list) => {
        for (const entry of list.getEntries()) {
          if (!entry.hadRecentInput) window.__studioPerf.cls += entry.value
        }
      }).observe({ type: "layout-shift", buffered: true })
    } catch {
      // Unsupported observer type.
    }
    try {
      new PerformanceObserver((list) => {
        const entries = list.getEntries()
        const last = entries[entries.length - 1]
        if (last) window.__studioPerf.lcp = last.startTime
      }).observe({ type: "largest-contentful-paint", buffered: true })
    } catch {
      // Unsupported observer type.
    }
  })

  await page.goto(url, { waitUntil: "commit", timeout: 60000 })
  await page.waitForFunction(
    () =>
      performance.getEntriesByName("first-contentful-paint").length > 0 &&
      document.querySelectorAll("article").length === 16 &&
      document.querySelectorAll('nav[aria-label="Components"] a').length === 64 &&
      document.querySelectorAll('nav[aria-label="Foundation guides"] a').length === 8,
    null,
    { timeout: 60000 },
  )

  const paintStats = await page.evaluate(() => {
    const nav = performance.getEntriesByType("navigation")[0]
    const fcp = performance.getEntriesByName("first-contentful-paint")[0]?.startTime ?? null
    return {
      ttfb: Math.round(nav.responseStart),
      docEnd: Math.round(nav.responseEnd),
      docKB: Math.round((nav.transferSize || 0) / 1024),
      fcp: fcp ? Math.round(fcp) : null,
    }
  })

  // Measure time until Studio shell controls are genuinely interactive.
  await page.waitForFunction(
    () => {
      const btn =
        document.querySelector('button[aria-label^="Switch to "]') ??
        document.querySelector("button")
      return Boolean(btn && Object.keys(btn).some((k) => k.startsWith("__reactProps")))
    },
    null,
    { timeout: 30000 },
  )
  const wasDark = await page.evaluate(() => document.documentElement.classList.contains("dark"))
  await page
    .getByRole("button", { name: wasDark ? "Switch to light mode" : "Switch to dark mode" })
    .click()
  await page.waitForFunction(
    (prev) => document.documentElement.classList.contains("dark") !== prev,
    wasDark,
    { timeout: 10000 },
  )
  const shellTti = await page.evaluate(() => Math.round(performance.now()))
  // Restore theme
  await page
    .getByRole("button", { name: wasDark ? "Switch to dark mode" : "Switch to light mode" })
    .click()

  const scrollTopAfterHydration = await page.evaluate(
    () => document.querySelector(".overflow-y-auto")?.scrollTop ?? 0,
  )
  // Measure time until a real interactive block control (Savings goal form) works.
  const savings = page.getByRole("article", { name: "Savings goal" })
  await page.waitForFunction(
    () => {
      const btn = document.querySelector('article[aria-label="Savings goal"] button[type="submit"]')
      return Boolean(btn && Object.keys(btn).some((k) => k.startsWith("__reactProps")))
    },
    null,
    { timeout: 30000 },
  )
  await savings.getByRole("button", { name: "Create goal" }).click()
  await page.waitForFunction(
    () =>
      document
        .querySelector('article[aria-label="Savings goal"] input[name="name"]')
        ?.getAttribute("aria-invalid") === "true",
    null,
    { timeout: 10000 },
  )
  const blockTti = await page.evaluate(() => Math.round(performance.now()))
  await savings.getByRole("button", { name: "Reset" }).click()
  await page.waitForTimeout(150)

  const finalStats = await page.evaluate(() => {
    const res = performance.getEntriesByType("resource")
    return {
      lcp: Math.round(window.__studioPerf.lcp),
      cls: Number(window.__studioPerf.cls.toFixed(4)),
      resCount: res.length,
      transferKB: Math.round(res.reduce((s, r) => s + (r.transferSize || 0), 0) / 1024),
      articles: document.querySelectorAll("article").length,
      components: document.querySelectorAll('nav[aria-label="Components"] a').length,
      guides: document.querySelectorAll('nav[aria-label="Foundation guides"] a').length,
    }
  })

  await page.close()
  if (!existingContext) await context.close()
  return {
    ...paintStats,
    shellTti,
    blockTti,
    scrollTop: scrollTopAfterHydration,
    ...finalStats,
    pageErrors,
    consoleErrors,
  }
}

function median(nums) {
  const s = [...nums].sort((a, b) => a - b)
  const mid = Math.floor(s.length / 2)
  return s.length % 2 ? s[mid] : Math.round((s[mid - 1] + s[mid]) / 2)
}

function summarize(label, results) {
  const fcps = results.map((r) => r.fcp)
  const lcps = results.map((r) => r.lcp)
  const clss = results.map((r) => r.cls)
  const summary = {
    label,
    runs: results.length,
    fcpMed: median(fcps),
    fcpMin: Math.min(...fcps),
    fcpMax: Math.max(...fcps),
    fcpAll: fcps,
    lcpMed: median(lcps),
    clsMed: Number(median(clss.map((c) => Math.round(c * 10000))) / 10000),
    clsMax: Math.max(...clss),
    scrollTopMax: Math.max(...results.map((r) => r.scrollTop)),
    shellTtiMed: median(results.map((r) => r.shellTti)),
    blockTtiMed: median(results.map((r) => r.blockTti)),
    docKB: results[0].docKB,
    resCount: results[0].resCount,
    transferKB: results[0].transferKB,
    pageErrors: results.flatMap((r) => r.pageErrors).length,
    consoleErrors: results.flatMap((r) => r.consoleErrors).length,
    sampleConsoleErrors: results.flatMap((r) => r.consoleErrors).slice(0, 2),
  }
  console.log(JSON.stringify(summary))
  return summary
}

async function runCold(browser, label, url, count, opts = {}) {
  const results = []
  for (let i = 0; i < count; i++) {
    results.push(await measureOnce(browser, url, opts))
  }
  return summarize(label, results)
}

async function runWarm(browser, label, url, count, opts = {}) {
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } })
  try {
    await measureOnce(browser, url, { ...opts, context: ctx })
    const results = []
    for (let i = 0; i < count; i++) {
      results.push(await measureOnce(browser, url, { ...opts, context: ctx }))
    }
    return summarize(label, results)
  } finally {
    await ctx.close()
  }
}

async function measureRouteOnce(browser, url, selector, opts = {}) {
  const { latency = 0, downloadKbps = -1 } = opts
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } })
  const page = await context.newPage()
  const cdp = await context.newCDPSession(page)
  if (latency > 0 || downloadKbps > 0) {
    await cdp.send("Network.enable")
    await cdp.send("Network.emulateNetworkConditions", {
      offline: false,
      latency,
      downloadThroughput: downloadKbps > 0 ? (downloadKbps * 1024) / 8 : -1,
      uploadThroughput: -1,
    })
  }
  const pageErrors = []
  const consoleErrors = []
  page.on("pageerror", (error) => pageErrors.push(error.message))
  page.on("console", (msg) => {
    if (msg.type() === "error") consoleErrors.push(msg.text().slice(0, 180))
  })
  await page.addInitScript(() => {
    performance.setResourceTimingBufferSize(2000)
    window.__studioPerf = { cls: 0, lcp: 0 }
    try {
      new PerformanceObserver((list) => {
        for (const entry of list.getEntries()) {
          if (!entry.hadRecentInput) window.__studioPerf.cls += entry.value
        }
      }).observe({ type: "layout-shift", buffered: true })
    } catch {
      // Unsupported observer type.
    }
    try {
      new PerformanceObserver((list) => {
        const entries = list.getEntries()
        const last = entries[entries.length - 1]
        if (last) window.__studioPerf.lcp = last.startTime
      }).observe({ type: "largest-contentful-paint", buffered: true })
    } catch {
      // Unsupported observer type.
    }
  })

  await page.goto(url, { waitUntil: "commit", timeout: 60000 })
  await page.waitForSelector(selector, { timeout: 60000 })
  await page.waitForFunction(
    () => performance.getEntriesByName("first-contentful-paint").length > 0,
    null,
    { timeout: 60000 },
  )
  // Wait for client hydration so hydration mismatches or post-hydration layout shifts surface.
  await page.waitForFunction(
    () => {
      const btn =
        document.querySelector('button[aria-label^="Switch to "]') ??
        document.querySelector("button")
      return Boolean(btn && Object.keys(btn).some((k) => k.startsWith("__reactProps")))
    },
    null,
    { timeout: 30000 },
  )
  await page.waitForTimeout(150)
  const stats = await page.evaluate(() => {
    const nav = performance.getEntriesByType("navigation")[0]
    const fcp = performance.getEntriesByName("first-contentful-paint")[0]?.startTime ?? null
    const res = performance.getEntriesByType("resource")
    return {
      docKB: Math.round((nav.transferSize || 0) / 1024),
      fcp: fcp ? Math.round(fcp) : null,
      lcp: Math.round(window.__studioPerf.lcp),
      cls: Number(window.__studioPerf.cls.toFixed(4)),
      scrollTop: 0,
      shellTti: Math.round(performance.now()),
      blockTti: 0,
      resCount: res.length,
      transferKB: Math.round(res.reduce((s, r) => s + (r.transferSize || 0), 0) / 1024),
    }
  })
  await page.close()
  await context.close()
  return { ...stats, pageErrors, consoleErrors }
}

const extraRoutes = [
  ["/components/button", '[aria-label="Live component stage"]'],
  ["/blocks/savings-goal", '[data-slot="code-block-line-content"]'],
  ["/foundation/getting-started", "article h1"],
  ["/system-map/button", '[data-node="button"]'],
  ["/json-parity", "h1, button"],
]

async function runExtraRoutes(browser, prefix, baseUrl, count, opts = {}) {
  const out = []
  for (const [route, selector] of extraRoutes) {
    await fetch(baseUrl + route, { headers: { "Accept-Encoding": "gzip" } }).then((r) =>
      r.arrayBuffer(),
    )
    const results = []
    for (let i = 0; i < count; i++) {
      results.push(await measureRouteOnce(browser, baseUrl + route, selector, opts))
    }
    out.push(summarize(`${prefix}${route}`, results))
  }
  return out
}

const summaries = []
const browser = await launch(1)
let prevProc = null
let devProc = null
try {
  if (mode === "all" || mode === "prod") {
    const distIndex = fileURLToPath(new URL("../dist/index.html", import.meta.url))
    assert.ok(
      existsSync(distIndex),
      "Missing apps/studio/dist/index.html. Run `pnpm --filter @amenus/studio build` first.",
    )
    const port = await getFreePort()
    const url = `http://127.0.0.1:${port}/`
    prevProc = await startVite("preview", port)
    await fetch(url, { headers: { "Accept-Encoding": "gzip" } }).then((r) => r.arrayBuffer())
    await measureOnce(browser, url) // warm Chromium & gzip cache
    summaries.push(await runCold(browser, "prod-preview-local-cold", url, runs))
    summaries.push(await runWarm(browser, "prod-preview-local-warm", url, runs))
    summaries.push(
      await runCold(browser, `prod-preview-remote${latencyMs}ms-cold`, url, runs, {
        latency: latencyMs,
        downloadKbps: 50000,
      }),
    )
    summaries.push(
      ...(await runExtraRoutes(
        browser,
        `prod-preview-remote${latencyMs}ms`,
        `http://127.0.0.1:${port}`,
        Math.min(runs, 3),
        { latency: latencyMs, downloadKbps: 50000 },
      )),
    )
    prevProc.kill("SIGTERM")
    prevProc = null
  }

  if (mode === "all" || mode === "dev") {
    const port = await getFreePort()
    const url = `http://127.0.0.1:${port}/`
    devProc = await startVite("dev", port)
    await fetch(url, { headers: { "Accept-Encoding": "gzip" } }).then((r) => r.arrayBuffer())
    await measureOnce(browser, url) // warm Vite dev transform, SSR & gzip caches
    summaries.push(await runCold(browser, "dev-local-cold", url, runs))
    summaries.push(await runWarm(browser, "dev-local-warm", url, runs))
    summaries.push(
      await runCold(browser, `dev-remote${latencyMs}ms-cold`, url, runs, {
        latency: latencyMs,
        downloadKbps: 50000,
      }),
    )
    summaries.push(
      ...(await runExtraRoutes(
        browser,
        `dev-remote${latencyMs}ms`,
        `http://127.0.0.1:${port}`,
        Math.min(runs, 3),
        { latency: latencyMs, downloadKbps: 50000 },
      )),
    )
  }
} finally {
  if (prevProc) prevProc.kill("SIGTERM")
  if (devProc) devProc.kill("SIGTERM")
  await browser.close()
}

if (values.assert) {
  for (const s of summaries) {
    assert.equal(s.pageErrors, 0, `${s.label} had page errors`)
    assert.equal(
      s.consoleErrors,
      0,
      `${s.label} had console errors: ${JSON.stringify(s.sampleConsoleErrors)}`,
    )
    assert.ok(
      s.fcpMed < budgetMs,
      `${s.label} median FCP ${s.fcpMed}ms exceeded ${budgetMs}ms budget`,
    )
    assert.ok(s.clsMax < 0.1, `${s.label} max CLS ${s.clsMax} exceeded 0.10 threshold`)
    assert.equal(
      s.scrollTopMax,
      0,
      `${s.label} jumped gallery scrollTop to ${s.scrollTopMax} after hydration`,
    )
  }
  console.log(
    `All ${summaries.length} scenarios passed (<${budgetMs}ms median FCP, <0.10 CLS, 0 errors)`,
  )
}

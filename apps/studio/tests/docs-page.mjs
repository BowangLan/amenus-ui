import { fileURLToPath } from "node:url"
import { join } from "node:path"
import { existsSync, readFileSync } from "node:fs"
import { chromium } from "playwright-core"

export const origin = "http://localhost"

// Emulating deviceScaleFactor alone changes media queries, but Chrome still
// rounds fractional border widths to the host's physical pixel grid.
export const launch = (scale) =>
  chromium.launch({
    ...(process.env.CHROME_PATH
      ? { executablePath: process.env.CHROME_PATH }
      : existsSync(chromium.executablePath())
        ? {}
        : { channel: "chrome" }),
    args: [`--force-device-scale-factor=${scale}`],
  })

export async function docsPage(
  browser,
  deviceScaleFactor,
  errors,
  dist = fileURLToPath(new URL("../dist", import.meta.url)),
) {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 }, deviceScaleFactor })
  page.on("pageerror", (error) => errors.push(error.message))
  page.setDefaultTimeout(15000)
  page.setDefaultNavigationTimeout(30000)
  await page.route("**/*", (route) => {
    const url = new URL(route.request().url())
    if (url.origin !== origin) return route.abort()
    if (url.pathname.startsWith("/assets/")) {
      const path = join(dist, url.pathname)
      // A static host supports byte ranges; fulfill() alone does not, so mocked
      // video responses would play sequentially but not allow seeking.
      const range = /^bytes=(\d+)-(\d*)$/.exec(route.request().headers().range ?? "")
      if (range && url.pathname.endsWith(".webm")) {
        const bytes = readFileSync(path)
        const start = Number(range[1])
        const end = range[2] ? Math.min(Number(range[2]), bytes.length - 1) : bytes.length - 1
        if (start > end)
          return route.fulfill({
            status: 416,
            headers: { "content-range": `bytes */${bytes.length}` },
          })
        return route.fulfill({
          status: 206,
          contentType: "video/webm",
          headers: {
            "accept-ranges": "bytes",
            "content-range": `bytes ${start}-${end}/${bytes.length}`,
          },
          body: bytes.subarray(start, end + 1),
        })
      }
      return route.fulfill({ path })
    }
    const normalized =
      url.pathname === "/index.html" ? "/" : url.pathname.replace(/\/+$/, "") || "/"
    if (normalized !== "/") {
      const prerendered = join(
        dist,
        ".prerender",
        normalized.slice(1).replaceAll("/", "__") + ".html",
      )
      if (existsSync(prerendered)) return route.fulfill({ path: prerendered })
    }
    return route.fulfill({ path: join(dist, "index.html") })
  })
  return page
}

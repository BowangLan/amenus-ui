import { fileURLToPath } from "node:url"
import { join } from "node:path"
import { existsSync } from "node:fs"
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
    if (url.pathname.startsWith("/assets/"))
      return route.fulfill({ path: join(dist, url.pathname) })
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

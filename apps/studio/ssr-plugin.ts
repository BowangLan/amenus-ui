import { existsSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs"
import { join } from "node:path"
import { fileURLToPath, pathToFileURL } from "node:url"
import { gzipSync } from "node:zlib"
import type { IncomingMessage, ServerResponse } from "node:http"
import postcss, { type AtRule, type Container } from "postcss"
import {
  build as viteBuild,
  type Plugin,
  type PluginOption,
  type ResolvedConfig,
  type ViteDevServer,
} from "vite"

const rootDir = fileURLToPath(new URL("./", import.meta.url))
const COMPRESSIBLE_RE = /^(?:text\/|application\/(?:javascript|json|xml|wasm)|image\/svg\+xml)/i

function unescapeCssIdent(ident: string): string {
  return ident.replace(/\\([0-9a-fA-F]{1,6})\s?|\\(.)/g, (_, hex?: string, ch?: string) =>
    hex ? String.fromCodePoint(parseInt(hex, 16)) : (ch ?? ""),
  )
}

function selectorMatchesUsed(selector: string, usedClasses: Set<string>): boolean {
  const classMatches = selector.match(/\.((?:\\[0-9a-fA-F]{1,6}\s?|\\.|[^\s.,:>+~[\]()#])+)/g)
  if (!classMatches) return true
  for (const raw of classMatches) {
    const cls = unescapeCssIdent(raw.slice(1))
    if (usedClasses.has(cls) || cls.startsWith("ui-") || cls.startsWith("recharts-")) {
      return true
    }
  }
  return false
}

function pruneEmptyAtRules(container: Container) {
  container.each((node) => {
    if (node.type === "atrule") {
      pruneEmptyAtRules(node)
      if (!node.nodes || node.nodes.length === 0) {
        if (!["import", "layer", "charset"].includes(node.name)) node.remove()
      }
    }
  })
}

export function extractCriticalCss(
  fullCss: string,
  usedClassList: string[],
  activeProfile = "neutral",
): string {
  const usedClasses = new Set(usedClassList)
  const root = postcss.parse(fullCss)

  const profileAttrRe = /\[data-design-system\s*=\s*"?([\w-]+)"?\]/g
  const isUnusedProfile = (text: string) => {
    const matches = [...text.matchAll(profileAttrRe)]
    if (!matches.length) return false
    return matches.every((m) => m[1] !== "neutral" && m[1] !== activeProfile)
  }

  root.walkComments((comment) => {
    comment.remove()
  })

  root.walkAtRules("scope", (atRule: AtRule) => {
    if (isUnusedProfile(atRule.params)) atRule.remove()
  })

  root.walkRules((rule) => {
    if (isUnusedProfile(rule.selector)) rule.remove()
  })

  if (activeProfile === "neutral") {
    root.walkAtRules("font-face", (atRule) => {
      atRule.remove()
    })
  }

  root.walkAtRules("layer", (layer) => {
    if (layer.params.trim() !== "utilities") return
    layer.walkRules((rule) => {
      if (
        !selectorMatchesUsed(rule.selector, usedClasses) ||
        /:(?:hover|focus|focus-visible|active)\b/.test(rule.selector)
      ) {
        rule.remove()
      }
    })
    pruneEmptyAtRules(layer)
  })

  pruneEmptyAtRules(root)
  root.walk((node) => {
    if (node.type === "rule" || node.type === "atrule") {
      node.raws.before = ""
      node.raws.between = ""
      node.raws.after = ""
      if (node.type === "rule") node.raws.semicolon = false
    } else if (node.type === "decl") {
      node.raws.before = ""
      node.raws.between = ":"
    }
  })
  return root.toString()
}

function createBootScript(validProfiles: string[], isProd: boolean): string {
  const profilesJson = JSON.stringify(validProfiles)
  return `(function(){var d=document.documentElement,p=new URLSearchParams(location.search),v=${profilesJson},s="neutral";try{var saved=localStorage.getItem("amenus.designSystem");if(saved&&v.indexOf(saved)!==-1)s=saved}catch(e){}var qp=p.get("profile");if(qp&&v.indexOf(qp)!==-1)s=qp;d.dataset.designSystem=s;var sc=p.get("scheme");if(sc==="light"||sc==="dark")d.classList.toggle("dark",sc==="dark");${
    isProd
      ? `if(location.pathname!=="/"&&location.pathname!=="/index.html")d.dataset.ssrSkip="1";`
      : ""
  }})()`
}

const INITIAL_DESKTOP_SPANS = [
  608, 432, 322, 310, 343, 266, 334, 421, 379, 317, 202, 392, 310, 383, 444, 316,
]

const INITIAL_MASONRY_CSS =
  `@media (min-width:64rem){[data-slot="block-gallery"]{grid-auto-rows:1px}` +
  INITIAL_DESKTOP_SPANS.map(
    (span, i) =>
      `[data-slot="block-gallery"]>article:nth-child(${i + 1}){grid-row-end:span ${span}${
        i >= 7 ? `;content-visibility:auto;contain-intrinsic-size:auto ${span}px` : ""
      }}`,
  ).join("") +
  "}"

const MASONRY_INLINE_SCRIPT = `(function(){var d=document.documentElement;if(d.dataset.ssrSkip)return;var s=d.dataset.designSystem;if(s){var p=document.querySelector('select[aria-label="Design system"]');if(p&&p.value!==s)p.value=s}if(window.innerWidth>=1024)return;var g=document.querySelector('[data-slot="block-gallery"]');if(!g)return;var k=Array.from(g.children),h=k.map(function(c){return Math.ceil(c.getBoundingClientRect().height)});var css='[data-slot="block-gallery"]{grid-auto-rows:1px}';for(var i=0;i<h.length;i++)if(h[i])css+='[data-slot="block-gallery"]>article:nth-child('+(i+1)+'){grid-row-end:span '+h[i]+'}';var st=document.createElement('style');st.id='studio-masonry-runtime';st.textContent=css;document.head.appendChild(st)})()`

function createGzipMiddleware() {
  const gzipByEtag = new Map<string, Buffer>()
  return (req: IncomingMessage, res: ServerResponse, next: () => void) => {
    const accept = req.headers["accept-encoding"]
    if (!accept || !String(accept).includes("gzip")) return next()
    if (req.method !== "GET" && req.method !== "HEAD") return next()

    const origWriteHead = res.writeHead.bind(res)
    const origWrite = res.write.bind(res)
    const origEnd = res.end.bind(res)
    const chunks: Buffer[] = []
    let decided = false
    let passthrough = false
    let savedStatus: number | undefined
    let savedMessage: string | undefined

    res.writeHead = ((statusCode: number, statusMessage?: unknown, headers?: unknown) => {
      savedStatus = statusCode
      let hdrs: Record<string, unknown> | undefined
      if (typeof statusMessage === "string") {
        savedMessage = statusMessage
        if (headers && typeof headers === "object") hdrs = headers as Record<string, unknown>
      } else if (statusMessage && typeof statusMessage === "object") {
        hdrs = statusMessage as Record<string, unknown>
      }
      if (hdrs) {
        for (const [k, v] of Object.entries(hdrs)) {
          if (v !== undefined) res.setHeader(k, v as string | number | readonly string[])
        }
      }
      res.statusCode = statusCode
      return res
    }) as typeof res.writeHead

    const flushHead = () => {
      if (!res.headersSent) {
        const status = savedStatus ?? res.statusCode ?? 200
        if (savedMessage !== undefined) origWriteHead(status, savedMessage)
        else origWriteHead(status)
      }
    }

    const decide = () => {
      if (decided) return
      decided = true
      const status = res.statusCode
      const ct = String(res.getHeader("content-type") ?? "")
      const ce = res.getHeader("content-encoding")
      if (status !== 200 || ce || !COMPRESSIBLE_RE.test(ct) || ct.includes("text/event-stream")) {
        passthrough = true
        flushHead()
      }
    }

    res.write = ((chunk: unknown, encoding?: unknown, cb?: unknown) => {
      decide()
      if (passthrough) {
        return origWrite(
          chunk as Parameters<typeof origWrite>[0],
          encoding as BufferEncoding,
          cb as (error: Error | null | undefined) => void,
        )
      }
      if (chunk != null) {
        chunks.push(
          Buffer.isBuffer(chunk)
            ? chunk
            : Buffer.from(
                String(chunk),
                typeof encoding === "string" ? (encoding as BufferEncoding) : "utf8",
              ),
        )
      }
      if (typeof encoding === "function") (encoding as () => void)()
      else if (typeof cb === "function") (cb as () => void)()
      return true
    }) as typeof res.write

    res.end = ((chunk?: unknown, encoding?: unknown, cb?: unknown) => {
      decide()
      if (passthrough) {
        return origEnd(
          chunk as Parameters<typeof origEnd>[0],
          encoding as BufferEncoding,
          cb as () => void,
        )
      }
      if (chunk != null && typeof chunk !== "function") {
        chunks.push(
          Buffer.isBuffer(chunk)
            ? chunk
            : Buffer.from(
                String(chunk),
                typeof encoding === "string" ? (encoding as BufferEncoding) : "utf8",
              ),
        )
      }
      const raw = Buffer.concat(chunks)
      const doneCb =
        typeof chunk === "function"
          ? (chunk as () => void)
          : typeof encoding === "function"
            ? (encoding as () => void)
            : typeof cb === "function"
              ? (cb as () => void)
              : undefined

      if (raw.length < 1024) {
        flushHead()
        return origEnd(raw, doneCb)
      }

      const etag = String(res.getHeader("etag") ?? "")
      let compressed = etag ? gzipByEtag.get(etag) : undefined
      if (!compressed) {
        compressed = gzipSync(raw, { level: 4 })
        if (etag) {
          if (gzipByEtag.size > 1024) gzipByEtag.clear()
          gzipByEtag.set(etag, compressed)
        }
      }
      res.removeHeader("content-length")
      res.setHeader("Content-Encoding", "gzip")
      res.setHeader("Vary", "Accept-Encoding")
      res.setHeader("Content-Length", String(compressed.length))
      flushHead()
      return origEnd(compressed, doneCb)
    }) as typeof res.end

    next()
  }
}

export function studioSsrPlugin({
  validProfiles,
  createSsrPlugins,
}: {
  validProfiles: string[]
  createSsrPlugins: () => PluginOption[]
}): Plugin {
  const validProfileSet = new Set(["neutral", ...validProfiles])
  let resolvedConfig: ResolvedConfig | null = null
  let devServer: ViteDevServer | null = null

  const devCache = new Map<string, { html: string; criticalCss: string }>()
  const devRenderedHtmlCache = new Map<string, string>()
  let devFullCssCache: string | null = null
  const devRenderInFlight = new Map<string, Promise<{ html: string; criticalCss: string }>>()

  async function getDevFullCss(server: ViteDevServer): Promise<string> {
    if (devFullCssCache !== null) return devFullCssCache
    const transformed = await server.transformRequest("/src/index.css?direct")
    const css = transformed?.code ?? ""
    devFullCssCache = css
    return css
  }

  async function getDevHomePayload(
    server: ViteDevServer,
    dark: boolean,
    profile: string,
  ): Promise<{ html: string; criticalCss: string }> {
    const key = `${dark ? "dark" : "light"}:${profile}`
    const cached = devCache.get(key)
    if (cached) return cached
    let pending = devRenderInFlight.get(key)
    if (!pending) {
      pending = (async () => {
        const [mod, fullCss] = await Promise.all([
          server.ssrLoadModule("/src/entry-server.tsx") as Promise<{
            renderHome: (opts: { dark: boolean; system: string }) => {
              html: string
              usedClasses: string[]
            }
          }>,
          getDevFullCss(server),
        ])
        const { html, usedClasses } = mod.renderHome({ dark, system: profile })
        const criticalCss = fullCss ? extractCriticalCss(fullCss, usedClasses, profile) : ""
        const payload = { html, criticalCss }
        devCache.set(key, payload)
        return payload
      })().finally(() => {
        devRenderInFlight.delete(key)
      })
      devRenderInFlight.set(key, pending)
    }
    return pending
  }

  return {
    name: "amenus-studio-ssr",
    configResolved(config) {
      resolvedConfig = config
    },
    configureServer(server) {
      devServer = server
      server.middlewares.use(createGzipMiddleware())
      const clearCache = (file?: string) => {
        if (
          file &&
          (file.includes("node_modules") ||
            file.includes("/dist") ||
            !/\.(?:tsx?|jsx?|css|json)$/.test(file))
        ) {
          return
        }
        devCache.clear()
        devRenderedHtmlCache.clear()
        devFullCssCache = null
      }
      server.watcher.on("change", clearCache)
      server.watcher.on("add", clearCache)
      server.watcher.on("unlink", clearCache)
      server.httpServer?.once("listening", () => {
        void getDevHomePayload(server, true, "neutral").catch(() => {
          /* Warmup is best-effort; requests will retry on demand. */
        })
      })
    },
    configurePreviewServer(server) {
      server.middlewares.use(createGzipMiddleware())
    },
    handleHotUpdate() {
      devCache.clear()
      devRenderedHtmlCache.clear()
      devFullCssCache = null
    },
    transformIndexHtml: {
      order: "post",
      async handler(html, ctx) {
        if (!devServer || resolvedConfig?.command !== "serve") return html
        const parsed = new URL(ctx.originalUrl || "/", "http://localhost")
        if (parsed.pathname !== "/" && parsed.pathname !== "/index.html") return html

        const schemeParam = parsed.searchParams.get("scheme")
        const dark = schemeParam === "light" ? false : true
        const profileParam = parsed.searchParams.get("profile")
        const profile = profileParam && validProfileSet.has(profileParam) ? profileParam : "neutral"

        const cacheKey = `${dark ? "dark" : "light"}:${profile}`
        const cachedDoc = devRenderedHtmlCache.get(cacheKey)
        if (cachedDoc) return cachedDoc

        try {
          const { html: appHtml, criticalCss } = await getDevHomePayload(devServer, dark, profile)
          const bootScript = createBootScript(["neutral", ...validProfiles], false)
          const htmlClass = dark ? ' class="dark"' : ""
          let out = html.replace(
            /<html\b[^>]*>/i,
            `<html lang="en"${htmlClass} data-design-system="${profile}">`,
          )
          const headInject = [
            `<script>${bootScript}</script>`,
            criticalCss ? `<style id="studio-critical-css">${criticalCss}</style>` : "",
            `<style id="studio-masonry-css">${INITIAL_MASONRY_CSS}</style>`,
          ].join("")
          out = out.replace("<head>", () => `<head>${headInject}`)
          out = out.replace(
            '<div id="root"></div>',
            () =>
              `<div id="root" data-ssr="home" data-ssr-dark="${dark ? "1" : "0"}" data-ssr-system="${profile}">${appHtml}</div><script>${MASONRY_INLINE_SCRIPT}</script>`,
          )
          devRenderedHtmlCache.set(cacheKey, out)
          return out
        } catch (err) {
          devServer.ssrFixStacktrace(err as Error)
          return html
        }
      },
    },
    async closeBundle() {
      if (!resolvedConfig || resolvedConfig.command !== "build" || resolvedConfig.build.ssr) return
      const outDir = resolvedConfig.build.outDir.startsWith("/")
        ? resolvedConfig.build.outDir
        : join(rootDir, resolvedConfig.build.outDir)
      const indexPath = join(outDir, "index.html")
      const assetsDir = join(outDir, "assets")
      if (!existsSync(indexPath) || !existsSync(assetsDir)) return

      const ssrOutDir = join(outDir, ".ssr-tmp")
      try {
        await viteBuild({
          root: rootDir,
          configFile: false,
          logLevel: "error",
          plugins: createSsrPlugins(),
          resolve: { tsconfigPaths: true },
          ssr: {
            noExternal: ["@amenus/ui", "@amenus/foundation-docs"],
          },
          build: {
            ssr: join(rootDir, "src/entry-server.tsx"),
            outDir: ssrOutDir,
            emptyOutDir: true,
            minify: false,
          },
        })

        const ssrEntry = readdirSync(ssrOutDir).find((f) => f.endsWith(".js") || f.endsWith(".mjs"))
        if (!ssrEntry) return
        const mod = (await import(
          pathToFileURL(join(ssrOutDir, ssrEntry)).href + `?t=${Date.now()}`
        )) as {
          renderHome: (opts: { dark: boolean; system: string }) => {
            html: string
            usedClasses: string[]
          }
        }
        const { html: appHtml, usedClasses } = mod.renderHome({ dark: true, system: "neutral" })

        const cssFile = readdirSync(assetsDir).find(
          (f) => f.startsWith("index-") && f.endsWith(".css"),
        )
        const fullCss = cssFile ? readFileSync(join(assetsDir, cssFile), "utf8") : ""
        const criticalCss = fullCss ? extractCriticalCss(fullCss, usedClasses, "neutral") : ""

        let indexHtml = readFileSync(indexPath, "utf8")
        const bootScript = createBootScript(["neutral", ...validProfiles], true)
        indexHtml = indexHtml.replace(
          /<html\b[^>]*>/i,
          '<html lang="en" class="dark" data-design-system="neutral">',
        )

        const headTop = `<script>${bootScript}</script><style>html[data-ssr-skip] #root{display:none}</style>${
          criticalCss ? `<style id="studio-critical-css">${criticalCss}</style>` : ""
        }<style id="studio-masonry-css">${INITIAL_MASONRY_CSS}</style>`
        indexHtml = indexHtml.replace("<head>", () => `<head>${headTop}`)

        if (cssFile && criticalCss) {
          const cssHref = `/assets/${cssFile}`
          const cssLinkRe = new RegExp(
            `<link\\s+rel="stylesheet"[^>]*href="${cssHref.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}"[^>]*>`,
          )
          indexHtml = indexHtml.replace(
            cssLinkRe,
            () =>
              `<link id="studio-full-css" rel="stylesheet" crossorigin href="${cssHref}" media="print" onload="this.media='all';var c=document.getElementById('studio-critical-css');if(c)c.remove()"><script>if(document.documentElement.dataset.ssrSkip||document.documentElement.dataset.designSystem!=="neutral"){var l=document.getElementById("studio-full-css");if(l)l.media="all"}</script><noscript><link rel="stylesheet" crossorigin href="${cssHref}"></noscript>`,
          )
        }

        indexHtml = indexHtml.replace(
          '<div id="root"></div>',
          () =>
            `<div id="root" data-ssr="home" data-ssr-dark="1" data-ssr-system="neutral">${appHtml}</div><script>${MASONRY_INLINE_SCRIPT}</script>`,
        )

        writeFileSync(indexPath, indexHtml)
      } finally {
        rmSync(ssrOutDir, { recursive: true, force: true })
      }
    },
  }
}

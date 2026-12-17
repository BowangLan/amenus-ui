import { catalogMeta } from "./index-catalog-meta.ts"
import { componentMeta } from "./index-component-meta.ts"
import { systemMap } from "./index-system-map.ts"
import { studioSsrPlugin } from "./ssr-plugin.ts"
import tailwindcss from "@tailwindcss/vite"
import react from "@vitejs/plugin-react"
import { defineConfig, type Plugin } from "vite"
import { generateProfileStyles, profilesDir, neutralFile } from "../../scripts/profiles.mts"

function profilesPlugin(isBuild: boolean): Plugin {
  const profiles = generateProfileStyles()
  const names = Object.fromEntries(profiles.map(({ id, name }) => [id, name]))
  const profileFonts = Object.fromEntries(profiles.map(({ id, fonts }) => [id, fonts ?? []]))
  const fonts = Array.from(new Set(profiles.flatMap(({ fonts }) => fonts ?? [])))
  const id = "virtual:profiles"
  return {
    name: "amenus-profiles",
    resolveId(source) {
      if (source === id) return "\0" + id
    },
    load(source) {
      if (source !== "\0" + id) return
      if (isBuild) {
        return [
          ...fonts.map((font) => `import "@amenus/ui/fonts/${font}.css"`),
          "export function loadProfileFonts() {}",
          "export default " + JSON.stringify(names),
        ].join("\n")
      }
      const loaders = fonts
        .map((font) => `  ${JSON.stringify(font)}: () => import("@amenus/ui/fonts/${font}.css"),`)
        .join("\n")
      return [
        `const fontLoaders = {\n${loaders}\n}`,
        `const profileFonts = ${JSON.stringify(profileFonts)}`,
        "const loaded = new Set()",
        "export function loadProfileFonts(id) {",
        "  for (const font of profileFonts[id] ?? []) {",
        "    if (loaded.has(font)) continue",
        "    loaded.add(font)",
        "    void fontLoaders[font]?.()",
        "  }",
        "}",
        "export default " + JSON.stringify(names),
      ].join("\n")
    },
    configureServer(server) {
      server.watcher.add([profilesDir, neutralFile])
      server.watcher.on("all", (_, path) => {
        if (path === neutralFile || (path.startsWith(profilesDir) && path.endsWith("profile.json")))
          void server.restart()
      })
    },
  }
}

export default defineConfig(({ command, mode }) => {
  const profiles = generateProfileStyles()
  const validProfiles = profiles.map(({ id }) => id)
  return {
    plugins: [
      react(),
      profilesPlugin(command === "build"),
      catalogMeta(),
      systemMap(),
      componentMeta(),
      tailwindcss(),
      studioSsrPlugin({
        validProfiles,
        createSsrPlugins: () => [
          react(),
          {
            name: "amenus-ssr-stubs",
            resolveId(source) {
              if (source === "virtual:profiles") return "\0virtual:profiles"
              if (source === "virtual:system-map" || source === "virtual:component-meta")
                return "\0" + source
              if (
                source.endsWith("/impact-page") ||
                source.endsWith("/json-parity-page") ||
                source.endsWith("/system-map-page") ||
                source.endsWith("/component-detail-route") ||
                source.endsWith("/block-detail") ||
                source.endsWith("/guide-detail")
              )
                return "\0ssr-lazy-stub"
            },
            load(source) {
              if (source === "\0virtual:profiles") {
                const names = Object.fromEntries(profiles.map(({ id, name }) => [id, name]))
                return (
                  "export function loadProfileFonts() {}\nexport default " + JSON.stringify(names)
                )
              }
              if (source === "\0virtual:system-map" || source === "\0virtual:component-meta")
                return "export default {}"
              if (source === "\0ssr-lazy-stub")
                return "export default function Stub() { return null }"
            },
          },
          catalogMeta(),
        ],
      }),
      {
        name: "amenus-react-scan",
        apply: "serve",
        transformIndexHtml: {
          order: "pre",
          handler: () =>
            mode === "scan"
              ? [
                  {
                    tag: "script",
                    attrs: { type: "module" },
                    children: 'import "react-scan/dist/auto.global.js"',
                    injectTo: "head-prepend",
                  },
                ]
              : [],
        },
      },
    ],
    resolve: { tsconfigPaths: true },
    server: { port: 3000, strictPort: true },
  }
})

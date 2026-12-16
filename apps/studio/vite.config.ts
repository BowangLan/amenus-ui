import { componentMeta } from "./index-component-meta.ts"
import { systemMap } from "./index-system-map.ts"
import tailwindcss from "@tailwindcss/vite"
import react from "@vitejs/plugin-react"
import { defineConfig, type Plugin } from "vite"
import { generateProfileStyles, profilesDir, neutralFile } from "../../scripts/profiles.mts"

function profilesPlugin(): Plugin {
  const profiles = generateProfileStyles()
  const names = Object.fromEntries(profiles.map(({ id, name }) => [id, name]))
  const fonts = new Set(profiles.flatMap(({ fonts }) => fonts ?? []))
  const id = "virtual:profiles"
  return {
    name: "amenus-profiles",
    resolveId(source) {
      if (source === id) return "\0" + id
    },
    load(source) {
      if (source !== "\0" + id) return
      return [
        ...Array.from(fonts, (font) => `import "@amenus/ui/fonts/${font}.css"`),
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

export default defineConfig(({ mode }) => ({
  plugins: [
    react(),
    profilesPlugin(),
    systemMap(),
    componentMeta(),
    tailwindcss(),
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
}))

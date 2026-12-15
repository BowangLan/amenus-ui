import { systemMap } from "./index-system-map.ts"
import tailwindcss from "@tailwindcss/vite"
import react from "@vitejs/plugin-react"
import { defineConfig } from "vite"

export default defineConfig(({ mode }) => ({
  plugins: [
    react(),
    systemMap(),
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

import { readdirSync, readFileSync } from "node:fs"
import { fileURLToPath } from "node:url"
import ts from "typescript"
import type { Plugin } from "vite"

export interface CatalogItemMeta {
  id: string
  title: string
  category:
    | "foundations"
    | "forms"
    | "feedback"
    | "layout"
    | "navigation"
    | "overlays"
    | "conversation"
  status?: "published" | "in-progress"
}

export interface BlockVariantMeta {
  id: string
  title: string
  componentIds: string[]
}

export interface BlockMeta {
  id: string
  title: string
  /** Components imported by any variant. */
  componentIds: string[]
  variants: BlockVariantMeta[]
}

const showcaseFiles = [
  "foundations.tsx",
  "forms.tsx",
  "feedback.tsx",
  "layout-display.tsx",
  "navigation.tsx",
  "overlays.tsx",
  "conversation.tsx",
] as const

// Keep the homepage reading order independent of file names.
const blockOrder: string[] = []

function getStringProp(obj: ts.ObjectLiteralExpression, key: string): string | undefined {
  for (const prop of obj.properties) {
    if (!ts.isPropertyAssignment(prop)) continue
    const name = ts.isIdentifier(prop.name)
      ? prop.name.text
      : ts.isStringLiteral(prop.name)
        ? prop.name.text
        : undefined
    if (name !== key) continue
    if (
      ts.isStringLiteral(prop.initializer) ||
      ts.isNoSubstitutionTemplateLiteral(prop.initializer)
    )
      return prop.initializer.text
  }
  return undefined
}

export function indexCatalogMeta(watch: (path: string) => void = () => {}): CatalogItemMeta[] {
  const dir = fileURLToPath(new URL("./src/components/showcase/", import.meta.url))
  const items: CatalogItemMeta[] = []
  for (const file of showcaseFiles) {
    const fullPath = dir + file
    watch(fullPath)
    const source = readFileSync(fullPath, "utf8")
    const sf = ts.createSourceFile(file, source, ts.ScriptTarget.Latest, true)
    for (const stmt of sf.statements) {
      if (!ts.isVariableStatement(stmt)) continue
      for (const decl of stmt.declarationList.declarations) {
        if (
          !ts.isIdentifier(decl.name) ||
          !decl.name.text.endsWith("Items") ||
          !decl.initializer ||
          !ts.isArrayLiteralExpression(decl.initializer)
        )
          continue
        for (const el of decl.initializer.elements) {
          if (!ts.isObjectLiteralExpression(el)) continue
          const id = getStringProp(el, "id")
          const title = getStringProp(el, "title")
          const category = getStringProp(el, "category") as CatalogItemMeta["category"] | undefined
          const status = getStringProp(el, "status") as CatalogItemMeta["status"] | undefined
          if (!id || !title || !category) continue
          items.push(status ? { id, title, category, status } : { id, title, category })
        }
      }
    }
  }
  return items
}

function titleCase(id: string) {
  return id
    .split("-")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ")
}

function componentImports(source: string) {
  return Array.from(
    source.matchAll(/from\s+["']@amenus\/ui\/components\/([\w-]+)["']/g),
    (match) => match[1]!,
  )
}

// Each block is a folder of variants: packages/ui/src/blocks/<block>/<variant>.tsx.
// Variants sort by file name, with default.tsx first.
export function indexBlockMeta(watch: (path: string) => void = () => {}): BlockMeta[] {
  const dir = fileURLToPath(new URL("../../packages/ui/src/blocks/", import.meta.url))
  const blockIds = readdirSync(dir, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name)
    .sort()
  return blockIds
    .map((id) => {
      const variants = readdirSync(dir + id)
        .filter((file) => file.endsWith(".tsx"))
        .map((file) => file.slice(0, -4))
        .sort((a, b) => Number(b === "default") - Number(a === "default") || a.localeCompare(b))
        .map((variantId) => {
          const fullPath = dir + id + "/" + variantId + ".tsx"
          watch(fullPath)
          return {
            id: variantId,
            title: titleCase(variantId),
            componentIds: [...new Set(componentImports(readFileSync(fullPath, "utf8")))].sort(),
          }
        })
      return {
        id,
        title: titleCase(id),
        componentIds: [...new Set(variants.flatMap((variant) => variant.componentIds))].sort(),
        variants,
      }
    })
    .filter((block) => block.variants.length)
    .sort((a, b) => blockOrder.indexOf(a.id) - blockOrder.indexOf(b.id))
}

export function catalogMeta(): Plugin {
  const catalogId = "virtual:catalog-meta"
  const blockId = "virtual:block-meta"
  const showcaseDir = fileURLToPath(new URL("./src/components/showcase/", import.meta.url))
  const blocksDir = fileURLToPath(new URL("../../packages/ui/src/blocks/", import.meta.url))
  return {
    name: "amenus-catalog-meta",
    resolveId(source) {
      if (source === catalogId) return "\0" + catalogId
      if (source === blockId) return "\0" + blockId
    },
    load(source) {
      if (source === "\0" + catalogId) {
        return (
          "export default " + JSON.stringify(indexCatalogMeta((path) => this.addWatchFile(path)))
        )
      }
      if (source === "\0" + blockId) {
        return "export default " + JSON.stringify(indexBlockMeta((path) => this.addWatchFile(path)))
      }
    },
    configureServer(server) {
      const invalidate = (id: string) => {
        const mod = server.moduleGraph.getModuleById("\0" + id)
        if (mod) server.moduleGraph.invalidateModule(mod)
      }
      server.watcher.on("all", (_, path) => {
        if (path.startsWith(showcaseDir) && showcaseFiles.some((f) => path.endsWith("/" + f))) {
          invalidate(catalogId)
        }
        if (path.startsWith(blocksDir) && path.endsWith(".tsx")) {
          invalidate(blockId)
        }
      })
    },
  }
}

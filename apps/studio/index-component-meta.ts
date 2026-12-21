import { readFileSync, readdirSync } from "node:fs"
import { fileURLToPath } from "node:url"
import ts from "typescript"
import type { Plugin } from "vite"
import {
  controlLayout,
  controlSizes,
  emphasis,
  intents,
  surfaceVariants,
} from "../../packages/ui/src/system/recipes/hooks.ts"

export interface PropInfo {
  name: string
  type: string
  required: boolean
  defaultValue?: string
}

export interface ComponentPartInfo {
  name: string
  kind: "component" | "hook" | "helper"
  slots: string[]
  hooks: string[]
  extendsType?: string
  props: PropInfo[]
  rendersChildren: string[]
}

export interface ComponentMeta {
  id: string
  file: string
  lineCount: number
  upstream: string[]
  componentDeps: string[]
  foundationHelpers: string[]
  parts: ComponentPartInfo[]
  anatomyCode: string
  importSnippet: string
}

type VariantMap = Record<string, { values: string[]; defaultValue?: string }>

const KNOWN_FOUNDATION_VARIANTS: Record<string, Record<string, string[]>> = {
  surfaceVariants: {
    intent: Object.keys(surfaceVariants.intent),
    variant: Object.keys(surfaceVariants.variant),
  },
  controlLayout: {
    size: Object.keys(controlLayout.size),
    iconOnly: ["boolean"],
  },
  controlSizes: {
    size: Object.keys(controlSizes),
  },
  intents: {
    intent: Object.keys(intents),
  },
  emphasis: {
    variant: Object.keys(emphasis),
  },
}

const KNOWN_FOUNDATION_VALUE_MAPS: Record<string, string[]> = {
  controlSizes: Object.keys(controlSizes),
  intents: Object.keys(intents),
  emphasis: Object.keys(emphasis),
  "controlLayout.size": Object.keys(controlLayout.size),
  "surfaceVariants.variant": Object.keys(surfaceVariants.variant),
  "surfaceVariants.intent": Object.keys(surfaceVariants.intent),
}

function propKeyName(name: ts.PropertyName, sf: ts.SourceFile): string {
  if (ts.isIdentifier(name) || ts.isStringLiteral(name) || ts.isNumericLiteral(name)) {
    return name.text
  }
  return name.getText(sf).replace(/^["']|["']$/g, "")
}

function formatUnion(values: string[]): string {
  if (values.length === 1 && values[0] === "boolean") return "boolean"
  if (values.every((v) => v === "true" || v === "false")) return "boolean"
  return values.map((v) => `"${v}"`).join(" | ")
}

function extractCvaVariants(sf: ts.SourceFile): Map<string, VariantMap> {
  const result = new Map<string, VariantMap>()

  function visit(node: ts.Node) {
    if (
      ts.isVariableDeclaration(node) &&
      ts.isIdentifier(node.name) &&
      node.initializer &&
      ts.isCallExpression(node.initializer) &&
      ts.isIdentifier(node.initializer.expression) &&
      node.initializer.expression.text === "cva"
    ) {
      const varName = node.name.text
      const configArg = node.initializer.arguments[1]
      if (configArg && ts.isObjectLiteralExpression(configArg)) {
        const variants: VariantMap = {}
        let defaultVariantsNode: ts.ObjectLiteralExpression | undefined

        for (const prop of configArg.properties) {
          if (!ts.isPropertyAssignment(prop)) continue
          const key = propKeyName(prop.name, sf)
          if (key === "variants") {
            if (ts.isObjectLiteralExpression(prop.initializer)) {
              for (const vProp of prop.initializer.properties) {
                if (ts.isSpreadAssignment(vProp)) {
                  const spreadName = vProp.expression.getText(sf)
                  const known = KNOWN_FOUNDATION_VARIANTS[spreadName]
                  if (known) {
                    for (const [k, vals] of Object.entries(known)) {
                      variants[k] = { values: [...vals] }
                    }
                  }
                } else if (ts.isPropertyAssignment(vProp)) {
                  const vName = propKeyName(vProp.name, sf)
                  if (ts.isObjectLiteralExpression(vProp.initializer)) {
                    const vals: string[] = []
                    for (const opt of vProp.initializer.properties) {
                      if (ts.isSpreadAssignment(opt)) {
                        const spreadText = opt.expression.getText(sf)
                        const knownVals = KNOWN_FOUNDATION_VALUE_MAPS[spreadText]
                        if (knownVals) vals.push(...knownVals)
                      } else if (
                        ts.isPropertyAssignment(opt) ||
                        ts.isShorthandPropertyAssignment(opt)
                      ) {
                        vals.push(propKeyName(opt.name, sf))
                      }
                    }
                    variants[vName] = { values: [...new Set(vals)] }
                  } else {
                    const refText = vProp.initializer.getText(sf)
                    const knownVals = KNOWN_FOUNDATION_VALUE_MAPS[refText]
                    if (knownVals) {
                      variants[vName] = { values: [...knownVals] }
                    }
                  }
                }
              }
            } else {
              const refName = prop.initializer.getText(sf)
              const known = KNOWN_FOUNDATION_VARIANTS[refName]
              if (known) {
                for (const [k, vals] of Object.entries(known)) {
                  variants[k] = { values: [...vals] }
                }
              }
            }
          } else if (key === "defaultVariants" && ts.isObjectLiteralExpression(prop.initializer)) {
            defaultVariantsNode = prop.initializer
          }
        }

        if (defaultVariantsNode) {
          for (const dProp of defaultVariantsNode.properties) {
            if (ts.isPropertyAssignment(dProp)) {
              const dName = propKeyName(dProp.name, sf)
              const val = dProp.initializer.getText(sf)
              if (variants[dName]) {
                variants[dName]!.defaultValue = val
              }
            }
          }
        }

        result.set(varName, variants)
      }
    }
    ts.forEachChild(node, visit)
  }

  visit(sf)
  return result
}

function cleanTypeText(text: string): string {
  return text.replace(/\s+/g, " ").trim()
}

function extractPropsFromTypeNode(
  typeNode: ts.TypeNode | undefined,
  sf: ts.SourceFile,
  cvaMap: Map<string, VariantMap>,
  defaults: Map<string, string>,
  typeAliases: Map<string, ts.TypeNode>,
): { props: PropInfo[]; extendsTypes: string[] } {
  const props: PropInfo[] = []
  const seen = new Set<string>()
  const extendsTypes: string[] = []

  function addProp(info: PropInfo) {
    if (seen.has(info.name)) return
    seen.add(info.name)
    const def = defaults.get(info.name) ?? info.defaultValue
    props.push({
      ...info,
      defaultValue: def,
      required: info.required && def === undefined,
    })
  }

  function walkType(node: ts.TypeNode | undefined, depth = 0) {
    if (!node || depth > 4) return

    if (ts.isParenthesizedTypeNode(node)) {
      walkType(node.type, depth + 1)
      return
    }

    if (ts.isIntersectionTypeNode(node)) {
      for (const member of node.types) {
        walkType(member, depth + 1)
      }
      return
    }

    if (ts.isTypeLiteralNode(node)) {
      for (const member of node.members) {
        if (ts.isPropertySignature(member) && member.name) {
          const name = propKeyName(member.name, sf)
          if (name === "className" || name === "children") continue
          // FieldSize is the shared control size union. Spell it out so the
          // inspector's prop controls can list its values.
          const typeText = member.type
            ? cleanTypeText(member.type.getText(sf)).replace(
                /\bFieldSize\b/,
                formatUnion(Object.keys(controlSizes)),
              )
            : "unknown"
          addProp({
            name,
            type: typeText,
            required: !member.questionToken,
          })
        }
      }
      return
    }

    if (ts.isTypeReferenceNode(node)) {
      const typeName = node.typeName.getText(sf)

      // VariantProps<typeof fooVariants>
      if (typeName === "VariantProps" && node.typeArguments?.[0]) {
        const arg = node.typeArguments[0]
        if (ts.isTypeQueryNode(arg)) {
          const cvaName = arg.exprName.getText(sf)
          const map = cvaMap.get(cvaName)
          if (map) {
            for (const [vName, info] of Object.entries(map)) {
              addProp({
                name: vName,
                type: formatUnion(info.values),
                required: false,
                defaultValue: info.defaultValue,
              })
            }
            return
          }
        }
      }

      // Local interface or type alias
      const alias = typeAliases.get(typeName)
      if (alias) {
        walkType(alias, depth + 1)
        return
      }

      // Built-in / primitive base props
      const raw = cleanTypeText(node.getText(sf))
      if (!extendsTypes.includes(raw)) {
        extendsTypes.push(raw)
      }
      return
    }

    const raw = cleanTypeText(node.getText(sf))
    if (raw && !extendsTypes.includes(raw)) {
      extendsTypes.push(raw)
    }
  }

  walkType(typeNode)
  return { props, extendsTypes }
}

function extractDefaultsFromParam(param: ts.ParameterDeclaration | undefined, sf: ts.SourceFile) {
  const defaults = new Map<string, string>()
  if (!param || !ts.isObjectBindingPattern(param.name)) return defaults
  for (const el of param.name.elements) {
    if (el.initializer && ts.isIdentifier(el.name)) {
      const key = el.propertyName ? propKeyName(el.propertyName, sf) : el.name.text
      defaults.set(key, cleanTypeText(el.initializer.getText(sf)))
    }
  }
  return defaults
}

function buildAnatomySnippet(id: string, componentParts: ComponentPartInfo[]): string {
  const names = componentParts.map((p) => p.name)
  if (names.length === 0) return ""
  if (names.length === 1) {
    const name = names[0]!
    if (
      [
        "Input",
        "Separator",
        "Skeleton",
        "Spinner",
        "Progress",
        "Checkbox",
        "Switch",
        "Slider",
      ].includes(name)
    ) {
      return `<${name} />`
    }
    return `<${name}>…</${name}>`
  }

  // Group into root, trigger, content/popup/list, header/title/description, body/items, footer/close
  const root = names[0]!
  const rest = names.slice(1)

  // Special-case well-known flat/paired components
  if (id === "button") {
    return `<Button variant="default" size="default">\n  Save changes\n</Button>`
  }
  if (id === "avatar") {
    return `<Avatar>\n  <AvatarImage src="…" alt="…" />\n  <AvatarFallback>AL</AvatarFallback>\n  <AvatarBadge />\n</Avatar>`
  }
  if (id === "card") {
    return `<Card>\n  <CardHeader>\n    <CardTitle>…</CardTitle>\n    <CardDescription>…</CardDescription>\n    <CardAction>…</CardAction>\n  </CardHeader>\n  <CardContent>…</CardContent>\n  <CardFooter>…</CardFooter>\n</Card>`
  }
  if (id === "table") {
    return `<Table>\n  <TableHeader>\n    <TableRow>\n      <TableHead>…</TableHead>\n    </TableRow>\n  </TableHeader>\n  <TableBody>\n    <TableRow>\n      <TableCell>…</TableCell>\n    </TableRow>\n  </TableBody>\n</Table>`
  }
  if (id === "tabs") {
    return `<Tabs defaultValue="tab-1">\n  <TabsList>\n    <TabsTrigger value="tab-1">…</TabsTrigger>\n    <TabsTrigger value="tab-2">…</TabsTrigger>\n  </TabsList>\n  <TabsContent value="tab-1">…</TabsContent>\n</Tabs>`
  }
  if (id === "breadcrumb") {
    return `<Breadcrumb>\n  <BreadcrumbList>\n    <BreadcrumbItem>\n      <BreadcrumbLink href="/">…</BreadcrumbLink>\n    </BreadcrumbItem>\n    <BreadcrumbSeparator />\n    <BreadcrumbItem>\n      <BreadcrumbPage>…</BreadcrumbPage>\n    </BreadcrumbItem>\n  </BreadcrumbList>\n</Breadcrumb>`
  }
  if (id === "accordion") {
    return `<Accordion>\n  <AccordionItem value="item-1">\n    <AccordionTrigger>…</AccordionTrigger>\n    <AccordionContent>…</AccordionContent>\n  </AccordionItem>\n</Accordion>`
  }
  if (id === "select") {
    return `<Select>\n  <SelectTrigger>\n    <SelectValue placeholder="…" />\n  </SelectTrigger>\n  <SelectContent>\n    <SelectGroup>\n      <SelectLabel>…</SelectLabel>\n      <SelectItem value="a">…</SelectItem>\n    </SelectGroup>\n  </SelectContent>\n</Select>`
  }
  if (id === "dialog" || id === "alert-dialog" || id === "sheet" || id === "drawer") {
    const p = root
    const hasAction = rest.includes(`${p}Action`)
    const hasCancel = rest.includes(`${p}Cancel`)
    const footerInner =
      hasAction && hasCancel
        ? `\n      <${p}Cancel>Cancel</${p}Cancel>\n      <${p}Action>Continue</${p}Action>\n    `
        : "…"
    return `<${p}>\n  <${p}Trigger>…</${p}Trigger>\n  <${p}Content>\n    <${p}Header>\n      <${p}Title>…</${p}Title>\n      <${p}Description>…</${p}Description>\n    </${p}Header>\n    <${p}Footer>${footerInner}</${p}Footer>\n  </${p}Content>\n</${p}>`
  }
  if (id === "dropdown-menu" || id === "context-menu") {
    const p = root
    return `<${p}>\n  <${p}Trigger>…</${p}Trigger>\n  <${p}Content>\n    <${p}Group>\n      <${p}Label>…</${p}Label>\n      <${p}Item>…</${p}Item>\n    </${p}Group>\n    <${p}Separator />\n    <${p}Item variant="destructive">…</${p}Item>\n  </${p}Content>\n</${p}>`
  }
  if (id === "popover" || id === "hover-card" || id === "tooltip") {
    const p = root
    const hasTitle = rest.includes(`${p}Title`)
    const contentInner = hasTitle
      ? `\n    <${p}Header>\n      <${p}Title>…</${p}Title>\n      <${p}Description>…</${p}Description>\n    </${p}Header>\n  `
      : "…"
    return `<${p}>\n  <${p}Trigger>…</${p}Trigger>\n  <${p}Content>${contentInner}</${p}Content>\n</${p}>`
  }

  // Generic smart nesting: Trigger & Content if present, otherwise clean indented children
  const trigger = rest.find((n) => n.endsWith("Trigger"))
  const content = rest.find(
    (n) => n.endsWith("Content") || n.endsWith("List") || n.endsWith("Group"),
  )
  const others = rest.filter(
    (n) =>
      n !== trigger &&
      n !== content &&
      !n.endsWith("Portal") &&
      !n.endsWith("Overlay") &&
      !n.endsWith("Backdrop"),
  )

  if (trigger && content) {
    const inner = others
      .slice(0, 5)
      .map((n) => `    <${n} />`)
      .join("\n")
    return `<${root}>\n  <${trigger} />\n  <${content}>${inner ? `\n${inner}\n  ` : "…"}</${content}>\n</${root}>`
  }

  const children = rest
    .filter((n) => !n.endsWith("Portal") && !n.endsWith("Overlay"))
    .slice(0, 6)
    .map((n) => `  <${n} />`)
    .join("\n")
  return `<${root}>\n${children}\n</${root}>`
}

function toPascalCase(id: string): string {
  return id
    .split("-")
    .map((part) => (part ? part[0]!.toUpperCase() + part.slice(1) : ""))
    .join("")
}

function buildImportSnippet(id: string, parts: ComponentPartInfo[]): string {
  const primary = parts.filter((p) => p.kind !== "helper").map((p) => p.name)
  const names = (primary.length ? primary : parts.map((p) => p.name)).slice(0, 6)
  if (names.length === 0) return `import "@amenus/ui/components/${id}"`
  const joined = names.join(", ")
  if (joined.length > 56) {
    return `import {\n  ${names.join(",\n  ")},\n} from "@amenus/ui/components/${id}"`
  }
  return `import { ${joined} } from "@amenus/ui/components/${id}"`
}

function parseComponentFile(id: string, source: string): ComponentMeta {
  const sf = ts.createSourceFile(
    `${id}.tsx`,
    source,
    ts.ScriptTarget.Latest,
    true,
    ts.ScriptKind.TSX,
  )
  const cvaMap = extractCvaVariants(sf)

  const upstream = new Set<string>()
  const componentDeps = new Set<string>()
  const foundationHelpers = new Set<string>()
  const exportedNames = new Set<string>()
  const typeAliases = new Map<string, ts.TypeNode>()
  const funcDecls = new Map<
    string,
    {
      node: ts.Node
      param?: ts.ParameterDeclaration
      bodyText: string
    }
  >()

  // 1. Collect imports, exports, type aliases, and top-level declarations.
  for (const stmt of sf.statements) {
    if (ts.isImportDeclaration(stmt) && ts.isStringLiteral(stmt.moduleSpecifier)) {
      const mod = stmt.moduleSpecifier.text
      if (mod.startsWith("@amenus/ui/components/")) {
        componentDeps.add(mod.slice("@amenus/ui/components/".length))
      } else if (mod === "@amenus/ui/system/recipes/hooks") {
        if (
          stmt.importClause?.namedBindings &&
          ts.isNamedImports(stmt.importClause.namedBindings)
        ) {
          for (const el of stmt.importClause.namedBindings.elements) {
            if (!el.isTypeOnly) foundationHelpers.add(el.name.text)
          }
        }
      } else if (
        !mod.startsWith(".") &&
        !mod.startsWith("@amenus/") &&
        mod !== "react" &&
        mod !== "class-variance-authority"
      ) {
        upstream.add(mod)
      }
    }

    if (ts.isExportDeclaration(stmt) && stmt.exportClause && ts.isNamedExports(stmt.exportClause)) {
      for (const el of stmt.exportClause.elements) {
        if (!el.isTypeOnly) {
          exportedNames.add((el.propertyName ?? el.name).text)
        }
      }
    }

    const isExported =
      ts.canHaveModifiers(stmt) &&
      ts.getModifiers(stmt)?.some((m) => m.kind === ts.SyntaxKind.ExportKeyword)

    if (ts.isTypeAliasDeclaration(stmt)) {
      typeAliases.set(stmt.name.text, stmt.type)
    }

    if (ts.isFunctionDeclaration(stmt) && stmt.name) {
      const name = stmt.name.text
      if (isExported) exportedNames.add(name)
      funcDecls.set(name, {
        node: stmt,
        param: stmt.parameters[0],
        bodyText: stmt.getText(sf),
      })
    }

    if (ts.isVariableStatement(stmt)) {
      for (const decl of stmt.declarationList.declarations) {
        if (!ts.isIdentifier(decl.name)) continue
        const name = decl.name.text
        if (isExported) exportedNames.add(name)
        const init = decl.initializer
        if (init && (ts.isArrowFunction(init) || ts.isFunctionExpression(init))) {
          funcDecls.set(name, {
            node: decl,
            param: init.parameters[0],
            bodyText: decl.getText(sf),
          })
        } else {
          funcDecls.set(name, {
            node: decl,
            bodyText: decl.getText(sf),
          })
        }
      }
    }
  }

  const exportedList = [...exportedNames]
  const parts: ComponentPartInfo[] = []

  for (const name of exportedList) {
    const decl = funcDecls.get(name)
    const isHook = name.startsWith("use") && name.length > 3 && /[A-Z]/.test(name[3]!)
    const isComponent = /^[A-Z]/.test(name)
    const kind: ComponentPartInfo["kind"] = isComponent ? "component" : isHook ? "hook" : "helper"

    const bodyText = decl?.bodyText ?? ""
    const slots = [
      ...new Set([
        ...[...bodyText.matchAll(/data-(?:slot|sidebar)=["']([\w-]+)["']/g)].map((m) => m[1]!),
        ...[...bodyText.matchAll(/\b(?:slot|sidebar):\s*["']([\w-]+)["']/g)].map((m) => m[1]!),
      ]),
    ]

    // Collect CSS hooks used in this part's body or its referenced cva() / foundation helpers
    const hooksSet = new Set<string>()
    for (const m of bodyText.matchAll(/(?<![\w-])(ui-[\w-]+)/g)) {
      hooksSet.add("." + m[1]!)
    }
    if (bodyText.includes("overlayVariants")) {
      const surfaceMatch = bodyText.match(/overlayVariants\(\s*\{\s*surface:\s*["'](\w+)["']/)
      if (surfaceMatch?.[1]) {
        const map: Record<string, string[]> = {
          menu: [".ui-menu", ".ui-action-menu"],
          list: [".ui-menu"],
          popover: [".ui-popover"],
          dialog: [".ui-dialog"],
        }
        for (const h of map[surfaceMatch[1]] ?? []) hooksSet.add(h)
      }
    }
    if (bodyText.includes("fieldVariants")) {
      hooksSet.add(".ui-field")
      if (bodyText.includes('"entry"')) hooksSet.add(".ui-entry")
      if (bodyText.includes('"picker"')) hooksSet.add(".ui-picker")
      if (bodyText.includes('"group"')) hooksSet.add(".ui-field-group")
      if (bodyText.includes('"composer"')) hooksSet.add(".ui-composer")
    }
    if (bodyText.includes("pickerTriggerVariants")) {
      hooksSet.add(".ui-field")
      hooksSet.add(".ui-picker")
    }
    if (bodyText.includes("menuItemClass")) hooksSet.add(".ui-menu-item")
    if (bodyText.includes("toolbarVariants")) hooksSet.add(".ui-toolbar")
    for (const [cvaName] of cvaMap) {
      if (bodyText.includes(cvaName)) {
        const cvaDecl = funcDecls.get(cvaName)
        if (cvaDecl) {
          for (const m of cvaDecl.bodyText.matchAll(/(?<![\w-])(ui-[\w-]+)/g)) {
            hooksSet.add("." + m[1]!)
          }
        }
      }
    }

    const defaults = extractDefaultsFromParam(decl?.param, sf)
    const { props, extendsTypes } = extractPropsFromTypeNode(
      decl?.param?.type,
      sf,
      cvaMap,
      defaults,
      typeAliases,
    )

    const rendersChildren = isComponent
      ? exportedList.filter(
          (other) =>
            other !== name && /^[A-Z]/.test(other) && new RegExp(`<${other}\\b`).test(bodyText),
        )
      : []

    parts.push({
      name,
      kind,
      slots,
      hooks: [...hooksSet].sort(),
      extendsType: extendsTypes.length ? extendsTypes.join(" & ") : undefined,
      props,
      rendersChildren,
    })
  }

  const rootName = toPascalCase(id)
  const declOrder = [...funcDecls.keys()]
  const kindRank: Record<ComponentPartInfo["kind"], number> = {
    component: 0,
    hook: 1,
    helper: 2,
  }
  parts.sort((a, b) => {
    if (a.name === rootName) return -1
    if (b.name === rootName) return 1
    if (kindRank[a.kind] !== kindRank[b.kind]) return kindRank[a.kind] - kindRank[b.kind]
    const ai = declOrder.indexOf(a.name)
    const bi = declOrder.indexOf(b.name)
    if (ai !== -1 && bi !== -1) return ai - bi
    return a.name.localeCompare(b.name)
  })

  const componentParts = parts.filter((p) => p.kind === "component")

  return {
    id,
    file: `packages/ui/src/components/${id}.tsx`,
    lineCount: source.split("\n").length,
    upstream: [...upstream].sort(),
    componentDeps: [...componentDeps].sort(),
    foundationHelpers: [...foundationHelpers].sort(),
    parts,
    anatomyCode: buildAnatomySnippet(id, componentParts),
    importSnippet: buildImportSnippet(id, parts),
  }
}

export function indexComponentMeta(watch: (path: string) => void = () => {}) {
  const dir = fileURLToPath(new URL("../../packages/ui/src/components/", import.meta.url))
  const entries = readdirSync(dir)
    .filter((file) => file.endsWith(".tsx"))
    .sort()
    .map((file) => {
      const id = file.slice(0, -4)
      const fullPath = dir + file
      watch(fullPath)
      const source = readFileSync(fullPath, "utf8")
      return [id, parseComponentFile(id, source)] as const
    })
  return Object.fromEntries(entries) as Record<string, ComponentMeta>
}

export function componentMeta(): Plugin {
  const id = "virtual:component-meta"
  return {
    name: "amenus-component-meta",
    resolveId(source) {
      if (source === id) return "\0" + id
    },
    load(source) {
      if (source === "\0" + id) {
        return (
          "export default " + JSON.stringify(indexComponentMeta((path) => this.addWatchFile(path)))
        )
      }
    },
  }
}

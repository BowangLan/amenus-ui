import { useEffect, useMemo, useState, type MouseEventHandler, type ReactNode } from "react"
import {
  ArrowUpRight,
  Boxes,
  Braces,
  CodeXml,
  FileCode2,
  Network,
  Palette,
  SlidersHorizontal,
} from "@amenus/ui/lib/icons"
import { Badge } from "@amenus/ui/components/badge"
import { Button } from "@amenus/ui/components/button"
import {
  CodeBlock,
  CodeBlockActions,
  CodeBlockContent,
  CodeBlockCopyButton,
  CodeBlockHeader,
  CodeBlockLine,
  CodeBlockTitle,
} from "@amenus/ui/components/code-block"
import systemMapData from "virtual:system-map"
import type { ComponentMeta, ComponentPartInfo } from "../../../index-component-meta"
import { impactUrl } from "../../lib/impact"
import { BLOCKS_META } from "./block-meta"
import { getCatalogItemById } from "./catalog-meta"
import { systems } from "./design-systems"
import type { ComponentUseCase } from "./guides/types"

function useDesignSystemState() {
  const [state, setState] = useState({
    system: "neutral",
    dark: true,
    mounted: false,
  })

  useEffect(() => {
    const root = document.documentElement
    const sync = () =>
      setState({
        system: root.dataset.designSystem || "neutral",
        dark: root.classList.contains("dark"),
        mounted: true,
      })
    sync()
    const observer = new MutationObserver(sync)
    observer.observe(root, {
      attributes: true,
      attributeFilter: ["data-design-system", "class"],
    })
    return () => observer.disconnect()
  }, [])

  return state
}

function isColorValue(value: string): boolean {
  const trimmed = value.trim()
  return (
    /^(?:#[0-9a-f]{3,8}|(?:rgb|rgba|hsl|hsla|oklch|oklab|lab|lch|color)\()/i.test(trimmed) ||
    trimmed === "transparent"
  )
}

export function HighlightedCodeBlock({
  title,
  code,
  language = "tsx",
  lineNumbers = false,
  className,
}: {
  title: string
  code: string
  language?: "tsx" | "ts" | "css"
  lineNumbers?: boolean
  className?: string
}) {
  const [highlighted, setHighlighted] = useState<{
    code: string
    lines: ReactNode[] | null
  } | null>(null)

  useEffect(() => {
    let ignore = false
    import("@amenus/ui/lib/highlighter")
      .then(({ highlightCode }) => highlightCode(code, language))
      .then((result) => {
        if (!ignore) setHighlighted({ code, lines: result })
      })
      .catch(() => {
        /* Plain text fallback stays visible if syntax highlighting cannot load. */
      })
    return () => {
      ignore = true
    }
  }, [code, language])

  const lines = highlighted?.code === code ? highlighted.lines : null

  return (
    <CodeBlock size="sm" className={className}>
      <CodeBlockHeader className="border-b bg-muted/40 pb-2">
        <CodeBlockTitle>
          <FileCode2 className="text-muted-foreground" />
          {title}
        </CodeBlockTitle>
        <CodeBlockActions>
          <CodeBlockCopyButton value={code} title={`Copy ${title}`} size="icon-sm" />
        </CodeBlockActions>
      </CodeBlockHeader>
      <CodeBlockContent lineNumbers={lineNumbers} className="max-h-[28rem] overscroll-contain">
        {(lines ?? code.split("\n")).map((line, index) => (
          <CodeBlockLine key={index}>{line}</CodeBlockLine>
        ))}
      </CodeBlockContent>
    </CodeBlock>
  )
}

function SectionHeading({
  id,
  title,
  description,
  action,
}: {
  id: string
  title: string
  description?: string
  action?: ReactNode
}) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-3">
      <div className="grid gap-1">
        <h2 id={`${id}-heading`} className="text-lg font-semibold tracking-tight text-foreground">
          {title}
        </h2>
        {description && <p className="text-sm text-muted-foreground">{description}</p>}
      </div>
      {action}
    </div>
  )
}

function UseCaseCard({ useCase }: { useCase: ComponentUseCase }) {
  const [tab, setTab] = useState<"preview" | "code">("preview")

  return (
    <article className="min-w-0 overflow-hidden rounded-xl border bg-card text-card-foreground">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b bg-muted/35 px-4 py-2.5">
        <div className="grid min-w-0 gap-0.5">
          <h3 className="text-sm font-medium text-foreground">{useCase.title}</h3>
          <p className="text-xs text-muted-foreground">{useCase.description}</p>
        </div>
        <div className="flex items-center gap-1">
          <Button
            size="xs"
            variant={tab === "preview" ? "secondary" : "ghost"}
            aria-pressed={tab === "preview"}
            onClick={() => setTab("preview")}
          >
            Preview
          </Button>
          <Button
            size="xs"
            variant={tab === "code" ? "secondary" : "ghost"}
            aria-pressed={tab === "code"}
            onClick={() => setTab("code")}
          >
            <CodeXml /> Code
          </Button>
          <CodeBlockCopyButton value={useCase.code} title="Copy source code" size="icon-xs" />
        </div>
      </div>

      {tab === "preview" ? (
        <div className="flex min-h-36 items-center justify-center overflow-x-auto bg-background p-5 sm:p-8">
          {useCase.preview()}
        </div>
      ) : (
        <HighlightedCodeBlock
          title={`${useCase.title}.tsx`}
          code={useCase.code}
          lineNumbers
          className="rounded-none border-0"
        />
      )}
    </article>
  )
}

export function UseCasesSection({ useCases }: { useCases: ComponentUseCase[] }) {
  if (!useCases.length) return null
  return (
    <section
      id="use-cases"
      aria-labelledby="use-cases-heading"
      className="grid min-w-0 scroll-mt-4 gap-4"
    >
      <SectionHeading
        id="use-cases"
        title="Real-world use cases"
        description="Practical, copy-ready compositions showing how this component is used in production interfaces."
      />
      <div className="grid min-w-0 gap-4">
        {useCases.map((useCase) => (
          <UseCaseCard key={useCase.title} useCase={useCase} />
        ))}
      </div>
    </section>
  )
}

export function AnatomySection({
  meta,
  onLink,
}: {
  meta: ComponentMeta
  onLink: MouseEventHandler<HTMLAnchorElement>
}) {
  const { system, dark } = useDesignSystemState()
  const componentParts = meta.parts.filter((p) => p.kind === "component")
  if (!componentParts.length) return null

  return (
    <section
      id="anatomy"
      aria-labelledby="anatomy-heading"
      className="grid min-w-0 scroll-mt-4 gap-4"
    >
      <SectionHeading
        id="anatomy"
        title="Component anatomy"
        description="Structural hierarchy, exported sub-components, data-slot selectors, and attached recipe hooks."
      />

      {meta.anatomyCode && (
        <HighlightedCodeBlock title="Anatomy.tsx" code={meta.anatomyCode} className="rounded-xl" />
      )}

      <div className="min-w-0 overflow-x-auto rounded-xl border bg-card">
        <table className="w-full border-collapse text-left text-xs">
          <thead>
            <tr className="border-b bg-muted/40 text-muted-foreground">
              <th className="px-3.5 py-2.5 font-medium">Part</th>
              <th className="px-3.5 py-2.5 font-medium">Data slot</th>
              <th className="px-3.5 py-2.5 font-medium">CSS hooks</th>
              <th className="px-3.5 py-2.5 font-medium">Composes</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {componentParts.map((part) => (
              <tr key={part.name} className="align-top">
                <td className="px-3.5 py-2.5 font-mono font-medium whitespace-nowrap text-foreground">
                  &lt;{part.name} /&gt;
                </td>
                <td className="px-3.5 py-2.5">
                  {part.slots.length ? (
                    <div className="flex flex-wrap gap-1">
                      {part.slots.map((slot) => (
                        <code
                          key={slot}
                          className="rounded-sm border bg-muted/60 px-1.5 py-0.5 font-mono text-[11px] text-foreground"
                        >
                          {slot}
                        </code>
                      ))}
                    </div>
                  ) : (
                    <span className="text-muted-foreground">—</span>
                  )}
                </td>
                <td className="px-3.5 py-2.5">
                  {part.hooks.length ? (
                    <div className="flex flex-wrap gap-1">
                      {part.hooks.map((hook) => (
                        <a
                          key={hook}
                          href={impactUrl(hook, system, dark)}
                          onClick={onLink}
                          className="inline-flex items-center gap-0.5 rounded-sm border bg-muted/40 px-1.5 py-0.5 font-mono text-[11px] text-foreground hover:bg-control-hover"
                        >
                          {hook}
                        </a>
                      ))}
                    </div>
                  ) : (
                    <span className="text-muted-foreground">—</span>
                  )}
                </td>
                <td className="px-3.5 py-2.5 text-muted-foreground">
                  {part.rendersChildren.length ? (
                    <span className="font-mono text-[11px]">{part.rendersChildren.join(", ")}</span>
                  ) : (
                    "—"
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  )
}

function PartApiCard({ part }: { part: ComponentPartInfo }) {
  return (
    <div className="min-w-0 overflow-hidden rounded-xl border bg-card">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b bg-muted/35 px-3.5 py-2">
        <div className="flex flex-wrap items-center gap-2">
          <h3 className="font-mono text-xs font-semibold text-foreground">{part.name}</h3>
          {part.slots[0] && (
            <Badge variant="outline" className="font-mono text-[11px]">
              data-slot="{part.slots[0]}"
            </Badge>
          )}
        </div>
        {part.extendsType && (
          <span className="truncate font-mono text-[11px] text-muted-foreground">
            Extends {part.extendsType}
          </span>
        )}
      </div>

      {part.props.length > 0 ? (
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-xs">
            <thead>
              <tr className="border-b bg-muted/20 text-muted-foreground">
                <th className="px-3.5 py-2 font-medium">Prop</th>
                <th className="px-3.5 py-2 font-medium">Type</th>
                <th className="px-3.5 py-2 font-medium">Default</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {part.props.map((prop) => (
                <tr key={prop.name} className="align-top">
                  <td className="px-3.5 py-2 font-mono font-medium whitespace-nowrap text-foreground">
                    {prop.name}
                    {prop.required && (
                      <span className="ms-0.5 text-destructive" title="Required">
                        *
                      </span>
                    )}
                  </td>
                  <td className="px-3.5 py-2 font-mono text-[11px] text-muted-foreground">
                    {prop.type}
                  </td>
                  <td className="px-3.5 py-2 font-mono text-[11px] whitespace-nowrap text-foreground">
                    {prop.defaultValue ?? <span className="text-muted-foreground">—</span>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <p className="px-3.5 py-2.5 text-xs text-muted-foreground">
          No custom props — forwards all attributes to{" "}
          <code className="font-mono text-foreground">
            {part.extendsType ?? "the underlying element"}
          </code>
          .
        </p>
      )}
    </div>
  )
}

export function ApiPropsSection({ meta }: { meta: ComponentMeta }) {
  const componentParts = meta.parts.filter((p) => p.kind === "component")
  const utilities = meta.parts.filter((p) => p.kind !== "component")
  const [showAllParts, setShowAllParts] = useState(false)

  const partsWithProps = componentParts.filter((p) => p.props.length > 0)
  const partsWithoutProps = componentParts.filter((p) => p.props.length === 0)
  const visibleParts = showAllParts || partsWithProps.length === 0 ? componentParts : partsWithProps

  return (
    <section id="api" aria-labelledby="api-heading" className="grid min-w-0 scroll-mt-4 gap-4">
      <SectionHeading
        id="api"
        title="API & Props"
        description={`Extracted directly from ${meta.file} (${meta.lineCount} lines).`}
        action={
          partsWithProps.length > 0 && partsWithoutProps.length > 0 ? (
            <Button size="xs" variant="outline" onClick={() => setShowAllParts((prev) => !prev)}>
              {showAllParts
                ? `Show parts with custom props (${partsWithProps.length})`
                : `Show all ${componentParts.length} parts`}
            </Button>
          ) : undefined
        }
      />

      <div className="grid min-w-0 gap-3">
        {visibleParts.map((part) => (
          <PartApiCard key={part.name} part={part} />
        ))}
      </div>

      {utilities.length > 0 && (
        <div className="flex flex-wrap items-center gap-2 rounded-xl border bg-muted/25 px-3.5 py-2.5 text-xs">
          <span className="font-medium text-muted-foreground">Also exported:</span>
          {utilities.map((util) => (
            <code
              key={util.name}
              className="rounded-sm border bg-background px-1.5 py-0.5 font-mono text-[11px] text-foreground"
            >
              {util.name}
              <span className="ms-1 text-muted-foreground">({util.kind})</span>
            </code>
          ))}
        </div>
      )}
    </section>
  )
}

export function TokensSpecSection({
  componentId,
  meta,
  onLink,
}: {
  componentId: string
  meta: ComponentMeta
  onLink: MouseEventHandler<HTMLAnchorElement>
}) {
  const { system, dark, mounted } = useDesignSystemState()
  const [filter, setFilter] = useState<"all" | "roles" | "tokens">("all")

  const source = systemMapData.components[componentId]

  const { roles, tokens, recipes, scopedOverrides } = useMemo(() => {
    if (!source) {
      return {
        roles: [] as string[],
        tokens: [] as string[],
        recipes: [] as string[],
        scopedOverrides: [] as string[],
      }
    }
    const tokenSet = new Set(systemMapData.tokens)
    const profileValues: Record<string, string> = {
      ...systemMapData.base,
      ...systemMapData.profiles[system],
    }

    const foundRoles = new Set<string>()
    const foundTokens = new Set<string>()
    const visited = new Set<string>()

    function follow(ref: string) {
      if (visited.has(ref)) return
      visited.add(ref)
      if (tokenSet.has(ref)) {
        foundTokens.add(ref)
      } else if (ref === "--radius" || ref.startsWith("--ui-")) {
        foundRoles.add(ref)
      }
      const val = profileValues[ref]
      if (val) {
        for (const alias of val.match(/--[\w-]+/g) ?? []) {
          follow(alias)
        }
      }
    }

    for (const refs of Object.values(source.recipes)) {
      for (const ref of refs) follow(ref)
    }
    for (const ref of source.overrides[system] ?? []) {
      follow(ref)
    }

    return {
      roles: [...foundRoles].sort(),
      tokens: [...foundTokens].sort(),
      recipes: Object.keys(source.recipes)
        .filter((r) => r !== "Utilities")
        .sort(),
      scopedOverrides: (source.overrides[system] ?? []).sort(),
    }
  }, [source, system])

  const liveRows = useMemo(() => {
    const computed =
      mounted && typeof document !== "undefined" ? getComputedStyle(document.documentElement) : null
    const activeValues: Record<string, string> = {
      ...systemMapData.impact.values.neutral,
      ...systemMapData.impact.values[system],
      ...(dark ? systemMapData.impact.darkValues.neutral : {}),
      ...(dark ? systemMapData.impact.darkValues[system] : {}),
    }

    const list =
      filter === "roles"
        ? roles.map((name) => ({ name, layer: "Profile role" as const }))
        : filter === "tokens"
          ? tokens.map((name) => ({ name, layer: "Theme token" as const }))
          : [
              ...roles.map((name) => ({ name, layer: "Profile role" as const })),
              ...tokens.map((name) => ({ name, layer: "Theme token" as const })),
            ]

    return list.map(({ name, layer }) => {
      const declared = activeValues[name] ?? systemMapData.base[name] ?? "—"
      const resolved = computed?.getPropertyValue(name).trim() || declared
      return {
        name,
        layer,
        declared,
        resolved,
        isColor: isColorValue(resolved) || isColorValue(declared),
      }
    })
  }, [roles, tokens, filter, system, dark, mounted])

  const systemLabel =
    system === "neutral" ? "Neutral" : (systems[system as keyof typeof systems] ?? system)

  return (
    <section
      id="tokens"
      aria-labelledby="tokens-heading"
      className="grid min-w-0 scroll-mt-4 gap-4"
    >
      <SectionHeading
        id="tokens"
        title="Dependent tokens & styling"
        description={`Live values for the ${systemLabel} profile (${dark ? "dark" : "light"} mode). Click any token or recipe to trace and override it in Impact.`}
        action={
          <Button
            size="xs"
            variant="outline"
            nativeButton={false}
            render={
              <a href={`/system-map/${componentId}`} onClick={onLink} aria-label="System map" />
            }
          >
            <Network /> System map
          </Button>
        }
      />

      {(recipes.length > 0 || meta.foundationHelpers.length > 0) && (
        <div className="grid gap-3 sm:grid-cols-2">
          {recipes.length > 0 && (
            <div className="grid content-start gap-2 rounded-xl border bg-card p-3.5">
              <div className="flex items-center gap-1.5 text-xs font-medium text-foreground">
                <Braces className="size-3.5 text-muted-foreground" />
                CSS recipes ({recipes.length})
              </div>
              <div className="flex flex-wrap gap-1.5">
                {recipes.map((recipe) => (
                  <a
                    key={recipe}
                    href={impactUrl(recipe, system, dark)}
                    onClick={onLink}
                    className="inline-flex items-center gap-1 rounded-md border bg-muted/40 px-2 py-0.5 font-mono text-[11px] text-foreground hover:bg-control-hover"
                  >
                    {recipe}
                    <ArrowUpRight className="size-3 text-muted-foreground" />
                  </a>
                ))}
              </div>
            </div>
          )}

          {meta.foundationHelpers.length > 0 && (
            <div className="grid content-start gap-2 rounded-xl border bg-card p-3.5">
              <div className="flex items-center gap-1.5 text-xs font-medium text-foreground">
                <SlidersHorizontal className="size-3.5 text-muted-foreground" />
                Foundation helpers ({meta.foundationHelpers.length})
              </div>
              <div className="flex flex-wrap gap-1.5">
                {meta.foundationHelpers.map((helper) => (
                  <a
                    key={helper}
                    href={impactUrl(helper, system, dark)}
                    onClick={onLink}
                    className="inline-flex items-center gap-1 rounded-md border bg-muted/40 px-2 py-0.5 font-mono text-[11px] text-foreground hover:bg-control-hover"
                  >
                    {helper}
                    <ArrowUpRight className="size-3 text-muted-foreground" />
                  </a>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {scopedOverrides.length > 0 && (
        <div className="flex flex-wrap items-center gap-1.5 rounded-xl border bg-muted/30 px-3.5 py-2.5 text-xs">
          <span className="font-medium text-foreground">{systemLabel} profile refinements:</span>
          {scopedOverrides.map((ref) => (
            <a
              key={ref}
              href={impactUrl(ref, system, dark)}
              onClick={onLink}
              className="rounded-sm border bg-background px-1.5 py-0.5 font-mono text-[11px] text-foreground hover:bg-control-hover"
            >
              {ref}
            </a>
          ))}
        </div>
      )}

      {roles.length + tokens.length > 0 ? (
        <div className="min-w-0 overflow-hidden rounded-xl border bg-card">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b bg-muted/35 px-3.5 py-2">
            <div className="flex items-center gap-1.5 text-xs font-medium text-foreground">
              <Palette className="size-3.5 text-muted-foreground" />
              Design tokens ({liveRows.length})
            </div>
            <div className="flex items-center gap-1">
              {(
                [
                  ["all", `All (${roles.length + tokens.length})`],
                  ["roles", `Roles (${roles.length})`],
                  ["tokens", `Tokens (${tokens.length})`],
                ] as const
              ).map(([id, label]) => (
                <Button
                  key={id}
                  size="xs"
                  variant={filter === id ? "secondary" : "ghost"}
                  aria-pressed={filter === id}
                  onClick={() => setFilter(id)}
                >
                  {label}
                </Button>
              ))}
            </div>
          </div>

          <div className="max-h-96 overflow-auto">
            <table className="w-full border-collapse text-left text-xs">
              <thead className="sticky top-0 bg-card">
                <tr className="border-b bg-muted/20 text-muted-foreground">
                  <th className="px-3.5 py-2 font-medium">Token</th>
                  <th className="px-3.5 py-2 font-medium">Layer</th>
                  <th className="px-3.5 py-2 font-medium">Declaration</th>
                  <th className="px-3.5 py-2 font-medium">Computed</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {liveRows.map((row) => (
                  <tr key={row.name} className="align-middle hover:bg-muted/20">
                    <td className="px-3.5 py-2 font-mono font-medium whitespace-nowrap">
                      <a
                        href={impactUrl(row.name, system, dark)}
                        onClick={onLink}
                        className="inline-flex items-center gap-1 text-foreground hover:underline"
                      >
                        {row.name}
                        <ArrowUpRight className="size-3 text-muted-foreground" />
                      </a>
                    </td>
                    <td className="px-3.5 py-2 whitespace-nowrap text-muted-foreground">
                      {row.layer}
                    </td>
                    <td className="max-w-52 truncate px-3.5 py-2 font-mono text-[11px] text-muted-foreground">
                      {row.declared}
                    </td>
                    <td className="px-3.5 py-2 font-mono text-[11px] whitespace-nowrap text-foreground">
                      <span className="inline-flex items-center gap-1.5">
                        {row.isColor && (
                          <span
                            aria-hidden="true"
                            className="size-3 shrink-0 rounded-xs border border-border"
                            style={{ backgroundColor: `var(${row.name})` }}
                          />
                        )}
                        <span className="max-w-44 truncate">{row.resolved}</span>
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <p className="rounded-xl border bg-muted/20 px-4 py-3 text-xs text-muted-foreground">
          This component relies primarily on structural layout utilities without custom profile role
          declarations.
        </p>
      )}
    </section>
  )
}

export function RelatedSection({
  componentId,
  meta,
  onLink,
}: {
  componentId: string
  meta: ComponentMeta
  onLink: MouseEventHandler<HTMLAnchorElement>
}) {
  const usedInBlocks = useMemo(
    () => BLOCKS_META.filter((b) => b.components.some((c) => c.id === componentId)),
    [componentId],
  )
  const deps = useMemo(
    () =>
      meta.componentDeps
        .map((id) => getCatalogItemById(id))
        .filter((item): item is NonNullable<typeof item> => Boolean(item)),
    [meta.componentDeps],
  )

  if (!usedInBlocks.length && !deps.length) return null

  return (
    <section
      id="related"
      aria-labelledby="related-heading"
      className="grid min-w-0 scroll-mt-4 gap-4"
    >
      <SectionHeading
        id="related"
        title="Used in blocks & dependencies"
        description="Explore complete multi-component compositions and internal primitives connected to this component."
      />

      <div className="grid gap-4 sm:grid-cols-2">
        {usedInBlocks.length > 0 && (
          <div className="grid content-start gap-2.5 rounded-xl border bg-card p-4">
            <div className="flex items-center gap-1.5 text-xs font-medium text-foreground">
              <Boxes className="size-3.5 text-muted-foreground" />
              Blocks using this component ({usedInBlocks.length})
            </div>
            <div className="flex flex-wrap gap-1.5">
              {usedInBlocks.map((block) => (
                <a
                  key={block.id}
                  href={`/blocks/${block.id}`}
                  onClick={onLink}
                  className="inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-xs font-medium text-foreground hover:bg-control-hover"
                >
                  {block.title}
                  <ArrowUpRight className="size-3 text-muted-foreground" />
                </a>
              ))}
            </div>
          </div>
        )}

        {deps.length > 0 && (
          <div className="grid content-start gap-2.5 rounded-xl border bg-card p-4">
            <div className="text-xs font-medium text-foreground">
              Internal component dependencies ({deps.length})
            </div>
            <div className="flex flex-wrap gap-1.5">
              {deps.map((dep) => (
                <a
                  key={dep.id}
                  href={`/components/${dep.id}`}
                  onClick={onLink}
                  className="inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-xs font-medium text-foreground hover:bg-control-hover"
                >
                  {dep.title}
                  <ArrowUpRight className="size-3 text-muted-foreground" />
                </a>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  )
}

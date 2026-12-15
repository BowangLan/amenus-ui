import { memo, useLayoutEffect, useState, type MouseEventHandler } from "react"
import { ArrowLeft, ArrowUpRight, Moon, Sun } from "lucide-react"
import { Button, buttonVariants } from "@amenus/ui/components/button"
import { NativeSelect, NativeSelectOption } from "@amenus/ui/components/native-select"
import { SidebarProvider } from "@amenus/ui/components/sidebar"
import { Input } from "@amenus/ui/components/input"
import data from "virtual:system-map"
import { impactUrl, inventory, createImpactGraph } from "../../lib/impact"
import { systems } from "./design-systems"
import { ComponentExamples } from "./component-detail-page"
import { blocks } from "./blocks"
import { ALL_ITEMS } from "./index"
import { ImpactEditor } from "./impact-editor"
import "./impact.css"

const profiles = { ...systems, neutral: "Neutral base" }
const groups = Object.entries(inventory(data)).map(([label, names]) => ({
  label,
  names: [...names].sort(),
}))
const docs = [
  { id: "catalog", title: "Catalog header and sidebar", href: "/" },
  { id: "stage", title: "Component toolbar and frame", href: "/components/button" },
]
type Graph = ReturnType<typeof createImpactGraph>
type Result = ReturnType<Graph["trace"]>
type Navigate = (path: string, replace?: boolean) => void
type Follow = MouseEventHandler<HTMLAnchorElement>
type View = "blocks" | "components" | "values"

// The virtual module loads once. Reuse its indexes across item changes,
// including back/forward navigation between different profile selections.
const graphs = new Map<string, Graph>()
function graphFor(profile: string, dark: boolean) {
  const scale = window.devicePixelRatio >= 2 ? 2 : 1
  const key = [profile, dark, scale].join("/")
  let graph = graphs.get(key)
  if (!graph) {
    graph = createImpactGraph(data, profile, dark, scale)
    graphs.set(key, graph)
  }
  return graph
}

function ItemNavigation({
  item,
  profile,
  dark,
  follow,
}: {
  item: string
  profile: string
  dark: boolean
  follow: Follow
}) {
  const [query, setQuery] = useState("")
  const term = query.toLowerCase().trim()
  const filtered = groups
    .map(({ label, names }) => ({
      label,
      names: names.filter((name) => name.toLowerCase().includes(term)),
    }))
    .filter((group) => group.names.length)
  return (
    <nav
      aria-label="Design system items"
      className="flex max-h-[22svh] min-w-0 flex-col border-b md:max-h-none md:border-r md:border-b-0"
    >
      <div className="p-3">
        <Input
          type="search"
          aria-label="Search design system items"
          placeholder="Token, role, recipe, helper…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      </div>
      <div className="overflow-y-auto px-2 pb-4 [overflow-anchor:none]">
        {!term && (
          <a
            href={impactUrl("all", profile, dark)}
            onClick={follow}
            className="block px-2 py-1 font-medium hover:underline"
          >
            All previews
          </a>
        )}
        {filtered.map(({ label, names }) => (
          <section key={label}>
            <h2 className="sticky top-0 bg-background px-2 py-2 text-xs font-semibold text-muted-foreground">
              {label} · {names.length}
            </h2>
            {names.map((name) => (
              <a
                key={name}
                href={impactUrl(name, profile, dark)}
                onClick={follow}
                aria-current={name === item ? "page" : undefined}
                className="block rounded-md px-2 py-1 font-mono text-xs wrap-anywhere hover:bg-muted aria-current:bg-selected"
              >
                {name}
              </a>
            ))}
          </section>
        ))}
        {!filtered.length && <p className="p-2">No matching items</p>}
      </div>
    </nav>
  )
}

export default function ImpactPage({
  item,
  search,
  navigate,
}: {
  item: string
  search?: string
  navigate: Navigate
}) {
  const params = new URLSearchParams(search)
  const root = document.documentElement
  const requested = params.get("profile") ?? root.dataset.designSystem ?? "linear"
  const profile = Object.hasOwn(profiles, requested) ? requested : "linear"
  const dark = params.has("scheme")
    ? params.get("scheme") === "dark"
    : root.classList.contains("dark")
  const graph = graphFor(profile, dark)
  const result = graph.trace(item)
  const tab = params.get("view")
  const view =
    tab === "blocks" || tab === "components" || tab === "values"
      ? tab
      : result.blocks.length
        ? "blocks"
        : result.components.length
          ? "components"
          : "values"
  useLayoutEffect(() => {
    document.documentElement.dataset.designSystem = profile
    document.documentElement.classList.toggle("dark", dark)
    navigate(impactUrl(item, profile, dark, view), true)
  }, [item, profile, dark, view, navigate])
  const follow: Follow = (event) => {
    if (event.metaKey || event.ctrlKey || event.altKey || event.shiftKey || event.button !== 0)
      return
    event.preventDefault()
    const link = event.currentTarget
    if (link.pathname !== location.pathname) navigate(link.pathname + link.search)
  }
  return (
    <main className="fixed inset-0 flex h-dvh flex-col overflow-hidden">
      <header className="ui-content-divider flex shrink-0 flex-wrap items-center gap-2 px-3 py-2">
        <a
          href={"/?profile=" + profile + "&scheme=" + result.scheme}
          aria-label="Back to blocks"
          className={buttonVariants({ variant: "ghost", iconOnly: true })}
        >
          <ArrowLeft />
        </a>
        <h1 className="mr-auto font-semibold">Impact</h1>
        <NativeSelect
          aria-label="Design system"
          value={profile}
          onChange={(e) => navigate(impactUrl(item, e.target.value, dark, view), true)}
        >
          {Object.entries(profiles).map(([key, label]) => (
            <NativeSelectOption key={key} value={key}>
              {label}
            </NativeSelectOption>
          ))}
        </NativeSelect>
        <Button
          iconOnly
          variant="ghost"
          aria-label={dark ? "Switch to light mode" : "Switch to dark mode"}
          onClick={() => navigate(impactUrl(item, profile, !dark, view), true)}
        >
          {dark ? <Sun /> : <Moon />}
        </Button>
      </header>
      <div className="grid min-h-0 flex-1 grid-rows-[auto_minmax(0,1fr)] md:grid-cols-[17rem_minmax(0,1fr)] md:grid-rows-1">
        <ItemNavigation item={item} profile={profile} dark={dark} follow={follow} />
        <ImpactDetailPage
          key={item + ":" + profile + ":" + result.scheme}
          graph={graph}
          result={result}
          view={view}
          follow={follow}
          chooseView={(next) => navigate(impactUrl(item, profile, dark, next), true)}
        />
      </div>
    </main>
  )
}

// cmdk reveals its first selected option during mount. Keep that operation
// inside its list until the examples have finished their layout effects.
function mountResults(node: HTMLDivElement | null) {
  if (!node) return
  node.style.overflow = "clip"
  const frame = requestAnimationFrame(() => node.style.removeProperty("overflow"))
  return () => cancelAnimationFrame(frame)
}

function ImpactDetailPage({
  graph,
  result,
  view,
  follow,
  chooseView,
}: {
  graph: Graph
  result: Result
  view: View
  follow: Follow
  chooseView: (view: View) => void
}) {
  const { item, profile, scheme, sources, derived } = result
  const [preview, setPreview] = useState("")
  const category = groups.find((group) => group.names.includes(item))?.label
  const url = (name: string) => impactUrl(name, profile, scheme === "dark")
  const settings = "?profile=" + profile + "&scheme=" + scheme
  // Tailwind inlines @theme aliases at build time. Preview the underlying
  // property so the generated utilities see the change too.
  const target = data.impact.themeValues[item]?.match(/^var\((--[\w-]+)\)$/)?.[1] ?? item
  const scoped = graph.scoped[target]
  function resolve(name: string, override = preview, seen: string[] = []): string {
    if (seen.includes(name)) return ""
    if (name === target && override) return override
    const value = graph.properties[name] ?? graph.scoped[name]?.[0] ?? ""
    return value
      .replace(/var\((--[\w-]+)\)/g, (_, ref: string) => resolve(ref, override, [...seen, name]))
      .trim()
  }
  const original = resolve(target, "")
  const count = sources.length + derived.length
  const styles = result.dependencies.filter((name) => !name.startsWith("--"))
  const relations = [
    {
      label: item.startsWith("--") ? "Derived from" : "Uses values",
      entries: sources,
      empty: original ? "Literal value" : "None",
    },
    { label: "Derived values", entries: derived, empty: "None" },
  ]
  const views = {
    blocks: ["Blocks", result.blocks.length],
    components: ["Components", result.components.length],
    values: ["Values", count],
  } as const
  return (
    <section className="impact-detail" aria-label="Item detail" style={{ colorScheme: scheme }}>
      <header className="impact-header">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="min-w-0">
            <p className="text-xs text-muted-foreground">
              {category ?? (item === "all" ? "Full catalog" : "Unknown item")}
              {scoped ? " · Scoped" : ""}
              {preview ? " · Modified" : ""}
            </p>
            <h2 className="font-mono text-base font-semibold wrap-anywhere">
              {item === "all" ? "All previews" : item}
            </h2>
          </div>
          {original && (
            <ImpactEditor
              initial={original}
              name={target}
              scoped={!!scoped}
              preview={preview}
              onPreview={setPreview}
            />
          )}
        </div>
        {target !== item && (
          <small>Inline alias · Editing {target} also affects its other uses.</small>
        )}
        {item.startsWith("--") && !original && (
          <small>No declaration in this profile. Try another design system.</small>
        )}
        {item !== "all" && (
          <div className="impact-relations">
            {relations.map(({ label, entries, empty }) => (
              <div key={label}>
                <span>{label}</span>
                {entries.length ? (
                  <>
                    <a className="truncate" href={url(entries[0]!.id)} onClick={follow}>
                      {entries[0]!.id}
                    </a>
                    {entries.length > 1 && (
                      <button
                        aria-label={"Show all " + entries.length + " · " + label}
                        onClick={() => chooseView("values")}
                      >
                        +{entries.length - 1}
                      </button>
                    )}
                  </>
                ) : (
                  <small>{empty}</small>
                )}
              </div>
            ))}
          </div>
        )}
        <div className="flex flex-wrap items-center gap-1">
          {(Object.keys(views) as View[]).map((key) => (
            <button
              key={key}
              className="impact-tab"
              aria-pressed={view === key}
              onClick={() => chooseView(key)}
            >
              {views[key][0]} · {views[key][1]}
            </button>
          ))}
        </div>
      </header>
      <div key={view} ref={mountResults} className="impact-results" data-impact-view={view}>
        {result.docs.length > 0 && (
          <div className="flex flex-wrap gap-x-4 px-4 pt-3 text-xs">
            {result.docs.map(({ id }) => {
              const doc = docs.find((entry) => entry.id === id)!
              return (
                <a
                  key={id}
                  className="inline-flex items-center gap-1 underline underline-offset-2"
                  href={doc.href + settings}
                >
                  {doc.title}
                  <ArrowUpRight size={13} />
                </a>
              )
            })}
          </div>
        )}
        {view === "values" ? (
          <div className="space-y-5 p-4">
            {(result.declared || scoped) && (
              <div>
                <h3 className="font-medium">
                  {scoped ? "Scoped declarations" : "Source declaration"}
                </h3>
                {(scoped ?? [result.declared]).map((value) => (
                  <code className="block text-xs wrap-anywhere" key={value}>
                    {value}
                  </code>
                ))}
              </div>
            )}
            {relations.map(({ label, entries, empty }) => (
              <section key={label} aria-label={label}>
                <h3 className="mb-2 font-medium">
                  {label} · {entries.length}
                </h3>
                {!entries.length && <p className="text-muted-foreground">{empty}</p>}
                {entries.map(({ id, path }) => {
                  const value = resolve(id)
                  return (
                    <a className="impact-value" key={id} href={url(id)} onClick={follow}>
                      <strong>{id}</strong>
                      <span>
                        {value && CSS.supports("color", value) && (
                          <i style={{ backgroundColor: value }} />
                        )}
                        {value || "Scoped"}
                      </span>
                      <small>{path.join(" → ")}</small>
                    </a>
                  )
                })}
              </section>
            ))}
            {styles.length > 0 && (
              <section>
                <h3 className="mb-2 font-medium">Recipes and helpers · {styles.length}</h3>
                <div className="flex flex-wrap gap-2">
                  {styles.map((name) => (
                    <a
                      className="rounded-md border px-2 py-1 font-mono text-xs wrap-anywhere hover:bg-muted"
                      key={name}
                      href={url(name)}
                      onClick={follow}
                    >
                      {name}
                    </a>
                  ))}
                </div>
              </section>
            )}
          </div>
        ) : (
          <ImpactExamples result={result} view={view} settings={settings} />
        )}
      </div>
    </section>
  )
}

// CSS changes should update mounted examples without re-rendering every demo.
const ImpactExamples = memo(function ImpactExamples({
  result,
  view,
  settings,
}: {
  result: Result
  view: "blocks" | "components"
  settings: string
}) {
  const examples = view === "blocks" ? blocks : ALL_ITEMS
  const matches = new Map(
    (view === "blocks" ? result.blocks : result.components).map(({ id, path }) => [id, path]),
  )
  return (
    <SidebarProvider className="contents">
      <div
        className={
          view === "blocks"
            ? "grid grid-cols-[repeat(auto-fill,minmax(min(100%,21rem),1fr))] items-start p-1"
            : "mx-auto max-w-4xl"
        }
      >
        {examples
          .filter((example) => matches.has(example.id))
          .map((example) => (
            <article key={example.id} aria-label={example.title} className="min-w-0 pt-4">
              <div className="px-4">
                <a
                  className="inline-flex items-center gap-1 font-semibold hover:underline"
                  href={"/" + view + "/" + example.id + settings}
                >
                  {example.title}
                  <ArrowUpRight size={14} />
                </a>
                <code className="mt-1 block text-xs wrap-anywhere text-muted-foreground">
                  {matches.get(example.id)!.join(" → ")}
                </code>
              </div>
              <div data-impact-preview={example.id} className="p-4">
                {"Preview" in example ? (
                  <example.Preview />
                ) : (
                  <div className="ui-content-frame overflow-x-auto rounded-xl">
                    <ComponentExamples item={example} />
                  </div>
                )}
              </div>
            </article>
          ))}
        {!matches.size && (
          <p className="p-4 text-muted-foreground">No matching {view} in this profile.</p>
        )}
      </div>
    </SidebarProvider>
  )
})

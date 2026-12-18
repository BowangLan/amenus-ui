import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react"
import { Link } from "react-router"
import {
  ArrowLeft,
  ArrowUpRight,
  Boxes,
  Braces,
  Component,
  Moon,
  Palette,
  Search,
  SlidersHorizontal,
  Sun,
} from "@amenus/ui/lib/icons"
import { Button } from "@amenus/ui/components/button"
import { InputGroup, InputGroupAddon, InputGroupInput } from "@amenus/ui/components/input-group"
import { impactUrl } from "../../lib/impact"
import data from "virtual:system-map"
import {
  CATALOG_ITEMS,
  getCategoryLabel,
  getCatalogItemById,
  type CatalogItemMeta,
} from "./catalog-meta"
import { SystemPicker } from "./system-picker"
import { systems } from "./design-systems"
import "./system-map.css"

const direct = "Direct tokens"
const isToken = (name: string) => data.tokens.includes(name)
const headings = [
  [Boxes, "Components", "React & Base UI"],
  [Braces, "Recipes", "Classes & utilities"],
  [SlidersHorizontal, "Profile roles", "Root properties"],
  [Palette, "Tokens", "Palette & elevation"],
] as const

// A recipe can reference the palette directly. Follow role aliases until
// reaching a token or a literal value, retaining intermediate names for inspection.
function resolve(refs: string[], profile: Record<string, string>, system: string) {
  const dependencies = data.profileDependenciesByProfile[system] ?? data.profileDependencies
  const paths = new Map<string, string[]>()
  for (const ref of refs) {
    if (!Object.hasOwn(profile, ref) && !isToken(ref)) continue
    const role = isToken(ref) ? direct : ref
    const path = paths.get(role) ?? []
    function follow(name: string) {
      if (path.includes(name)) return
      path.push(name)
      for (const alias of [
        ...(profile[name]?.match(/--[\w-]+/g) ?? []),
        ...(dependencies[name] ?? []),
      ])
        follow(alias)
    }
    follow(ref)
    paths.set(role, path)
  }
  return paths
}

function buildCatalog(system: string) {
  const profile = { ...data.base, ...data.profiles[system] }
  return CATALOG_ITEMS.map((item) => {
    const source = data.components[item.id]!
    const recipes = { ...source.recipes }
    const scoped = source.overrides[system]
    if (scoped?.length) recipes["Profile styles"] = scoped
    const branches = Object.entries(recipes).map(([recipe, refs]) => ({
      recipe,
      paths: resolve(refs, profile, system),
    }))
    return { ...item, ...source, branches, profile }
  })
}

const catalogs = Object.fromEntries(
  Object.keys(systems).map((system) => [system, buildCatalog(system)]),
)
type Entry = ReturnType<typeof buildCatalog>[number]

function findPath(entry: Entry, term: string) {
  for (const { recipe, paths } of entry.branches) {
    if (recipe.toLowerCase().includes(term)) return { id: entry.id, recipe, role: "", token: "" }
    for (const [role, names] of paths) {
      const name = names.find((ref) => ref === term)
      if (name) return { id: entry.id, recipe, role, token: isToken(name) ? name : "" }
    }
  }
}

const useIsomorphicLayoutEffect = typeof window !== "undefined" ? useLayoutEffect : useEffect

function WireDiagram({ children }: { children: ReactNode }) {
  const container = useRef<HTMLDivElement>(null)
  const lines = useRef<SVGSVGElement>(null)
  useIsomorphicLayoutEffect(() => {
    const root = container.current!
    const svg = lines.current!
    const columns = [...root.querySelectorAll<HTMLElement>(".map-list")]
    const draw = () => {
      if (!svg.clientWidth) return
      const box = svg.getBoundingClientRect()
      const paths: string[][] = [[], []]
      const points = columns.map((column) => {
        const bounds = column.getBoundingClientRect()
        return [...column.querySelectorAll<HTMLElement>("[data-node]")].map((node) => {
          const rect = node.getBoundingClientRect()
          const center = rect.top + rect.height / 2
          return {
            left: rect.left - box.left,
            right: rect.right - box.left,
            y: center - box.top,
            visible: center >= bounds.top && center <= bounds.bottom,
            active: node.getAttribute("aria-pressed") === "true",
            name: node.dataset.node,
            targets: node.dataset.targets?.split(" "),
          }
        })
      })
      for (const [i, nodes] of points.entries()) {
        for (const from of nodes) {
          if (!from.visible || (!from.active && !from.targets)) continue
          for (const to of points[i + 1] ?? []) {
            if (!to.visible || (from.targets && !from.targets.includes(to.name!))) continue
            const mid = (from.right + to.left) / 2
            paths[from.active && to.active ? 1 : 0]!.push(
              `M${from.right} ${from.y}C${mid} ${from.y} ${mid} ${to.y} ${to.left} ${to.y}`,
            )
          }
        }
      }
      paths.forEach((path, i) => svg.children[i]?.setAttribute("d", path.join(" ")))
    }
    const observer = new ResizeObserver(draw)
    observer.observe(root)
    for (const col of columns) {
      observer.observe(col)
      const selected = col.querySelector<HTMLElement>('[aria-pressed="true"]')
      if (selected) {
        const offset = selected.offsetTop - col.scrollTop
        if (offset < 0 || offset + selected.offsetHeight > col.clientHeight)
          col.scrollTop = selected.offsetTop - col.clientHeight / 3
      }
    }
    root.addEventListener("scroll", draw, true)
    draw()
    return () => {
      observer.disconnect()
      root.removeEventListener("scroll", draw, true)
    }
  })
  return (
    <div className="map-grid" ref={container}>
      <svg ref={lines} className="map-wires" aria-hidden="true" fill="none">
        <path />
        <path />
      </svg>
      {children}
    </div>
  )
}

function Layer({ index, count, children }: { index: number; count: number; children: ReactNode }) {
  const [Icon, title, hint] = headings[index]!
  return (
    <section className="map-layer" aria-label={title}>
      <div className="map-heading">
        <h2>
          <Icon size={16} />
          {title}
          <span>{count}</span>
        </h2>
        <p>{hint}</p>
      </div>
      <div className="map-list">{children}</div>
    </section>
  )
}

function Property({ name, value, mounted }: { name: string; value: string; mounted: boolean }) {
  return (
    <>
      <code>{name}</code>
      <small>
        {mounted && value && typeof CSS !== "undefined" && CSS.supports("color", value) && (
          <i style={{ backgroundColor: `var(${name})` }} />
        )}
        {value}
      </small>
    </>
  )
}

const emptySubscribe = () => () => {}

export interface MapProps {
  componentId: string
  dark: boolean
  initialSystem?: string
  onToggleTheme: () => void
  navigate: (path: string) => void
}

export default function SystemMapPage({
  componentId,
  dark,
  initialSystem = "neutral",
  onToggleTheme,
  navigate,
}: MapProps) {
  const item: CatalogItemMeta = getCatalogItemById(componentId) ?? getCatalogItemById("button")!
  const [system, setSystem] = useState(initialSystem)
  const mounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false,
  )
  useEffect(() => {
    const active = document.documentElement.dataset.designSystem ?? "neutral"
    if (active !== initialSystem) {
      queueMicrotask(() => setSystem((prev) => (prev === active ? prev : active)))
    }
    if (import.meta.env.DEV) {
      document.getElementById("studio-route-css")?.remove()
    }
  }, [initialSystem])
  const [query, setQuery] = useState("")
  const [selection, setSelection] = useState({ id: item.id, recipe: "", role: "", token: "" })
  const catalog = catalogs[system] ?? catalogs.neutral!
  const component = catalog.find((entry) => entry.id === item.id)!
  const { profile, branches } = component
  const current = selection.id === item.id ? selection : null
  const branch = branches.find((entry) => entry.recipe === current?.recipe) ?? branches[0]
  const recipe = branch?.recipe ?? ""
  const paths = branch?.paths ?? new Map<string, string[]>()
  const roles = [...paths.keys()]
  const role = current?.role && paths.has(current.role) ? current.role : (roles[0] ?? "")
  const tokens = [...new Set([...paths.values()].flat().filter(isToken))]
  const path = paths.get(role) ?? []
  const token =
    current?.token && path.includes(current.token) ? current.token : (path.find(isToken) ?? "")
  const style =
    mounted && typeof document !== "undefined" ? getComputedStyle(document.documentElement) : null
  const value = (name: string) => style?.getPropertyValue(name).trim() ?? ""
  const term = query.trim().toLowerCase()
  const filtered = catalog.filter(
    (entry) =>
      [entry.id, entry.title, getCategoryLabel(entry.category), ...entry.helpers]
        .join(" ")
        .toLowerCase()
        .includes(term) || findPath(entry, term),
  )
  const related = catalog.filter(
    (entry) => entry.id !== item.id && (token || role) && findPath(entry, token || role),
  )
  const consumers = catalog.filter((entry) => entry.imports.includes(item.id))
  function choose(entry: Entry, match: string) {
    const next = match && findPath(entry, match)
    setSelection(next || { id: entry.id, recipe: "", role: "", token: "" })
    setQuery("")
    navigate("/system-map/" + entry.id)
  }
  function links(ids: string[], match = "") {
    return ids.map((id) => (
      <button
        key={id}
        onClick={() =>
          choose(
            catalog.find((entry) => entry.id === id)!,
            match,
          )
        }
      >
        {getCatalogItemById(id)?.title}
      </button>
    ))
  }
  return (
    <main className="system-map">
      <header className="ui-content-divider flex flex-wrap items-center gap-2 px-3 py-2">
        <Button iconOnly variant="ghost" aria-label="Back to blocks" onClick={() => navigate("/")}>
          <ArrowLeft />
        </Button>
        <h1 className="mr-auto text-sm font-semibold">System map</h1>
        <SystemPicker initialSystem={initialSystem} onChange={setSystem} />
        <Button
          iconOnly
          variant="ghost"
          aria-label={dark ? "Switch to light mode" : "Switch to dark mode"}
          onClick={onToggleTheme}
        >
          {dark ? <Sun /> : <Moon />}
        </Button>
      </header>
      <div className="map-tools">
        <InputGroup>
          <InputGroupInput
            type="search"
            aria-label="Search components"
            placeholder="Component, recipe or --token"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <InputGroupAddon>
            <Search />
          </InputGroupAddon>
        </InputGroup>
        <div className="flex min-w-0 flex-wrap items-center gap-2">
          <strong>{item.title}</strong>
          <span className="text-muted-foreground">{getCategoryLabel(item.category)}</span>
          <Button
            className="ml-auto"
            size="sm"
            variant="outline"
            onClick={() => navigate("/components/" + item.id)}
          >
            Preview <ArrowUpRight />
          </Button>
        </div>
      </div>
      <WireDiagram>
        <Layer index={0} count={filtered.length}>
          {filtered.map((entry, i) => (
            <div key={entry.id}>
              {filtered[i - 1]?.category !== entry.category && (
                <h3>{getCategoryLabel(entry.category)}</h3>
              )}
              <button
                data-node={entry.id}
                aria-pressed={entry.id === item.id}
                onClick={() => choose(entry, term)}
              >
                <Component size={14} />
                {entry.title}
              </button>
            </div>
          ))}
          {!filtered.length && (
            <p>
              No components found.{" "}
              <button className="underline" onClick={() => setQuery("")}>
                Clear search
              </button>
            </p>
          )}
        </Layer>
        <Layer index={1} count={branches.length}>
          {branches.map(({ recipe: name }) => (
            <button
              key={name}
              data-node={name}
              aria-pressed={recipe === name}
              onClick={() => setSelection({ id: item.id, recipe: name, role: "", token: "" })}
            >
              <code>{name}</code>
            </button>
          ))}
          {!recipe && (
            <p>
              No shared styling references. See the component preview for structure and behavior.
            </p>
          )}
        </Layer>
        <Layer index={2} count={roles.filter((name) => name !== direct).length}>
          {roles.map((name) => (
            <button
              key={name}
              data-node={name}
              data-targets={paths.get(name)?.filter(isToken).join(" ")}
              aria-pressed={role === name}
              onClick={() => setSelection({ id: item.id, recipe, role: name, token: "" })}
            >
              {name === direct ? (
                <>
                  {direct}
                  <small>Bypasses profile roles</small>
                </>
              ) : (
                <Property
                  name={name}
                  value={value(name) || profile[name] || ""}
                  mounted={mounted}
                />
              )}
            </button>
          ))}
          {!roles.length && <p>No profile roles.</p>}
        </Layer>
        <Layer index={3} count={tokens.length}>
          {tokens.map((name) => (
            <button
              key={name}
              data-node={name}
              aria-pressed={name === token}
              onClick={() =>
                setSelection({
                  id: item.id,
                  recipe,
                  role: path.includes(name)
                    ? role
                    : roles.find((key) => paths.get(key)?.includes(name))!,
                  token: name,
                })
              }
            >
              <Property name={name} value={value(name)} mounted={mounted} />
            </button>
          ))}
          {!tokens.length && (
            <p>
              {roles.length
                ? "These properties resolve within the profile."
                : "No token references."}
            </p>
          )}
        </Layer>
      </WireDiagram>
      <footer className="map-inspector">
        <div>
          <h2>Source references</h2>
          {data.profileSources[system] && (
            <p>
              Profile input · <code>{data.profileSources[system]}</code>
            </p>
          )}
          <nav aria-label="Inspect impact" className="flex flex-wrap gap-2">
            Impact
            {[item.id, ...component.helpers, recipe, role, token]
              .filter(
                (name, i, all) =>
                  name &&
                  ![direct, "Utilities", "Profile styles"].includes(name) &&
                  all.indexOf(name) === i,
              )
              .map((name) => (
                <Link
                  key={name}
                  className="underline underline-offset-2"
                  to={impactUrl(name, system, dark)}
                >
                  {name}
                </Link>
              ))}
          </nav>
          <p>
            <code>{item.id}.tsx</code>
            {recipe && (
              <>
                {" "}
                → <code>{recipe === "Utilities" ? "Tailwind utilities" : recipe}</code>
              </>
            )}
          </p>
          {component.helpers.length > 0 && (
            <p>
              Foundation · <code>{component.helpers.join(", ")}</code>
            </p>
          )}
          {path
            .filter((name) => role !== direct || name === token)
            .map((name) => (
              <p key={name}>
                <code>{name}</code> = <code>{profile[name] ?? value(name)}</code>
              </p>
            ))}
          <small>
            {systems[system]} · {dark ? "Dark" : "Light"} · Includes variants and states. Values use
            the document root.
          </small>
        </div>
        <div>
          <h2>Related components</h2>
          {related.length > 0 && (
            <div>
              Also using <code>{token || role}</code>{" "}
              {links(
                related.map((entry) => entry.id),
                token || role,
              )}
            </div>
          )}
          {component.imports.length > 0 && <div>Imports {links(component.imports)}</div>}
          {consumers.length > 0 && (
            <div>Imported by {links(consumers.map((entry) => entry.id))}</div>
          )}
          {!related.length && !component.imports.length && !consumers.length && (
            <p>No shared references or component imports for this path.</p>
          )}
        </div>
      </footer>
    </main>
  )
}

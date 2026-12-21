import componentMetaMap from "virtual:component-meta"
import type { ComponentMeta, ComponentPartInfo } from "../../../../index-component-meta"
import { OverrideScope, originalType } from "./overrides"

export interface TreeNode {
  id: string
  depth: number
  label: string
  detail?: string
  /** Child-index path of the node's element from the preview root; null when it portals out. */
  path: string | null
}

export interface ReactNodeInfo extends TreeNode {
  /** The element type as written in JSX, used to target prop overrides. */
  type: unknown
  props: Record<string, unknown>
  part?: ComponentPartInfo
}

// React's internal fiber shape. Only the fields read here, all stable since React 17.
interface Fiber {
  type: unknown
  elementType: unknown
  stateNode: unknown
  memoizedProps: Record<string, unknown> | null
  child: Fiber | null
  sibling: Fiber | null
  return: Fiber | null
}

export function pathOf(element: Element, root: Element): string | null {
  const indexes: number[] = []
  for (let cur = element; cur !== root;) {
    const parent: Element | null = cur.parentElement
    if (!parent) return null
    indexes.unshift(Array.prototype.indexOf.call(parent.children, cur))
    cur = parent
  }
  return indexes.join(".")
}

export function resolvePath(root: Element, path: string): Element | null {
  let cur: Element | null = root
  for (const index of path ? path.split(".") : []) cur = cur?.children[Number(index)] ?? null
  return cur
}

export function isWithin(path: string, ancestor: string) {
  return path === ancestor || path.startsWith(ancestor + ".")
}

export function buildDomTree(root: Element, limit = 400): TreeNode[] {
  const nodes: TreeNode[] = []
  function walk(element: Element, depth: number, path: string) {
    if (nodes.length >= limit) return
    const slot = element.getAttribute("data-slot") ?? element.getAttribute("data-sidebar")
    const hooks = [...element.classList].filter((name) => name.startsWith("ui-"))
    const text = element.children.length ? "" : (element.textContent ?? "").trim()
    nodes.push({
      id: path,
      depth,
      label: element.localName,
      detail: slot
        ? `[${slot}]`
        : hooks.length
          ? "." + hooks.join(".")
          : text && `"${text.slice(0, 24)}"`,
      path,
    })
    // An icon is one part. Its paths are noise in the tree.
    if (element.localName === "svg") return
    for (let i = 0; i < element.children.length; i++)
      walk(element.children[i]!, depth + 1, `${path}.${i}`)
  }
  for (let i = 0; i < root.children.length; i++) walk(root.children[i]!, 0, String(i))
  return nodes
}

function fiberOf(element: Element): Fiber | null {
  const key = Object.keys(element).find((name) => name.startsWith("__reactFiber$"))
  return key ? (element as unknown as Record<string, Fiber>)[key]! : null
}

// The fiber cached on a DOM node may be the stale alternate. Search down from
// the root's current tree, which always holds the committed fibers.
function currentFiber(element: Element): Fiber | null {
  let top = fiberOf(element)
  while (top?.return) top = top.return
  const start = (top?.stateNode as { current?: Fiber } | undefined)?.current
  const stack = start ? [start] : []
  for (let fiber = stack.pop(); fiber; fiber = stack.pop()) {
    if (fiber.stateNode === element) return fiber
    if (fiber.sibling) stack.push(fiber.sibling)
    if (fiber.child) stack.push(fiber.child)
  }
  return null
}

function componentName(type: unknown): string | null {
  if (typeof type === "function") {
    return (type as { displayName?: string }).displayName || type.name || "Anonymous"
  }
  if (!type || typeof type !== "object") return null
  // forwardRef and memo wrap the function. Providers and fragments have neither field.
  const { displayName, render, type: inner } = type as Record<string, unknown>
  const wrapped = render ?? inner
  if (typeof wrapped !== "function") return null
  return (displayName as string) || componentName(wrapped)
}

function firstHost(fiber: Fiber): Element | null {
  for (let child = fiber.child; child; child = child.sibling) {
    if (child.stateNode instanceof Element) return child.stateNode
    const nested = firstHost(child)
    if (nested) return nested
  }
  return null
}

// Any library component in a preview gets its documented props, not only the page's own parts.
const partsByName = new Map(
  Object.values(componentMetaMap).flatMap((entry) =>
    entry.parts.filter((part) => part.kind === "component").map((part) => [part.name, part]),
  ),
)

// A build that mangles function names leaves only slots to name parts by.
const minified = OverrideScope.name !== "OverrideScope"

/** The composite components React rendered under `root`, in tree order. */
export function buildReactTree(root: Element, meta?: ComponentMeta): ReactNodeInfo[] {
  const nodes: ReactNodeInfo[] = []
  function walk(fiber: Fiber | null, depth: number, parent?: ReactNodeInfo, parentHost?: Element) {
    for (; fiber; fiber = fiber.sibling) {
      const name = fiber.type === OverrideScope ? null : componentName(fiber.type)
      if (!name) {
        walk(fiber.child, depth, parent, parentHost)
        continue
      }
      const host = firstHost(fiber)
      const slot = host?.getAttribute("data-slot") ?? host?.getAttribute("data-sidebar")
      // A primitive that shares its wrapper's name and element is not a second part.
      const named = partsByName.get(name)
      const part = named
        ? named === parent?.part && host === parentHost
          ? undefined
          : named
        : minified && slot && host !== parentHost
          ? meta?.parts.find((entry) => entry.kind === "component" && entry.slots.includes(slot))
          : undefined
      const node: ReactNodeInfo = {
        id: String(nodes.length),
        depth,
        label: part?.name ?? name,
        detail: slot ? `[${slot}]` : undefined,
        path: host && pathOf(host, root),
        type: originalType(fiber.elementType),
        props: fiber.memoizedProps ?? {},
        part,
      }
      nodes.push(node)
      walk(fiber.child, depth + 1, node, host ?? undefined)
    }
  }
  walk(currentFiber(root)?.child ?? null, 0)
  return nodes
}

/** The component that owns an element: the outermost one rendering the nearest matched host. */
export function ownerOf(nodes: ReactNodeInfo[], path: string): ReactNodeInfo | undefined {
  let best: ReactNodeInfo | undefined
  for (const node of nodes) {
    if (node.path === null || !isWithin(path, node.path)) continue
    if (
      !best ||
      node.path.length > best.path!.length ||
      (node.path === best.path && !best.part && node.part)
    )
      best = node
  }
  return best
}

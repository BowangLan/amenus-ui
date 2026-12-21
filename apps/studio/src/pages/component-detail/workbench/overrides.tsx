import {
  createContext,
  createElement,
  isValidElement,
  useContext,
  type FunctionComponent,
  type ReactNode,
} from "react"

/** Extra props for every element of a component type, keyed by that type. */
export type PropOverrides = Map<unknown, Record<string, unknown>>

type RenderFunction = (props: Record<string, unknown>) => ReactNode

const Overrides = createContext<PropOverrides>(new Map())
const wrappers = new WeakMap<RenderFunction, FunctionComponent<Record<string, unknown>>>()
const originals = new WeakMap<object, unknown>()

/** The component a wrapper stands in for, or the type itself. */
export function originalType(type: unknown) {
  return (typeof type === "function" && originals.get(type)) || type
}

// Elements created inside a function component are out of reach from its
// parent. Render the function through a wrapper so its output is rewritten too.
// One wrapper per component keeps its hooks on a stable fiber.
function wrap(type: RenderFunction) {
  let wrapper = wrappers.get(type)
  if (!wrapper) {
    wrapper = function Rewritten(props) {
      return rewrite(type(props), useContext(Overrides))
    }
    wrapper.displayName = (type as FunctionComponent).displayName || type.name
    wrappers.set(type, wrapper)
    originals.set(wrapper, type)
  }
  return wrapper
}

function rewrite(node: ReactNode, overrides: PropOverrides): ReactNode {
  if (Array.isArray(node)) return node.map((child) => rewrite(child, overrides))
  if (!isValidElement<Record<string, unknown>>(node)) return node
  const { children, ...rest } = node.props
  // createElement turns an explicit null key into the string "null".
  const props = {
    ...rest,
    ...overrides.get(node.type),
    ...(node.key !== null && { key: node.key }),
  }
  const type =
    typeof node.type === "function" && !node.type.prototype?.isReactComponent
      ? wrap(node.type as RenderFunction)
      : node.type
  if (children === undefined) return createElement(type, props)
  const next = rewrite(children as ReactNode, overrides)
  // Spread arrays so React treats them as the static children they were.
  return Array.isArray(next)
    ? createElement(type, props, ...next)
    : createElement(type, props, next)
}

/**
 * Renders a preview with prop overrides applied wherever a targeted component
 * appears. Without overrides the preview renders untouched.
 */
export function OverrideScope({
  overrides,
  children,
}: {
  overrides: PropOverrides
  children: ReactNode
}) {
  if (overrides.size === 0) return children
  return <Overrides value={overrides}>{rewrite(children, overrides)}</Overrides>
}

// shortcut: elements passed through props other than children (render={<a />})
// and elements created inside forwardRef/memo/class components keep their own
// props. Rewrite those props too if a component needs it.
if (import.meta.env?.DEV) {
  function Leaf({ tone = "a" }: { tone?: string }) {
    return createElement("i", null, tone)
  }
  const out = rewrite(
    createElement("div", null, createElement(Leaf, { key: "k" }), createElement(Leaf)),
    new Map([[Leaf, { tone: "b" }]]),
  )
  const [keyed, plain] = isValidElement<{ children: ReactNode[] }>(out) ? out.props.children : []
  console.assert(
    isValidElement<{ tone: string }>(keyed) &&
      isValidElement(plain) &&
      originalType(keyed.type) === Leaf &&
      keyed.props.tone === "b" &&
      keyed.key === "k" &&
      plain.key === null,
    "prop overrides must reach nested elements and keep their type and key",
  )
}

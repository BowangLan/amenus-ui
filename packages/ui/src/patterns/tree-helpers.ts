import type {
  CollectionFieldValue,
  CollectionIcon,
  CollectionTone,
} from "@amenus/ui/patterns/bindings"

export type TreeNode = {
  id: string
  label: string
  code?: string
  subtitle?: string
  icon?: CollectionIcon
  badge?: string
  status?: { label: string; tone?: CollectionTone }
  fields?: Readonly<Record<string, CollectionFieldValue>>
  children?: readonly TreeNode[]
  hasChildren?: boolean
  loading?: boolean
  disabled?: boolean
}

export type TreeCheckState = "checked" | "indeterminate" | "unchecked"

export function collectDescendantIds(node: TreeNode): string[] {
  const ids: string[] = [node.id]
  for (const child of node.children ?? []) {
    ids.push(...collectDescendantIds(child))
  }
  return ids
}

export function computeNodeCheckState(
  node: TreeNode,
  checkedSet: ReadonlySet<string>,
): TreeCheckState {
  if (!node.children || node.children.length === 0) {
    return checkedSet.has(node.id) ? "checked" : "unchecked"
  }
  const childStates = node.children.map((child) => computeNodeCheckState(child, checkedSet))
  if (childStates.every((state) => state === "checked")) return "checked"
  if (childStates.every((state) => state === "unchecked")) return "unchecked"
  return "indeterminate"
}

export function filterTreeNodes(nodes: readonly TreeNode[], rawQuery: string): TreeNode[] {
  const query = rawQuery.trim().toLowerCase()
  if (!query) return [...nodes]

  const result: TreeNode[] = []
  for (const node of nodes) {
    const filteredChildren = node.children ? filterTreeNodes(node.children, query) : []
    const selfMatch =
      node.label.toLowerCase().includes(query) ||
      (node.code?.toLowerCase().includes(query) ?? false) ||
      (node.subtitle?.toLowerCase().includes(query) ?? false)
    if (selfMatch || filteredChildren.length > 0) {
      result.push({
        ...node,
        children: filteredChildren.length > 0 ? filteredChildren : node.children,
      })
    }
  }
  return result
}

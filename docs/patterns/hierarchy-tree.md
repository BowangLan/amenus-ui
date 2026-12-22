# How should people browse or act on hierarchical data?

**Problem** `hierarchy.tree` · **Status** Implemented constrained JSX pattern.

## Scope and inherited context

When records form a genuine parent–child hierarchy — files and directories, issues with nested sub-issues, nested workspace pages, organizational units, or permission taxonomies — flattening them into a homogeneous `table`, `list`, or `cards` destroys the parent–child structure.

`hierarchy.tree` is a separate branch under **Data display**, selected by a **data-shape fact rather than taste**:

- **Bindings contract:** `TreeView` accepts recursive `nodes: readonly TreeNode[]` (`children?: readonly TreeNode[]`, `hasChildren?: boolean`), whereas `CollectionPresentation` accepts flat `items: readonly CollectionItem[]`.
- **Context eligibility:** Declaring `"dataShape": "hierarchical"` in `.context.json` makes `hierarchy.tree` eligible and rejects flat `collection.presentation` layouts; declaring `"dataShape": "flat"` rejects `hierarchy.tree`.
- **Inherited density:** `density` (`"default" | "compact"`) is inherited from the typed context file just like `CollectionPresentation`.

## Context to inspect

- **Data shape:** Are items genuinely nested in parent–child branches of variable depth (`TreeNode[]` / `"dataShape": "hierarchical"`), or are they flat homogeneous records grouped by one categorical attribute (where [`list.grouping`](collection-presentation.md#child-use-case-list-grouping) applies)?
- **Primary user task:**
  - Navigating a tree of files, pages, or categories where identity and path depth matter most?
  - Comparing structured attributes (status, assignee, priority, size, modified date) vertically across parent and child nodes?
  - Selecting hierarchical subsets or permission scopes where checking a parent cascades to descendants and partial selection shows an indeterminate state?
- **Search and filtering:** Do users need to locate deeply nested nodes by name while keeping their ancestor path visible?

## Default

Start with `outline` (`hierarchy.tree.outline`) when users navigate a nested hierarchy by name and depth (for example, GitHub's repository file tree or Notion's nested page sidebar).

Displace `outline` with:

- `tree-table` when parent and child nodes share structured attributes that users compare in aligned columns across depth levels (for example, Linear sub-issues expanded inline with Status, Priority, and Assignee columns, or Ant Design Tree Table).
- `checkable` when the user's primary task is selecting branches or partial subsets with cascading tri-state checkboxes (for example, permission role trees, repository path rules, or Ant Design Checkable Tree).

## Approaches

| Approach   | Pattern ID                  | Structure and interaction                                                                                                      | When to use it                                                                                         | What can go wrong                                                                                                        |
| ---------- | --------------------------- | ------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------ |
| Outline    | `hierarchy.tree.outline`    | Indented WAI-ARIA `tree`/`treeitem` outline with expand/collapse chevrons, icons, labels, and optional trailing status/badges. | File trees (GitHub), nested document sidebars (Notion), folder or taxonomy navigation.                 | Crowds out labels if many structured columns are shoved into trailing badges instead of using `tree-table`.              |
| Tree table | `hierarchy.tree.tree-table` | Indented expandable hierarchy in the leading `Name` column paired with aligned structured columns across all depth levels.     | Sub-issues (Linear), nested project tasks, directory listings with size/date/owner columns.            | Deep nesting (>5 levels) narrows the leading column on small viewports; avoid when nodes lack shared tabular attributes. |
| Checkable  | `hierarchy.tree.checkable`  | Indented tree with tri-state cascading checkboxes (`checked`, `indeterminate`, `unchecked`) and a selected-count summary.      | Permission scopes, taxonomy multi-select, bulk branch inclusion/exclusion (Ant Design Checkable Tree). | Confusing if mixed with navigation links where clicking a row is expected to open a page instead of toggling selection.  |

## Decision record

Linear-style sub-issues hierarchy with aligned status and assignee columns (`tree-table`):

```tsx
import { RowActions } from "@amenus/ui/patterns/collection"
import { TreeHeader, TreeToolbar, TreeView } from "@amenus/ui/patterns/tree"

export function SubIssuesTree({ bindings }: { bindings: Record<string, unknown> }) {
  return (
    <TreeView
      decisionId="sub-issues.hierarchy"
      variant="tree-table"
      surface="plain"
      nodes={bindings.nodes}
      expandedIds={bindings.expandedIds}
      onToggleExpand={bindings.onToggleExpand}
      activeId={bindings.activeId}
      onSelectNode={bindings.onSelectNode}
      fields={bindings.fields}
    >
      <TreeHeader title="Project milestones & sub-issues" />
      <TreeToolbar
        search={bindings.search}
        onExpandAll={bindings.onExpandAll}
        onCollapseAll={bindings.onCollapseAll}
      />
      <RowActions access="visible-menu" commands={bindings.rowCommands} />
    </TreeView>
  )
}
```

```json
[
  {
    "id": "sub-issues.hierarchy",
    "problem": "hierarchy.tree",
    "context": [
      "Parent issues and nested sub-issues share Status, Priority, and Assignee fields that must align vertically"
    ],
    "references": ["hierarchy.tree.tree-table", "principle.proportional-density"],
    "reason": "A tree table keeps parent–child nesting explicit while aligning shared issue metadata across every depth level."
  }
]
```

## Executable contract

Registered exports from `@amenus/ui/patterns/tree`: `TreeView` (`root: true`), `TreeHeader`, `TreeToolbar` (plus optional `RowActions` child slot from `@amenus/ui/patterns/collection` or `@amenus/ui/patterns/row-actions`).

| JSX `variant` prop | Pattern ID                  | Required bindings    | Forbidden bindings    | Behavior owned by Amenus                                                                                              |
| ------------------ | --------------------------- | -------------------- | --------------------- | --------------------------------------------------------------------------------------------------------------------- |
| `"outline"`        | `hierarchy.tree.outline`    | `nodes`              | `fields`, `selection` | WAI-ARIA `tree`/`treeitem` outline with keyboard navigation (`ArrowUp`/`Down`/`Left`/`Right`, `Home`/`End`, `Enter`). |
| `"tree-table"`     | `hierarchy.tree.tree-table` | `nodes`, `fields`    | `selection`           | Flush `Table` with indented expandable leading column, aligned field columns, and optional `RowActions`.              |
| `"checkable"`      | `hierarchy.tree.checkable`  | `nodes`, `selection` | `fields`              | Indented tree with tri-state cascading `Checkbox` (`checked` / `indeterminate` / `unchecked`) and selection summary.  |

Built-in behaviors (no separate ID or record):

- Full keyboard tree navigation (`ArrowDown`, `ArrowUp`, `ArrowRight` expand/descend, `ArrowLeft` collapse/ascend to parent, `Home`, `End`, `Enter`/`Space`).
- Ancestor-preserving search filtering when `search` is supplied via `TreeToolbar` or `TreeView`.
- Inline `Spinner` indicator on branches with `loading: true` during lazy child loading.
- Built-in empty states for empty trees and zero-match search filters.

## Verification

1. Confirm `pnpm check:compositions` rejects `TreeView` when `.context.json` declares `"dataShape": "flat"`, and rejects `CollectionPresentation` when `.context.json` declares `"dataShape": "hierarchical"`.
2. Confirm `variant="tree-table"` requires `fields` and rejects `selection`; confirm `variant="checkable"` requires `selection` and rejects `fields`; confirm `variant="outline"` rejects both.
3. Verify keyboard navigation (`ArrowRight` expand → descend, `ArrowLeft` collapse → ascend to parent) and cascading tri-state checkbox states (`checked`, `indeterminate`, `unchecked`).
4. Verify filtering a deep child node keeps its ancestor chain visible and expanded.

## Sources and limits

- [Linear · Sub-issues](https://linear.app/docs/parent-and-sub-issues) expands nested sub-issues inline with aligned status, priority, and assignee columns (`tree-table`).
- [GitHub · Navigating code and file trees](https://docs.github.com/en/repositories/working-with-files/managing-files/navigating-files-with-the-new-code-view) uses an indented expand/collapse file tree outline for nested directories and files (`outline`).
- [Notion · Nested pages & sidebar](https://www.notion.com/help/navigate-with-the-sidebar) structures hierarchical workspace pages as an expandable outline (`outline`).
- [Ant Design · Tree](https://ant.design/docs/spec/data-display#tree) defines hierarchical outline, tree-table, and checkable tree displays for folders, org structures, and taxonomies.
- Current limit: drag-and-drop reparenting across branches and virtualized 10k-node trees are deferred; use explicit commands or search filtering for large hierarchies.
- When nothing fits: choose the nearest supported approach and record a `"gap"` string on its decision record describing the unmet requirement (see [Pattern index](README.md#when-no-approach-fits-recording-a-gap)).
